import { OECD_ORIGIN, flowKey, structureURL, catalogURL, parseOECDCatalog, parseOECDStructure, fetchOECDXML,
    initialOECDSelections, oecdSelectionKey, parseOECDURL, selectionsFromOECDKey, oecdDataURL, oecdRCode, oecdPowerQuery } from '../lib/oecd.mjs';
import { downloadRScript } from '../lib/rCode.mjs';
import { NORDIC_REGIONAL_LEVELS, OECD_TERRITORY_GUIDE, regionalDimensions, nordicRegionAreas, nordicRegionalSelection, regionalInitialSelection, enrichRegionalFlow } from '../lib/oecdRegions.mjs';
const { createElement: h, useState, useEffect, useRef } = React;
const models = new Map();
const button = (label, onClick, disabled = false, primary = false) => h('button', { type: 'button', className: 'btn ' + (primary ? 'btn-primary' : 'btn-outline'), onClick, disabled }, label);
const aliases = { bnp: 'gdp', befolkning: 'population', arbeidsledighet: 'unemployment', konjunktur: 'leading', konjunkturer: 'leading', fylke: 'region', fylker: 'region', sysselsetting: 'employment', arbeidsmarked: 'labour', demografi: 'demography', levealder: 'life expectancy', utdanning: 'educational', verdiskaping: 'value added' };

function Variable({ dimension, choice, onChange, regional = false }) {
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
        dimension.code === 'REF_AREA' && !regional && h('div', { className: 'ssb-actions' },
            button('Velg Norge', () => onChange({ all: false, values: ['NOR'] }), !dimension.values.some(value => value.code === 'NOR')),
            button('Velg tilgjengelige nordiske land', () => onChange({ all: false, values: dimension.values.filter(value => ['NOR', 'SWE', 'DNK', 'FIN', 'ISL'].includes(value.code)).map(value => value.code) }), !dimension.values.some(value => ['NOR', 'SWE', 'DNK', 'FIN', 'ISL'].includes(value.code)))));
}

function NordicRegions({ metadata, selections, onChange }) {
    const [country, setCountry] = useState('NOR');
    const [level, setLevel] = useState(metadata.flow.defaultRegionalLevel || 'TL3');
    const dimensions = regionalDimensions(metadata);
    if (!dimensions) return null;
    const info = NORDIC_REGIONAL_LEVELS.find(item => item.code === country);
    const areas = nordicRegionAreas(metadata, country);
    const supported = dimensions.level.values.some(value => value.code === level);
    const unit = info ? level === info.level ? info.unit : level === 'TL2' ? info.larger : info.smaller : '';
    return h('section', { className: 'oecd-nordic-panel', 'aria-label': 'Nordiske regioner' },
        h('h3', null, 'Snarvei til nordiske regioner'),
        h('div', { className: 'brreg-fields' },
            h('label', null, 'Land', h('select', { className: 'input', 'aria-label': 'OECD regionalt land', value: country, onChange: event => {
                const value = event.target.value; setCountry(value);
                setLevel(value === 'NORDIC' ? 'TL3' : NORDIC_REGIONAL_LEVELS.find(item => item.code === value).level);
            } }, NORDIC_REGIONAL_LEVELS.map(item => h('option', { key: item.code, value: item.code }, item.label)), h('option', { value: 'NORDIC' }, 'Alle fem land – samme TL-nivå'))),
            h('label', null, 'Nivå som skal velges', h('select', { className: 'input', 'aria-label': 'OECD regionalt nivå', value: level, onChange: event => setLevel(event.target.value) },
                h('option', { value: 'TL3', disabled: !dimensions.level.values.some(value => value.code === 'TL3') }, 'TL3 · små regioner'), h('option', { value: 'TL2', disabled: !dimensions.level.values.some(value => value.code === 'TL2') }, 'TL2 · store regioner')))),
        info && h('p', null, info.label + ': ' + (unit || 'kontroller regioninndelingen hos OECD') + ' på ' + level + '.'),
        country === 'NORDIC' && h('p', null, 'Samme TL-nivå er ikke samme administrative nivå i alle land. TL3 er danske landsdele; Danmarks administrative regioner er TL2.'),
        !supported && h('p', { role: 'status' }, 'Dette datasettet tilbyr ikke ' + level + ' i den lastede strukturen. Velg et annet nivå eller datasett.'),
        !areas.length && h('p', { role: 'status' }, 'Ingen regionale koder for dette utvalget er funnet i metadataene.'),
        button('Velg regionene på ' + level, () => onChange(nordicRegionalSelection(metadata, selections, country, level)), !supported || !areas.length, true),
        h('p', { className: 'text-sm text-gray-600' }, areas.length + ' regionale koder finnes i kodeverket. Kodeverket kan inneholde flere nivåer; nivåfilteret avgrenser datauttaket. Indikator- og tidsdekning må kontrolleres i resultatet.'),
        h('p', { className: 'text-sm text-gray-600' }, 'OECDs grenser og sammenslåinger kan avvike fra dagens fylker. Regionkodene beholdes uendret. ', h('a', { href: OECD_TERRITORY_GUIDE, target: '_blank', rel: 'noopener noreferrer' }, 'Se OECDs territorielle inndeling ↗')));
}

