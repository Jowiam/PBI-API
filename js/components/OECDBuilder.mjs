import { OECD_ORIGIN, flowKey, structureURL, catalogURL, parseOECDCatalog, parseOECDStructure, fetchOECDXML,
    initialOECDSelections, oecdSelectionKey, parseOECDURL, selectionsFromOECDKey, oecdDataURL, oecdRCode, oecdPowerQuery } from '../lib/oecd.mjs';
import { downloadRScript } from '../lib/rCode.mjs';
const { createElement: h, useState, useEffect, useRef } = React;
const models = new Map();
const button = (label, onClick, disabled = false, primary = false) => h('button', { type: 'button', className: 'btn ' + (primary ? 'btn-primary' : 'btn-outline'), onClick, disabled }, label);
const aliases = { bnp: 'gdp', befolkning: 'population', arbeidsledighet: 'unemployment', konjunktur: 'leading', konjunkturer: 'leading' };

function Variable({ dimension, choice, onChange }) {
    const [search, setSearch] = useState('');
    const [limit, setLimit] = useState(80);
    const values = dimension.values.filter(value => (value.code + ' ' + value.label).toLocaleLowerCase('nb').includes(search.trim().toLocaleLowerCase('nb')));
    const selected = new Set(choice.values);
    return h('fieldset', { className: 'ssb-dimension' }, h('legend', null, dimension.label),
        h('small', null, dimension.code),
        h('label', null, 'Utvalg', h('select', { className: 'input', 'aria-label': 'Utvalg i ' + dimension.code, value: choice.all ? 'all' : 'item', onChange: event => onChange({ ...choice, all: event.target.value === 'all' }) },
            h('option', { value: 'all' }, 'Alle tilgjengelige verdier'), h('option', { value: 'item' }, 'Velg verdier'))),
        !choice.all && (dimension.free ? h('label', null, 'Koder (kommaseparert)', h('input', { className: 'input', 'aria-label': 'Koder i ' + dimension.code, value: choice.values.join(','), onChange: event => onChange({ all: false, values: event.target.value.split(/[\s,;]+/).filter(Boolean) }) })) :
            h(React.Fragment, null,
                h('input', { type: 'search', className: 'input', 'aria-label': 'Søk i OECD ' + dimension.code, placeholder: 'Søk på navn eller kode', value: search, onChange: event => { setSearch(event.target.value); setLimit(80); } }),
                h('div', { className: 'ssb-actions' },
                    button('Velg alle treff (' + values.length + ')', () => onChange({ all: false, values: [...new Set([...choice.values, ...values.map(value => value.code)])] }), !values.length),
                    button('Tøm utvalg', () => onChange({ all: false, values: [] }), !choice.values.length)),
                h('p', { className: 'text-sm text-gray-600' }, choice.values.length + ' av ' + dimension.values.length + ' valgt'),
                h('div', { className: 'ssb-values' }, values.slice(0, limit).map(value => h('label', { key: value.code, className: 'ssb-value' },
                    h('input', { type: 'checkbox', checked: selected.has(value.code), 'aria-label': dimension.code + ': ' + value.label + ' (' + value.code + ')', onChange: () => onChange({ all: false, values: selected.has(value.code) ? choice.values.filter(code => code !== value.code) : [...choice.values, value.code] }) }),
                    h('span', null, value.label, h('small', null, value.code))))),
                !values.length && h('p', null, 'Ingen treff.'),
                values.length > limit && button('Vis flere verdier', () => setLimit(limit + 80)))),
        dimension.code === 'REF_AREA' && h('div', { className: 'ssb-actions' },
            button('Velg Norge', () => onChange({ all: false, values: ['NOR'] }), !dimension.values.some(value => value.code === 'NOR')),
            button('Velg tilgjengelige nordiske land', () => onChange({ all: false, values: dimension.values.filter(value => ['NOR', 'SWE', 'DNK', 'FIN', 'ISL'].includes(value.code)).map(value => value.code) }), !dimension.values.some(value => ['NOR', 'SWE', 'DNK', 'FIN', 'ISL'].includes(value.code)))));
}

