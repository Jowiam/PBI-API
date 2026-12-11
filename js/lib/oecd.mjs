export const OECD_ORIGIN = 'https://sdmx.oecd.org';
const spaces = new Set(['public', 'sti-public', 'dcd-public']);
const token = /^[A-Za-z0-9_@-]+$/;
const agencyToken = /^[A-Za-z0-9_.-]+$/;
const versionToken = /^(?:latest|\d+(?:\.\d+){0,3})$/;
export const flowKey = flow => [flow.space, flow.agency, flow.id, flow.version].join('|');

export function validateFlow(flow) {
    if (!spaces.has(flow.space) || !agencyToken.test(flow.agency || '') || !token.test(flow.id || '') || !versionToken.test(flow.version || '')) throw new Error('Ugyldig OECD-datasett eller versjon.');
    return flow;
}
export function structureURL(flow) {
    validateFlow(flow);
    return `${OECD_ORIGIN}/${flow.space}/rest/dataflow/${flow.agency}/${flow.id}/${flow.version}?references=all`;
}
export const catalogURL = OECD_ORIGIN + '/public/rest/dataflow/all/all/latest?references=none';

function period(value) {
    if (!value) return null;
    const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?|-(Q[1-4])|-(S[12]))?$/.exec(value);
    const invalid = () => { throw new Error('Bruk år (2025), måned (2025-01), dato (2025-01-01), kvartal (2025-Q1) eller halvår (2025-S1).'); };
    if (!match || +match[1] < 1000 || match[2] && (+match[2] < 1 || +match[2] > 12)) return invalid();
    const year = +match[1];
    const width = match[4] ? 3 : match[5] ? 6 : match[2] ? 1 : 12;
    const month = match[4] ? (+match[4][1] - 1) * 3 : match[5] ? (+match[5][1] - 1) * 6 : match[2] ? +match[2] - 1 : 0;
    const day = match[3] ? +match[3] : 1;
    const start = Date.UTC(year, month, day);
    if (new Date(start).getUTCMonth() !== month || day < 1) return invalid();
    return [start, match[3] ? start + 86400000 : Date.UTC(year, month + width, 1)];
}
export function validatePeriods(start = '', end = '') {
    const a = period(start), b = period(end);
    if (a && b && a[0] >= b[1]) throw new Error('Til-perioden må være etter fra-perioden.');
}
const queryOptions = options => {
    validatePeriods(options.startPeriod || '', options.endPeriod || '');
    const query = new URLSearchParams();
    if (options.startPeriod) query.set('startPeriod', options.startPeriod);
    if (options.endPeriod) query.set('endPeriod', options.endPeriod);
    query.set('dimensionAtObservation', 'AllDimensions');
    query.set('format', options.labels === false ? 'csvfile' : 'csvfilewithlabels');
    return query;
};

export function parseOECDURL(text) {
    let url;
    try { url = new URL(text.trim()); } catch { throw new Error('Lim inn en fullstendig OECD API-lenke.'); }
    if (url.protocol !== 'https:' || url.hostname !== 'sdmx.oecd.org' || url.username || url.password || url.port || url.hash) throw new Error('Bruk en HTTPS-lenke til sdmx.oecd.org.');
    const match = /^\/([a-z-]+)\/rest\/(?:v1\/)?data\/([^/]+)(?:\/([^/]+))?\/?$/.exec(url.pathname);
    if (!match) throw new Error('Bruk Data query-lenken fra OECDs Developer API, ikke en lenke til Data Explorer-siden.');
    const refs = decodeURIComponent(match[2]).split(',');
    if (refs.length < 2 || refs.length > 3) throw new Error('Lenken må inneholde organisasjon og datasett-ID.');
    const flow = validateFlow({ space: match[1], agency: refs[0], id: refs[1], version: refs[2] || 'latest' });
    const key = decodeURIComponent(match[3] || 'all');
    if (key !== 'all' && key.split('.').some(part => part && part.split('+').some(code => !token.test(code)))) throw new Error('Lenken inneholder ugyldige variabelkoder.');
    const supported = new Set(['startPeriod', 'endPeriod', 'dimensionAtObservation', 'format']);
    for (const [name] of url.searchParams) if (!supported.has(name)) throw new Error('Parameteren ' + name + ' støttes ikke her. Fjern den i lenken før import.');
    for (const name of supported) if (url.searchParams.getAll(name).length > 1) throw new Error('Parameteren ' + name + ' er angitt flere ganger.');
    const options = { startPeriod: url.searchParams.get('startPeriod') || '', endPeriod: url.searchParams.get('endPeriod') || '', labels: url.searchParams.get('format') !== 'csvfile' };
    validatePeriods(options.startPeriod, options.endPeriod);
    return { flow, key, options };
}