export function OECDBuilder() {
    const [catalog, setCatalog] = useState(null);
    const [search, setSearch] = useState('');
    const [limit, setLimit] = useState(40);
    const [regionalOnly, setRegionalOnly] = useState(true);
    const [includeLarger, setIncludeLarger] = useState(false);
    const [topic, setTopic] = useState('');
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
        model = { ...model, flow: enrichRegionalFlow(model.flow) };
        const choices = imported ? selectionsFromOECDKey(model, imported.key) : regionalInitialSelection(model, initialOECDSelections(model));
        setMetadata(model); setFlow(model.flow); setSelection(choices); setDirectKey(null); setPendingImport(null);
        if (imported) setOptions(imported.options);
        models.set(flowKey(model.flow), model);
        setStep(2);
    }
    function open(dataset, imported = null, refresh = false) {
        dataset = enrichRegionalFlow(dataset);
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
                const flows = parseOECDCatalog(source).map(flow => enrichRegionalFlow(saved.has(flowKey(flow)) ? { ...flow, structureFile: saved.get(flowKey(flow)) } : flow));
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
    const matches = (catalog?.flows || []).map(enrichRegionalFlow).filter(flow => {
        if (regionalOnly && (!flow.regional || !includeLarger && flow.regionalFit === 'larger')) return false;
        if (topic && flow.topic !== topic) return false;
        const haystack = (flow.label + ' ' + (flow.titleNo || '') + ' ' + (flow.description || '') + ' ' + (flow.topic || '') + ' ' + flow.id + ' ' + flow.agency + (flow.regional ? ' norden nordiske fylker regioner' : '')).toLocaleLowerCase('nb');
        return words.every(word => haystack.includes(word) || aliases[word] && haystack.includes(aliases[word]));
    });
    const combinations = metadata ? metadata.dimensions.reduce((n, dim) => n * (selection[dim.code]?.all ? dim.free ? 1 : dim.values.length : selection[dim.code]?.values.length || 0), 1) : 0;
    function download() {
        if (format === 'r') return downloadRScript(code, 'oecd-' + flow.id.replaceAll('@', '-'));
        const href = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
        const anchor = document.createElement('a'); anchor.href = href; anchor.download = 'oecd-query.' + (format === 'm' ? 'pq' : 'txt');
        document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(href), 1000);
    }
    return h('div', { className: 'bg-gradient ssb-app oecd-app' }, h('div', { className: 'container' },
        h('header', { className: 'ssb-header' }, h('p', { className: 'ssb-eyebrow' }, 'INTERNASJONAL STATISTIKK'), h('h1', null, 'OECD · Internasjonal statistikk'), h('p', null, 'Utforsk OECDs statistikk, velg data og lag en spørring til Power BI eller R.')),
        h('nav', { className: 'ssb-steps', 'aria-label': 'OECD steg' },
            ['Finn datasett', 'Velg variabler', 'Hent kode'].map((label, index) => h('button', { key: label, type: 'button', 'aria-label': (index + 1) + ' · ' + label, 'aria-current': step === index + 1 ? 'step' : undefined, disabled: index === 1 ? !flow || !metadata : index === 2 ? !url || !!validation : false, onClick: () => navigate(index + 1) }, h('span', { 'aria-hidden': true }, index + 1), label))),
        busy && h('p', { role: 'status' }, busy),
        error && h('div', { role: 'alert', className: 'ssb-error' }, error, !catalog && button('Last utvalget igjen', () => setAttempt(attempt + 1))),
        step === 1 && h('section', { className: 'card' }, h('h2', { ref: heading, tabIndex: -1 }, 'Finn datasett'),
            h('p', null, catalog?.curated ? 'Søk blant utvalgte datasett, eller hent OECDs hovedkatalog for å se flere. Velg et datasett for å tilpasse utvalget.' : 'Søk i datasettoversikten fra OECDs hovedområde (public). Andre publiseringsområder kan åpnes med en API-lenke.'),
            h('div', { className: 'catalog-search-bar' },
                h('label', null, 'Søk i OECD-datasett', h('input', { type: 'search', className: 'input', 'aria-label': 'Søk i OECD-datasett', placeholder: 'F.eks. befolkning, BNP eller levealder', value: search, onChange: event => { setSearch(event.target.value); setLimit(40); } })),
                h('label', null, 'Tema', h('select', { className: 'input', 'aria-label': 'OECD tema', value: topic, onChange: event => { setTopic(event.target.value); setLimit(40); } }, h('option', { value: '' }, 'Alle temaer'), [...new Set((catalog?.flows || []).map(enrichRegionalFlow).map(item => item.topic).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb')).map(value => h('option', { key: value, value }, value))))),
            h('div', { className: 'oecd-regional-guide' },
                h('label', { className: 'ssb-checkbox' }, h('input', { type: 'checkbox', checked: regionalOnly, onChange: event => { setRegionalOnly(event.target.checked); setLimit(40); } }), 'Vis bare regionale datasett'),
                regionalOnly && h('label', { className: 'ssb-checkbox' }, h('input', { type: 'checkbox', checked: includeLarger, onChange: event => setIncludeLarger(event.target.checked) }), 'Ta også med datasett for større regioner (TL2)'),
                h('p', { className: 'text-sm text-gray-600' }, 'Norge, Sverige og Finland: normalt TL3. Danmark: administrative regioner er TL2. Island: TL3-regioner. Dekning varierer mellom indikatorer og land.')),
            h('div', { className: 'catalog-result-bar' }, catalog && h('p', { role: 'status' }, h('strong', null, matches.length), ' datasett'), button('Hent hele hovedkatalogen fra OECD', refreshCatalog, !!busy)),
            h('div', { className: 'brreg-topics' }, matches.slice(0, limit).map(dataset => h('article', { key: flowKey(dataset), className: 'oecd-catalog-entry' },
                h('button', { type: 'button', className: 'brreg-topic', disabled: !!busy, onClick: () => open(dataset) },
                    dataset.regional && h('small', null, dataset.topic + (dataset.regionalFit === 'larger' ? ' · TL2' : '')),
                    h('strong', null, dataset.titleNo || dataset.label),
                    dataset.description && h('span', null, dataset.description),
                    dataset.structureFile && h('span', null, 'Lagrede variabler · kan åpnes uten nytt OECD-oppslag')),
                dataset.sourceURL && h('a', { href: dataset.sourceURL, target: '_blank', rel: 'noopener noreferrer' }, 'Beskrivelse og utvalg hos OECD ↗')))),
            catalog && !matches.length && h('p', null, 'Ingen treff. Prøv et engelsk søkeord, hent hovedkatalogen eller lim inn en API-lenke.'),
            matches.length > limit && button('Vis flere datasett', () => setLimit(limit + 40))),
        h('details', { className: 'card oecd-import', open: step === 2 && !metadata && !busy ? true : undefined }, h('summary', null, 'Bruk en OECD API-lenke eller en lagret strukturfil'),
            h('p', null, 'I OECD Data Explorer: velg datasett og utvalg, åpne Developer API og kopier Data query-lenken. Du kan lage kode fra lenken uten å hente variabelbeskrivelser.'),
            h('label', null, 'OECD Data query-lenke', h('textarea', { className: 'input', rows: 3, 'aria-label': 'OECD Data query-lenke', value: inputURL, onChange: event => setInputURL(event.target.value), placeholder: 'https://sdmx.oecd.org/public/rest/data/AGENCY,DATASET,VERSION/…' })),
            h('div', { className: 'ssb-actions' }, button('Åpne lenkens variabler', () => importLink(true), !inputURL || !!busy), button('Lag kode fra lenken', () => importLink(false), !inputURL || !!busy)),
            h('label', null, 'Importer SDMX-struktur (XML)', h('input', { type: 'file', accept: '.xml,application/xml,text/xml', disabled: !!busy, 'aria-label': 'Importer OECD-strukturfil', onChange: event => { const file = event.target.files[0]; event.target.value = ''; importFile(file); } })),
            h('p', { className: 'text-sm text-gray-600' }, 'Velg datasett før filimport dersom filen inneholder flere datasett. Strukturen må inneholde kodeverk og referanser (references=all).')),
        step === 2 && flow && h('section', { className: 'card' }, h('h2', { ref: heading, tabIndex: -1 }, flow.titleNo || flow.label || flow.id),
            h('p', { className: 'text-sm text-gray-600' }, flow.agency + ' · ' + flow.id + ' · versjon ' + flow.version),
            flow.description && h('p', null, flow.description),
            flow.sourceURL && h('p', null, h('a', { href: flow.sourceURL, target: '_blank', rel: 'noopener noreferrer' }, 'Åpne datasettet hos OECD ↗')),
            h('div', { className: 'ssb-actions' }, button('Hent variabler fra OECD', () => open(flow, pendingImport, true), !!busy)),
            metadata && h(React.Fragment, null,
                h('p', null, 'Variabelnavn og verdier følger OECDs engelske metadata. Ikke alle kombinasjoner har data. Versjonen lagres i spørringen.'),
                h(NordicRegions, { key: flowKey(flow), metadata, selections: selection, onChange: value => { setSelection(value); setNotice(''); } }),
                h('div', { className: 'ssb-dimensions' }, metadata.dimensions.map(dim => h(Variable, { key: flowKey(flow) + dim.code, dimension: dim, choice: selection[dim.code], regional: !!regionalDimensions(metadata), onChange: value => { setSelection(previous => ({ ...previous, [dim.code]: value })); setNotice(''); } }))),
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
            h('div', { className: 'ssb-actions' }, button(format === 'r' ? 'Kopier R-kode' : format === 'm' ? 'Kopier Power Query-kode' : 'Kopier API-lenke', async () => { try { await navigator.clipboard.writeText(code); setNotice(format === 'url' ? 'Lenken er kopiert.' : 'Koden er kopiert.'); } catch { setNotice(format === 'url' ? 'Marker og kopier lenken i feltet.' : 'Marker og kopier koden i feltet.'); } }, !code, true), button(format === 'r' ? 'Last ned R-skript' : format === 'm' ? 'Last ned Power Query-kode' : 'Last ned API-lenke', download, !code), metadata && button('Endre variabler', () => navigate(2))),
            notice && h('p', { role: 'status' }, notice)),
        h('details', { className: 'provider-help' }, h('summary', null, 'Om OECD-tilgang og nedlasting'),
            h('p', null, 'Variablene hentes fra OECD når du åpner et datasett. Konjunkturindikatorene har lagrede variabler. Du kan også importere en ekte strukturfil eller lage kode fra en ferdig API-lenke.'),
            h('p', null, 'OECD begrenser datanedlastinger til 60 per time og kan avvise forespørsler med IP-/botbeskyttelse. Filtervalg utløser ingen datanedlasting. Bruk avgrensede utvalg når du kjører koden.')),
        h('footer', { className: 'ssb-footer text-sm text-gray-600' }, h('p', null, 'Kilde: OECD. Følg OECDs bruksvilkår og krediter det valgte datasettet.'),
            h('a', { href: 'https://data-explorer.oecd.org/', target: '_blank', rel: 'noopener noreferrer' }, 'OECD Data Explorer ↗'), ' · ',
            h('a', { href: 'https://www.oecd.org/en/data/insights/data-explainers/2024/09/api.html', target: '_blank', rel: 'noopener noreferrer' }, 'API-dokumentasjon ↗'))));
}