export function OECDBuilder() {
    const [catalog, setCatalog] = useState(null);
    const [search, setSearch] = useState('');
    const [limit, setLimit] = useState(40);
    const [flow, setFlow] = useState(null);
    const [metadata, setMetadata] = useState(null);
    const [selection, setSelection] = useState({});
    const [options, setOptions] = useState({ startPeriod: String(new Date().getFullYear() - 3), endPeriod: String(new Date().getFullYear() - 1), labels: true });
    const [directKey, setDirectKey] = useState(null);
    const [pendingImport, setPendingImport] = useState(null);
    const [inputURL, setInputURL] = useState('');
    const [step, setStep] = useState(1);
    const [format, setFormat] = useState('r');
    const [busy, setBusy] = useState('');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [attempt, setAttempt] = useState(0);
    const controller = useRef(null);
    const heading = useRef(null);
    useEffect(() => {
        const request = new AbortController(); setError('');
        fetch('./data/oecd/catalog.json', { signal: request.signal }).then(response => {
            if (!response.ok) throw new Error('Kunne ikke laste OECD-utvalget.'); return response.json();
        }).then(value => { if (!request.signal.aborted) setCatalog(value); })
            .catch(error => { if (!request.signal.aborted) setError(error.message); });
        return () => request.abort();
    }, [attempt]);
    useEffect(() => () => controller.current?.abort(), []);
    useEffect(() => { heading.current?.focus(); }, [step]);
    async function request(label, action) {
        controller.current?.abort();
        const current = new AbortController(); controller.current = current;
        const timer = setTimeout(() => current.abort('timeout'), 60000);
        setBusy(label); setError(''); setNotice('');
        try { await action(current.signal); }
        catch (error) {
            if (controller.current === current && (!current.signal.aborted || current.signal.reason === 'timeout')) setError(current.signal.reason === 'timeout' ? 'OECD brukte for lang tid. Prøv igjen senere, eller importer en lagret strukturfil.' : error.message);
        } finally { clearTimeout(timer); if (controller.current === current) setBusy(''); }
    }
    function navigate(value) { controller.current?.abort(); controller.current = null; setBusy(''); setError(''); setNotice(''); setStep(value); }
    function apply(model, imported) {
        const choices = imported ? selectionsFromOECDKey(model, imported.key) : initialOECDSelections(model);
        setMetadata(model); setFlow(model.flow); setSelection(choices); setDirectKey(null); setPendingImport(null);
        if (imported) setOptions(imported.options);
        models.set(flowKey(model.flow), model);
        setStep(2);
    }
    function open(dataset, imported = null, refresh = false) {
        setFlow(dataset); setMetadata(null); setDirectKey(null); setPendingImport(imported); setStep(2);
        request(refresh ? 'Oppdaterer variabler fra OECD …' : 'Henter datasett og variabler …', async signal => {
            const cached = models.get(flowKey(dataset));
            if (cached && !refresh) { apply(cached, imported); return; }
            let source;
            if (dataset.structureFile && !refresh) {
                if (!/^structures\/[A-Za-z0-9_.-]+\.xml$/.test(dataset.structureFile)) throw new Error('Ugyldig lokal strukturfil.');
                const response = await fetch('./data/oecd/' + dataset.structureFile, { signal });
                if (!response.ok) throw new Error('Kunne ikke laste den lagrede OECD-strukturen. Bruk «Hent variabler fra OECD».');
                source = await response.text();
            } else source = await fetchOECDXML(structureURL(dataset), signal);
            if (signal.aborted) return;
            const model = parseOECDStructure(source, dataset);
            models.set(flowKey(dataset), model);
            apply(model, imported);
        });
    }
    function importLink(variables) {
        try {
            const imported = parseOECDURL(inputURL);
            if (variables) open(imported.flow, imported);
            else {
                navigate(3); setFlow(imported.flow); setMetadata(null); setDirectKey(imported.key); setPendingImport(null); setOptions(imported.options);
            }
        } catch (error) { setError(error.message); }
    }
    function importFile(file) {
        if (!file) return;
        request('Leser lagret strukturfil …', async signal => {
            if (file.size > 25_000_000) throw new Error('Strukturfilen kan være maksimalt 25 MB.');
            const source = await file.text();
            if (signal.aborted) return;
            const requested = flow || (() => {
                const flows = parseOECDCatalog(source);
                if (flows.length !== 1) throw new Error('Velg et datasett før du importerer en strukturfil med flere datasett.');
                return flows[0];
            })();
            apply(parseOECDStructure(source, requested), pendingImport);
        });
    }
    function refreshCatalog() {
        request('Henter OECDs hovedkatalog …', async signal => {
            const source = await fetchOECDXML(catalogURL, signal);
            if (!signal.aborted) {
                const saved = new Map((catalog?.flows || []).filter(flow => flow.structureFile).map(flow => [flowKey(flow), flow.structureFile]));
                const flows = parseOECDCatalog(source).map(flow => saved.has(flowKey(flow)) ? { ...flow, structureFile: saved.get(flowKey(flow)) } : flow);
                setCatalog({ curated: false, fetchedAt: new Date().toISOString(), flows }); setLimit(40);
            }
        });
    }
    let url = '', validation = '';
    if (flow && (metadata || directKey !== null)) {
        try { url = oecdDataURL(flow, metadata ? oecdSelectionKey(metadata, selection) : directKey, options); }
        catch (error) { validation = error.message; }
    }
    const code = url ? format === 'r' ? oecdRCode(url) : format === 'm' ? oecdPowerQuery(url) : url : '';
    const words = search.trim().toLocaleLowerCase('nb').split(/\s+/).filter(Boolean);
    const matches = (catalog?.flows || []).filter(flow => words.every(word => (flow.label + ' ' + flow.id + ' ' + flow.agency).toLocaleLowerCase('nb').includes(aliases[word] || word)));
    const combinations = metadata ? metadata.dimensions.reduce((n, dim) => n * (selection[dim.code]?.all ? dim.free ? 1 : dim.values.length : selection[dim.code]?.values.length || 0), 1) : 0;
    function download() {
        if (format === 'r') return downloadRScript(code, 'oecd-' + flow.id.replaceAll('@', '-'));
        const href = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
        const anchor = document.createElement('a'); anchor.href = href; anchor.download = 'oecd-query.' + (format === 'm' ? 'pq' : 'txt');
        document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(href), 1000);
    }
    return h('div', { className: 'bg-gradient ssb-app oecd-app' }, h('div', { className: 'container' },
        h('div', { className: 'text-center mb-8' }, h('h1', null, 'OECD · Internasjonal statistikk'), h('p', null, 'Finn datasett, velg land og variabler, og lag kode til R eller Power BI.')),
        h('p', { className: 'udir-intro' }, 'OECD begrenser datanedlastinger til 60 per time og kan avvise forespørsler med IP-/botbeskyttelse. Filtervalg utløser ingen datanedlasting. Bruk avgrensede utvalg når du kjører koden.'),
        h('div', { className: 'ssb-steps', role: 'group', 'aria-label': 'OECD steg' }, button('1 · Finn datasett', () => navigate(1)), button('2 · Velg variabler', () => navigate(2), !flow || !metadata), button('3 · Hent kode', () => navigate(3), !url || !!validation)),
        busy && h('p', { role: 'status' }, busy),
        error && h('div', { role: 'alert', className: 'ssb-error' }, error, !catalog && button('Last utvalget igjen', () => setAttempt(attempt + 1))),
        step === 1 && h('section', { className: 'card' }, h('h2', { ref: heading, tabIndex: -1 }, 'Finn datasett'),
            h('p', null, catalog?.curated ? 'Start med fire utvalgte datasett. Konjunkturindikatorer har lagrede variabelbeskrivelser; de øvrige trenger et oppslag hos OECD. Hent hovedkatalogen for flere datasett.' : 'Søk i datasettoversikten fra OECDs hovedområde (public). Andre publiseringsområder kan åpnes med en API-lenke.'),
            h('label', null, 'Søk i OECD-datasett', h('input', { type: 'search', className: 'input', 'aria-label': 'Søk i OECD-datasett', placeholder: 'F.eks. BNP, population eller unemployment', value: search, onChange: event => { setSearch(event.target.value); setLimit(40); } })),
            h('div', { className: 'ssb-actions' }, button('Hent hele hovedkatalogen fra OECD', refreshCatalog, !!busy)),
            catalog && h('p', { role: 'status' }, matches.length + ' datasettversjoner'),
            h('div', { className: 'brreg-topics' }, matches.slice(0, limit).map(dataset => h('button', { key: flowKey(dataset), type: 'button', className: 'brreg-topic', disabled: !!busy, onClick: () => open(dataset) }, h('strong', null, dataset.label), h('small', null, dataset.agency + ' · ' + dataset.id + ' · ' + dataset.version), dataset.structureFile && h('span', null, 'Lagrede variabler · kan åpnes uten nytt OECD-oppslag')))),
            catalog && !matches.length && h('p', null, 'Ingen treff. Prøv et engelsk søkeord, hent hovedkatalogen eller lim inn en API-lenke.'),
            matches.length > limit && button('Vis flere datasett', () => setLimit(limit + 40))),
        h('details', { className: 'card oecd-import', open: step === 2 && !metadata && !busy ? true : undefined }, h('summary', null, 'Bruk en OECD API-lenke eller en lagret strukturfil'),
            h('p', null, 'I OECD Data Explorer: velg datasett og utvalg, åpne Developer API og kopier Data query-lenken. Du kan lage kode fra lenken uten å hente variabelbeskrivelser.'),
            h('label', null, 'OECD Data query-lenke', h('textarea', { className: 'input', rows: 3, 'aria-label': 'OECD Data query-lenke', value: inputURL, onChange: event => setInputURL(event.target.value), placeholder: 'https://sdmx.oecd.org/public/rest/data/AGENCY,DATASET,VERSION/…' })),
            h('div', { className: 'ssb-actions' }, button('Åpne lenkens variabler', () => importLink(true), !inputURL || !!busy), button('Lag kode fra lenken', () => importLink(false), !inputURL || !!busy)),
            h('label', null, 'Importer SDMX-struktur (XML)', h('input', { type: 'file', accept: '.xml,application/xml,text/xml', disabled: !!busy, 'aria-label': 'Importer OECD-strukturfil', onChange: event => { const file = event.target.files[0]; event.target.value = ''; importFile(file); } })),
            h('p', { className: 'text-sm text-gray-600' }, 'Velg datasett før filimport dersom filen inneholder flere datasett. Strukturen må inneholde kodeverk og referanser (references=all).')),
        step === 2 && flow && h('section', { className: 'card' }, h('h2', { ref: heading, tabIndex: -1 }, flow.label || flow.id),
            h('p', { className: 'text-sm text-gray-600' }, flow.agency + ' · ' + flow.id + ' · versjon ' + flow.version),
            h('div', { className: 'ssb-actions' }, button('Hent variabler fra OECD', () => open(flow, pendingImport, true), !!busy)),
            metadata && h(React.Fragment, null,
                h('p', null, 'Variabelnavn og verdier følger OECDs engelske metadata. Ikke alle kombinasjoner har data. Versjonen lagres i spørringen.'),
                h('div', { className: 'ssb-dimensions' }, metadata.dimensions.map(dim => h(Variable, { key: flowKey(flow) + dim.code, dimension: dim, choice: selection[dim.code], onChange: value => { setSelection(previous => ({ ...previous, [dim.code]: value })); setNotice(''); } }))),
                h('p', { className: 'ssb-summary' }, metadata.dimensions.some(dim => dim.free && selection[dim.code]?.all) ? 'Antall seriekombinasjoner kan ikke beregnes for frie variabler. Avgrens utvalget.' : combinations.toLocaleString('nb') + ' mulige seriekombinasjoner før tidsperioden. Avgrens store utvalg.'),
                validation && h('p', { role: 'status', className: 'ssb-validation' }, validation),
                h('div', { className: 'ssb-actions' }, button('Lag R-kode →', () => { setFormat('r'); navigate(3); }, !url || !!validation, true), button('Lag Power Query-kode →', () => { setFormat('m'); navigate(3); }, !url || !!validation)))),
        step > 1 && flow && (metadata || directKey !== null) && h('section', { className: 'card oecd-periods' }, h('h2', null, 'Periode og kolonnenavn'),
            h('div', { className: 'brreg-fields' }, [['startPeriod', 'Fra periode'], ['endPeriod', 'Til periode']].map(([key, label]) => h('label', { key }, label, h('input', { className: 'input', 'aria-label': 'OECD ' + label, placeholder: '2025 eller 2025-01 / 2025-Q1', value: options[key], onChange: event => { setOptions(previous => ({ ...previous, [key]: event.target.value })); setNotice(''); } })))),
            h('label', { className: 'ssb-checkbox' }, h('input', { type: 'checkbox', checked: options.labels, onChange: event => setOptions(previous => ({ ...previous, labels: event.target.checked })) }), 'Ta med både koder og navn'),
            h('p', { className: 'text-sm text-gray-600' }, 'Tomme perioder gir hele den tilgjengelige tidsserien. OBS_VALUE og originalverdier beholdes som tekst. Enheter, måleenheter, multiplikatorer og statuskolonner følger med når OECD leverer dem.')),
        step === 3 && h('section', { className: 'card' }, h('h2', { ref: heading, tabIndex: -1 }, url && !validation ? 'Spørringen er klar' : 'Kontroller periode og utvalg'),
            validation && h('p', { role: 'alert', className: 'ssb-validation' }, validation),
            directKey !== null && h('p', null, 'Utvalget kommer fra den innlimte API-lenken. Variabelverdiene er ikke kontrollert mot en strukturfil. Bruk «Periode og kolonnenavn» for å endre periode og CSV-format.'),
            directKey !== null && flow?.version === 'latest' && h('p', { className: 'ssb-summary' }, 'Lenken mangler en fast datasettversjon. Koden bruker nyeste versjon ved kjøring; OECD kan endre variabelstrukturen.'),
            h('div', { className: 'ssb-output-tabs', role: 'group', 'aria-label': 'OECD kodeformat' }, [['r', 'R-skript'], ['m', 'Power Query'], ['url', 'API-lenke']].map(([key, label]) => h('button', { key, type: 'button', 'aria-pressed': key === format, className: key === format ? 'active' : '', onClick: () => setFormat(key) }, label))),
            h('p', null, format === 'r' ? 'Kjør i R/RStudio med httr2 installert. Resultatet ligger i data (data.frame).' : format === 'm' ? 'Power BI: Transformer data → Ny kilde → Tom spørring → Avansert redigering. Lim inn koden og bruk Anonym tilkobling til ' + OECD_ORIGIN + '.' : 'GET-lenke for hele utvalget i CSV-format.'),
            h('textarea', { className: 'ssb-code', rows: 19, readOnly: true, spellCheck: false, value: code, 'aria-label': 'Generert OECD-spørring' }),
            h('div', { className: 'ssb-actions' }, button('Kopier OECD-kode', async () => { try { await navigator.clipboard.writeText(code); setNotice('Koden er kopiert.'); } catch { setNotice('Marker og kopier koden i feltet.'); } }, !code, true), button('Last ned OECD-kode', download, !code), metadata && button('Endre variabler', () => navigate(2))),
            notice && h('p', { role: 'status' }, notice)),
        h('footer', { className: 'ssb-footer text-sm text-gray-600' }, h('p', null, 'Kilde: OECD. Følg OECDs bruksvilkår og krediter det valgte datasettet.'),
            h('a', { href: 'https://data-explorer.oecd.org/', target: '_blank', rel: 'noopener noreferrer' }, 'OECD Data Explorer ↗'), ' · ',
            h('a', { href: 'https://www.oecd.org/en/data/insights/data-explainers/2024/09/api.html', target: '_blank', rel: 'noopener noreferrer' }, 'API-dokumentasjon ↗'))));
}
