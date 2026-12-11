import test from 'node:test';
import assert from 'node:assert/strict';
import { OECD_REGIONAL_FLOWS, NORDIC_REGIONAL_LEVELS, regionalDimensions, nordicRegionAreas, nordicRegionalSelection, regionalInitialSelection, enrichRegionalFlow } from './oecdRegions.mjs';
import { oecdSelectionKey, initialOECDSelections, oecdDataURL } from './oecd.mjs';

const values = codes => codes.map(code => ({ code, label: code }));
const model = { flow: { space: 'public', agency: 'OECD.CFE.EDS', id: 'DSD_REG_ECO@DF_GDP', version: '2.4', regional: true }, dimensions: [
    { code: 'FREQ', label: 'Frequency', values: values(['A']) },
    { code: 'TERRITORIAL_LEVEL', label: 'Level', values: values(['CTRY', 'TL2', 'TL3']) },
    { code: 'REF_AREA', label: 'Region', values: values(['NOR', 'NO01', 'NO011', 'SWE', 'SE11', 'SE110', 'FIN', 'FI19', 'FI193', 'DNK', 'DK01', 'DK011', 'ISL', 'IS01', 'IS010', 'USA', 'US01', 'NOZZZ']) },
    { code: 'MEASURE', label: 'Measure', values: values(['GDP']) }
] };

test('Regional catalogue prioritises county-relevant subjects and separates TL2 education', () => {
    assert.equal(OECD_REGIONAL_FLOWS.length, 22);
    assert.equal(new Set(OECD_REGIONAL_FLOWS.map(flow => flow.id)).size, 22);
    assert.equal(OECD_REGIONAL_FLOWS.filter(flow => flow.regionalFit === 'larger').length, 6);
    for (const flow of OECD_REGIONAL_FLOWS.filter(flow => flow.regionalFit === 'larger')) assert.equal(flow.defaultRegionalLevel, 'TL2');
    assert.ok(OECD_REGIONAL_FLOWS.every(flow => flow.sourceURL.startsWith('https://data-explorer.oecd.org/') && flow.regional));
    const education = OECD_REGIONAL_FLOWS.find(flow => flow.id === 'DSD_REG_EDU@DF_ATTAIN');
    assert.equal(education.regionalFit, 'larger'); assert.equal(education.defaultRegionalLevel, 'TL2');
    assert.equal(NORDIC_REGIONAL_LEVELS.find(country => country.code === 'DNK').level, 'TL2');
    for (const country of NORDIC_REGIONAL_LEVELS.filter(country => country.code !== 'DNK')) assert.equal(country.level, 'TL3');
    const enriched = enrichRegionalFlow({ ...model.flow, version: '2.5', label: 'Current OECD label' });
    assert.equal(enriched.version, '2.5'); assert.equal(enriched.label, 'Current OECD label'); assert.ok(enriched.titleNo);
});

test('Nordic presets use existing regional codes and exclude national totals and other countries', () => {
    assert.deepEqual(nordicRegionAreas(model, 'NOR').map(value => value.code), ['NO01', 'NO011']);
    const nordic = nordicRegionAreas(model, 'NORDIC').map(value => value.code);
    assert.equal(nordic.length, 10);
    assert.ok(!nordic.includes('NOR') && !nordic.includes('SWE') && !nordic.includes('US01') && !nordic.includes('NOZZZ'));
    const start = initialOECDSelections(model);
    const norwegian = nordicRegionalSelection(model, start, 'NOR', 'TL3');
    assert.deepEqual(norwegian.TERRITORIAL_LEVEL.values, ['TL3']);
    assert.deepEqual(norwegian.REF_AREA.values, ['NO01', 'NO011']);
    assert.deepEqual(norwegian.MEASURE, start.MEASURE);
    assert.equal(oecdSelectionKey(model, norwegian), 'A.TL3.NO01+NO011.GDP');
    assert.match(oecdDataURL(model.flow, oecdSelectionKey(model, norwegian)), /A.TL3.NO01\+NO011.GDP/);
    const danish = nordicRegionalSelection(model, start, 'DNK', 'TL2');
    assert.equal(oecdSelectionKey(model, danish), 'A.TL2.DK01+DK011.GDP');
});

test('Regional defaults do not silently replace unavailable county levels with larger regions', () => {
    const tl2 = { ...model, dimensions: model.dimensions.map(dim => dim.code === 'TERRITORIAL_LEVEL' ? { ...dim, values: values(['TL2']) } : dim) };
    assert.throws(() => nordicRegionalSelection(tl2, initialOECDSelections(tl2), 'NOR', 'TL3'), /tilbyr ikke TL3/);
    const initial = regionalInitialSelection(tl2, initialOECDSelections(tl2));
    assert.deepEqual(initial.REF_AREA.values, []);
    assert.deepEqual(initial.TERRITORIAL_LEVEL.values, []);
    const education = { ...tl2, flow: { ...tl2.flow, defaultRegionalLevel: 'TL2' } };
    assert.deepEqual(regionalInitialSelection(education, initialOECDSelections(education)).TERRITORIAL_LEVEL.values, ['TL2']);
    const empty = { ...model, dimensions: model.dimensions.map(dim => dim.code === 'REF_AREA' ? { ...dim, values: values(['NOR', 'USA']) } : dim) };
    assert.throws(() => nordicRegionalSelection(empty, {}, 'NOR', 'TL3'), /Ingen regionkoder/);
    assert.equal(regionalDimensions({ dimensions: [] }), null);
});
