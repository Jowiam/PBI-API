export const OECD_TERRITORY_GUIDE = 'https://www.oecd.org/en/publications/oecd-regions-and-cities-at-a-glance-2026_1fc64125-en/full-report/description-of-regions-and-functional-geographies_b6a41752.html';
export const NORDIC_REGIONAL_LEVELS = [
    { code: 'NOR', prefixes: ['NO', 'NOR'], label: 'Norge', level: 'TL3', unit: 'fylker', larger: 'landsdeler' },
    { code: 'SWE', prefixes: ['SE', 'SWE'], label: 'Sverige', level: 'TL3', unit: 'län', larger: 'riksområden' },
    { code: 'FIN', prefixes: ['FI', 'FIN'], label: 'Finland', level: 'TL3', unit: 'maakunnat / landskap', larger: 'storområder' },
    { code: 'DNK', prefixes: ['DK', 'DNK'], label: 'Danmark', level: 'TL2', unit: 'regioner', smaller: 'landsdele' },
    { code: 'ISL', prefixes: ['IS', 'ISL'], label: 'Island', level: 'TL3', unit: 'landshlutar', larger: 'hovedstadsområdet / øvrige Island' }
];

const sourceURL = id => 'https://data-explorer.oecd.org/vis?' + new URLSearchParams({ 'df[ag]': 'OECD.CFE.EDS', 'df[ds]': 'dsDisseminateFinalDMZ', 'df[id]': id, 'df[vs]': '', lc: 'en' });
export const OECD_REGIONAL_FLOWS = [
    ['DSD_REG_DEMO@DF_POP_BROAD', 'Population by broad age groups - Regions', 'Befolkning etter brede aldersgrupper', 'Innbyggertall, barn, yrkesaktiv alder og eldre. TL2 og TL3.', 'Befolkning'],
    ['DSD_REG_DEMO@DF_DENSITY', 'Population density and area - Regions', 'Befolkningstetthet og areal', 'Tetthet og landareal. TL2 og TL3.', 'Befolkning'],
    ['DSD_REG_DEMO@DF_DEMO', 'Demography statistics - Regions', 'Demografi – samlet API-datasett', 'Befolkning, alder, dødsfall, forsørgerforhold, fruktbarhet og flytting. Avgrens indikatorene før uthenting.', 'Befolkning'],
    ['DSD_REG_ECO@DF_GDP', 'Gross domestic product - Regions', 'Regionalt BNP og BNP per innbygger', 'TL2 og TL3. Økonomiske data kan bruke sammenslåtte storbyregioner (TL3C); sjekk regiongrunnlaget.', 'Økonomi'],
    ['DSD_REG_ECO@DF_GVA', 'Gross value added by main economic activity - Regions', 'Bruttoprodukt etter næring', 'Verdiskaping etter brede næringer. TL2 og TL3; storbyregioner kan være slått sammen.', 'Økonomi'],
    ['DSD_REG_ECO@DF_ECO', 'Economic statistics - Regions', 'Regionaløkonomi – samlet API-datasett', 'BNP, verdiskaping, sysselsetting, produktivitet og inntektsmål. Indikatorenes geografiske dekning varierer.', 'Økonomi'],
    ['DSD_REG_LAB@DF_LEVELS', 'Labour indicators levels - Regions', 'Arbeidsstyrke, sysselsatte og arbeidsledige', 'Antall personer etter kjønn og alder. TL2 og TL3 der data finnes.', 'Arbeidsmarked'],
    ['DSD_REG_LAB@DF_RATES', 'Labour indicators rates - Regions', 'Sysselsettings- og arbeidsledighetsrater', 'Deltakelse, sysselsettingsandel og arbeidsledighet. TL2 og TL3 der data finnes.', 'Arbeidsmarked'],
    ['DSD_REG_HEALTH@DF_STATUS', 'Health status - Regions', 'Forventet levealder og dødelighet', 'Helseindikatorer på TL2, og TL3 der data finnes. Små befolkninger kan gi ustabile rater.', 'Helse'],
    ['DSD_REG_EDU@DF_ATTAIN', 'Educational attainment - Regions', 'Utdanningsnivå – større regioner (TL2)', 'OECD beskriver dette datasettet som TL2. For Norge og Sverige er dette større områder enn fylker/län.', 'Utdanning', 'larger'],
    ['DSD_REG_HEALTH@DF_HEALTH', 'Health statistics - Regions', 'Regional helse – samlet API-datasett', 'Leger, sykepleiere, sykehussenger, helseutfall og helserisiko. TL2 og TL3 der data finnes. Avgrens indikatorene.', 'Helse'],
    ['DSD_REG_HEALTH@DF_RISK', 'Health risks - Regions', 'Helserisiko og luftforurensning', 'Fedme, eksponering for PM2.5 og dødelighet ved hjerte-, kar- og luftveissykdommer. TL2; TL3 der data finnes.', 'Helse'],
    ['DSD_REG_SOC@DF_HOUSING', 'Housing - Regions', 'Bolig og bokostnader', 'Rom per innbygger og bokostnader. TL2 anbefales som utgangspunkt; kontroller faktisk nivå og indikatordekning i metadata.', 'Bolig og levekår', 'larger'],
    ['DSD_REG_SOC@DF_BROADBAND', 'Internet broadband access - Regions', 'Bredbånd i husholdninger', 'Andel husholdninger med bredbånd. TL2 anbefales som utgangspunkt; kontroller tilgjengelige regionale nivåer.', 'Digitalisering', 'larger'],
    ['DSD_REG_SOC@DF_INCOME_INEQ', 'Income inequalities - Regions', 'Inntektsulikhet og relativ fattigdom – TL2', 'Relativ fattigdom og inntektsforholdet mellom øverste og nederste femdel (S80/S20). OECD beskriver større regioner (TL2).', 'Bolig og levekår', 'larger'],
    ['DSD_REG_SOC@DF_SAFETY', 'Safety - Regions', 'Trygghet og transportdødelighet', 'Drap, kjøretøytyveri og dødsfall knyttet til transport. Kontroller indikator, regionalt nivå og årgang.', 'Trygghet og transport'],
    ['DSD_REG_SOC@DF_VOTER', 'Civic engagement - Regions', 'Valgdeltakelse i regionene', 'Deltakelse ved nasjonale valg som andel registrerte velgere. Dette er ikke valgdeltakelse ved fylkestingsvalg.', 'Demokrati'],
    ['DSD_REG_SOC@DF_SOC', 'Social statistics - Regions', 'Samfunn og levekår – samlet API-datasett', 'Trygghet, valgdeltakelse, private kjøretøy, bolig og inntektsulikhet. Nivå og dekning varierer mellom indikatorene.', 'Bolig og levekår'],
    ['DSD_REG_INNOV@DF_PAT', 'Patent applications - Regions', 'Patentsøknader og teknologi', 'Internasjonale PCT-patentsøknader etter teknologiområde. TL2 og TL3. Kontroller eventuell storbyaggregering.', 'Innovasjon og forskning'],
    ['DSD_REG_INNOV@DF_RD_PERS', 'R&D personnel by sector of performance - Regions', 'FoU-personale etter sektor – TL2', 'Personer og årsverk i forskning og utvikling etter kjønn og utførende sektor. Større regioner (TL2).', 'Innovasjon og forskning', 'larger'],
    ['DSD_REG_INNOV@DF_INNOV', 'Innovation statistics - Regions', 'Innovasjon og FoU – samlet API-datasett', 'Patentsøknader, FoU-personale og FoU-utgifter. FoU beskrives på TL2; patentdata kan også finnes på TL3.', 'Innovasjon og forskning', 'larger'],
    ['DSD_REG_CLIM@DF_DEGREE_DAYS', 'Cooling and heating degree days - Regions', 'Oppvarmings- og kjølegraddager', 'Modellbaserte klimaindikatorer for oppvarmings- og kjølebehov fra ERA5-Land. TL2 og TL3; ikke faktisk energiforbruk.', 'Klima og energi']
].map(([id, label, titleNo, description, topic, fit = 'county']) => ({ space: 'public', agency: 'OECD.CFE.EDS', id, version: 'latest', label, titleNo, description, topic,
    regional: true, regionalFit: fit, defaultRegionalLevel: fit === 'larger' ? 'TL2' : 'TL3', sourceURL: sourceURL(id) }));