export function oecdDataURL(flow, key, options = {}) {
    validateFlow(flow);
    if (key !== 'all' && (typeof key !== 'string' || key.split('.').some(part => part && part.split('+').some(code => !token.test(code))))) throw new Error('Ugyldig variabelutvalg.');
    return `${OECD_ORIGIN}/${flow.space}/rest/data/${flow.agency},${flow.id},${flow.version === 'latest' ? '' : flow.version}/${key}?${queryOptions(options)}`;
}

export function initialOECDSelections(metadata) {
    return Object.fromEntries(metadata.dimensions.map(dim => {
        const defaults = metadata.defaults?.[dim.code]?.filter(code => dim.values.some(value => value.code === code));
        const values = defaults?.length ? defaults : dim.code === 'REF_AREA'
            ? [dim.values.find(value => value.code === 'NOR')?.code || dim.values[0]?.code].filter(Boolean)
            : dim.values.length === 1 ? [dim.values[0].code] : [];
        return [dim.code, { all: !values.length, values }];
    }));
}
export function oecdSelectionKey(metadata, selections) {
    const parts = metadata.dimensions.map(dim => {
        const choice = selections[dim.code];
        if (choice?.all) return '';
        if (!choice?.values?.length) throw new Error('Velg minst én verdi for ' + dim.label + '.');
        if (choice.values.some(code => !token.test(code) || !dim.free && !dim.values.some(value => value.code === code))) throw new Error('Ugyldige verdier for ' + dim.label + '.');
        return [...new Set(choice.values)].join('+');
    });
    return parts.every(part => !part) ? 'all' : parts.join('.');
}
export function selectionsFromOECDKey(metadata, key) {
    if (key === 'all') return Object.fromEntries(metadata.dimensions.map(dim => [dim.code, { all: true, values: [] }]));
    const parts = key.split('.');
    if (parts.length !== metadata.dimensions.length) throw new Error('Lenkens variabelrekkefølge passer ikke til denne datasettversjonen.');
    const result = Object.fromEntries(metadata.dimensions.map((dim, index) => [dim.code, { all: !parts[index], values: parts[index] ? parts[index].split('+') : [] }]));
    oecdSelectionKey(metadata, result);
    return result;
}

