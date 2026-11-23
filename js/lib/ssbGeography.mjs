// Fallback names for tables that list municipalities without county totals.
// SSB Klass, classification 104; includes historical county codes.
const countyNames = {
    '01': 'Østfold', '02': 'Akershus', '03': 'Oslo', '04': 'Hedmark', '05': 'Oppland',
    '06': 'Buskerud', '07': 'Vestfold', '08': 'Telemark', '09': 'Aust-Agder', '10': 'Vest-Agder',
    '11': 'Rogaland', '12': 'Hordaland', '13': 'Bergen', '14': 'Sogn og Fjordane',
    '15': 'Møre og Romsdal', '16': 'Sør-Trøndelag', '17': 'Nord-Trøndelag', '18': 'Nordland',
    '19': 'Troms', '20': 'Finnmark', '30': 'Viken', '31': 'Østfold', '32': 'Akershus',
    '33': 'Buskerud', '34': 'Innlandet', '38': 'Vestfold og Telemark', '39': 'Vestfold',
    '40': 'Telemark', '42': 'Agder', '46': 'Vestland', '50': 'Trøndelag',
    '54': 'Troms og Finnmark', '55': 'Troms', '56': 'Finnmark'
};

export function ssbCountyGroups(dim) {
    if (!dim.geo) return [];
    const groups = new Map();
    for (const code of dim.codes) {
        const match = /^(?:K-)?(\d{4})$/.exec(code);
        if (!match) continue;
        // XX00 denotes aggregates; XX9x is used for economic regions, not municipalities.
        const municipalityNumber = Number(match[1].slice(2));
        if (municipalityNumber === 0 || municipalityNumber >= 90) continue;
        const prefix = match[1].slice(0, 2);
        const label = dim.labels[prefix] || dim.labels['F-' + prefix] || countyNames[prefix];
        if (!label) continue;
        if (!groups.has(prefix)) groups.set(prefix, { code: prefix, label, municipalities: [] });
        groups.get(prefix).municipalities.push(code);
    }
    return [...groups.values()].sort((a, b) => a.code.localeCompare(b.code, 'nb'));
}

export function selectCountyMunicipalities(config, group, remove = false) {
    const members = new Set(group.municipalities);
    return { ...config, mode: 'item', values: remove
        ? config.values.filter(code => !members.has(code))
        : [...new Set([...config.values, ...group.municipalities])] };
}