export function regionalDimensions(metadata) {
    const area = metadata.dimensions.find(dim => dim.code === 'REF_AREA');
    const level = metadata.dimensions.find(dim => dim.code === 'TERRITORIAL_LEVEL');
    return area && level ? { area, level } : null;
}

export function nordicRegionAreas(metadata, country) {
    const dimensions = regionalDimensions(metadata);
    if (!dimensions) return [];
    const countries = country === 'NORDIC' ? NORDIC_REGIONAL_LEVELS : NORDIC_REGIONAL_LEVELS.filter(item => item.code === country);
    // Use only actual metadata values. ISO-3 national totals are never regional selections.
    return dimensions.area.values.filter(value => countries.some(item => item.prefixes.some(prefix => new RegExp('^' + prefix + '[0-9][A-Za-z0-9_-]*$').test(value.code))));
}

export function nordicRegionalSelection(metadata, selections, country, level) {
    const dimensions = regionalDimensions(metadata);
    if (!dimensions) throw new Error('Datasettet mangler egne variabler for region og territorielt nivå.');
    if (!['TL2', 'TL3'].includes(level) || !dimensions.level.values.some(value => value.code === level)) throw new Error('Datasettet tilbyr ikke ' + level + '. Velg et annet nivå eller datasett.');
    const areas = nordicRegionAreas(metadata, country);
    if (!areas.length) throw new Error('Ingen regionkoder for dette landet er funnet i datasettets metadata.');
    return { ...selections, REF_AREA: { all: false, values: areas.map(value => value.code) }, TERRITORIAL_LEVEL: { all: false, values: [level] } };
}

export function regionalInitialSelection(metadata, selections) {
    if (!metadata.flow.regional || !regionalDimensions(metadata)) return selections;
    try { return nordicRegionalSelection(metadata, selections, 'NOR', metadata.flow.defaultRegionalLevel || 'TL3'); }
    catch { return { ...selections, REF_AREA: { all: false, values: [] }, TERRITORIAL_LEVEL: { all: false, values: [] } }; }
}

export function enrichRegionalFlow(flow) {
    const extra = OECD_REGIONAL_FLOWS.find(item => item.agency === flow.agency && item.id === flow.id && item.space === flow.space);
    return extra ? { ...extra, ...flow } : flow;
}