const rString = value => {
    const chunks = Array.from(String(value)).reduce((list, char, i) => { if (i % 200 === 0) list.push(''); list[list.length - 1] += char; return list; }, []);
    return chunks.length > 1 ? 'paste0(\n  ' + chunks.map(value => JSON.stringify(value)).join(',\n  ') + '\n)' : JSON.stringify(String(value));
};
export function oecdRCode(url) {
    parseOECDURL(url);
    return 'library(httr2)\n\nurl <- ' + rString(url) + '\n\n' +
        'response <- request(url) |> req_perform()\n' +
        'data <- read.csv(text = resp_body_string(response), encoding = "UTF-8",\n' +
        '  colClasses = "character", na.strings = "", check.names = FALSE, comment.char = "")\n' +
        'if (!"OBS_VALUE" %in% names(data)) stop("OECD returnerte ikke en observasjonstabell. Kontroller tilgang og utvalg.")\n';
}
const mString = value => '"' + String(value).replace(/#/g, '#(#)').replace(/"/g, '""').replace(/\r/g, '#(cr)').replace(/\n/g, '#(lf)') + '"';
export function oecdPowerQuery(url) {
    parseOECDURL(url);
    const parsed = new URL(url);
    return 'let\n    Source = Web.Contents(' + mString(OECD_ORIGIN) + ', [\n' +
        '        RelativePath = ' + mString(decodeURI(parsed.pathname.slice(1))) + ',\n' +
        '        Query = [' + [...parsed.searchParams].map(([key, value]) => '#'+ mString(key) + ' = ' + mString(value)).join(', ') + ']\n' +
        '    ]),\n    CSV = Csv.Document(Source, [Delimiter = ",", Encoding = 65001, QuoteStyle = QuoteStyle.Csv]),\n' +
        '    Headers = Table.PromoteHeaders(CSV, [PromoteAllScalars = true]),\n' +
        '    Result = if List.Contains(Table.ColumnNames(Headers), "OBS_VALUE") then Headers\n' +
        '        else error "OECD returnerte ikke en observasjonstabell. Kontroller tilgang og utvalg."\nin\n    Result';
}

export async function fetchOECDXML(url, signal) {
    let response;
    try { response = await fetch(url, { signal, headers: { Accept: 'application/vnd.sdmx.structure+xml;version=2.1' } }); }
    catch (error) {
        if (signal?.aborted) throw error;
        throw new Error('Kunne ikke kontakte OECD fra nettleseren. Nettverk, CORS eller IP-beskyttelse kan hindre tilgangen. Bruk en lagret strukturfil eller en Data query-lenke.');
    }
    if (!response.ok) throw new Error(response.status === 403 ? 'OECD avviste forespørselen (403). Åpne OECD Data Explorer og kontroller tilgangen. Du kan også importere en lagret strukturfil eller bruke en Data query-lenke.' : response.status === 429 ? 'OECDs forespørselsgrense er nådd. Vent før du prøver igjen.' : 'OECD svarte med HTTP ' + response.status + '.');
    return response.text();
}

const descendants = (node, name) => [...node.getElementsByTagNameNS('*', name)];
const children = (node, name) => [...node.children].filter(child => child.localName === name);
const child = (node, name) => children(node, name)[0];
const text = node => node?.textContent?.trim() || '';
const name = node => text(children(node, 'Name').find(node => node.getAttribute('xml:lang') === 'en') || child(node, 'Name')) || node.getAttribute('id');
const reference = node => node && (child(node, 'Ref') || descendants(node, 'Ref')[0]);
function xmlDocument(source) {
    if (source.length > 25_000_000) throw new Error('Strukturfilen er for stor. Velg én datasettstruktur.');
    if (/<!DOCTYPE|<!ENTITY/i.test(source)) throw new Error('Strukturfilen kan ikke inneholde DTD eller eksterne entiteter.');
    const document = new DOMParser().parseFromString(source, 'application/xml');
    if (descendants(document, 'parsererror').length || document.documentElement.localName.toLowerCase() === 'html') throw new Error('Dette er ikke gyldig SDMX-XML. OECD kan ha returnert en tilgangsside.');
    return document;
}
export function parseOECDCatalog(source, space = 'public') {
    const document = xmlDocument(source);
    const flows = descendants(document, 'Dataflow').filter(node => node.hasAttribute('id')).map(node => ({ space, agency: node.getAttribute('agencyID'), id: node.getAttribute('id'), version: node.getAttribute('version'), label: name(node) }));
    if (!flows.length) throw new Error('Ingen OECD-datasett funnet i katalogen.');
    return flows.map(validateFlow);
}

export function parseOECDStructure(source, requested) {
    validateFlow(requested);
    const document = xmlDocument(source);
    const flow = descendants(document, 'Dataflow').filter(node => node.getAttribute('id') === requested.id && node.getAttribute('agencyID') === requested.agency && (requested.version === 'latest' || node.getAttribute('version') === requested.version))
        .sort((a, b) => b.getAttribute('version').localeCompare(a.getAttribute('version'), 'en', { numeric: true }))[0];
    if (!flow) throw new Error('Strukturfilen inneholder ikke det valgte datasettet og versjonen.');
    const resultFlow = { ...requested, version: flow.getAttribute('version'), label: name(flow) };
    validateFlow(resultFlow);
    const dsdRef = reference(child(flow, 'Structure'));
    const dsd = descendants(document, 'DataStructure').find(node => node.getAttribute('id') === dsdRef?.getAttribute('id') && node.getAttribute('agencyID') === dsdRef?.getAttribute('agencyID') && node.getAttribute('version') === dsdRef?.getAttribute('version'));
    if (!dsd) throw new Error('Datasettets variabelstruktur mangler. Hent struktur med references=all.');
    const constraints = descendants(document, 'ContentConstraint').filter(node => descendants(child(node, 'ConstraintAttachment') || node, 'Dataflow').some(attachment => {
        const ref = reference(attachment); return ref?.getAttribute('id') === requested.id && ref?.getAttribute('agencyID') === requested.agency && (!ref.getAttribute('version') || ref.getAttribute('version') === resultFlow.version);
    }));
    const actual = constraints.find(node => node.getAttribute('type') === 'Actual') || constraints.find(node => node.getAttribute('type') === 'Allowed');
    const cubes = actual ? children(actual, 'CubeRegion') : [];
    const limits = {};
    if (cubes.length === 1 && cubes[0].getAttribute('include') !== 'false') {
        for (const item of children(cubes[0], 'KeyValue')) limits[item.getAttribute('id')] = children(item, 'Value').map(text);
    }
    const annotations = children(child(flow, 'Annotations') || flow, 'Annotation');
    const defaults = {};
    for (const annotation of annotations) if (text(child(annotation, 'AnnotationType')) === 'DEFAULT') {
        for (const pair of text(child(annotation, 'AnnotationTitle')).split(',')) {
            const [key, value] = pair.split('='); if (value) defaults[key] = value.split('+');
        }
    }
    const list = descendants(dsd, 'DimensionList')[0];
    if (!list) throw new Error('Variabelrekkefølgen mangler i strukturen.');
    const dimensions = children(list, 'Dimension').sort((a, b) => Number(a.getAttribute('position')) - Number(b.getAttribute('position'))).map(node => {
        if (!/^\d+$/.test(node.getAttribute('position') || '')) throw new Error('Variabelrekkefølgen kunne ikke leses.');
        const code = node.getAttribute('id');
        const enumRef = reference(child(child(node, 'LocalRepresentation') || node, 'Enumeration'));
        const codelist = enumRef && descendants(document, 'Codelist').find(list => list.getAttribute('id') === enumRef.getAttribute('id') && list.getAttribute('agencyID') === enumRef.getAttribute('agencyID') && list.getAttribute('version') === enumRef.getAttribute('version'));
        const conceptRef = reference(child(node, 'ConceptIdentity'));
        const scheme = conceptRef && descendants(document, 'ConceptScheme').find(scheme => scheme.getAttribute('id') === conceptRef.getAttribute('maintainableParentID') && scheme.getAttribute('agencyID') === conceptRef.getAttribute('agencyID') && (!conceptRef.getAttribute('maintainableParentVersion') || scheme.getAttribute('version') === conceptRef.getAttribute('maintainableParentVersion')));
        const concept = scheme && children(scheme, 'Concept').find(concept => concept.getAttribute('id') === conceptRef.getAttribute('id'));
        let values = codelist ? children(codelist, 'Code').map(node => ({ code: node.getAttribute('id'), label: name(node) })) : (limits[code] || []).map(code => ({ code, label: code }));
        if (limits[code]) values = values.filter(value => limits[code].includes(value.code));
        if (values.some(value => !token.test(value.code))) throw new Error('Datasettet bruker variabelkoder som denne byggeren ikke støtter. Bruk Data query-lenken fra OECD.');
        return { code, label: concept ? name(concept) : code, values, free: !codelist && !limits[code] };
    });
    if (!dimensions.length || dimensions.some(dim => !dim.free && !dim.values.length)) throw new Error('Strukturen mangler tilgjengelige variabelverdier.');
    return { flow: resultFlow, dimensions, defaults, fetchedAt: new Date().toISOString() };
}
