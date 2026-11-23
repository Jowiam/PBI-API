import test from 'node:test';
import assert from 'node:assert/strict';
import { ssbCountyGroups, selectCountyMunicipalities } from './ssbGeography.mjs';
import { buildSSBSelection } from './ssb.mjs';

test('SSB county choices include available municipalities, without totals, districts or unknown codes', () => {
    const dim = { code: 'Region', geo: true, codes: ['0', '55', '5501', '5503', '550101', '5500', '5591', '5601', '9999'], labels: { '55': 'Troms Romsa Tromssa' } };
    const groups = ssbCountyGroups(dim);
    assert.deepEqual(groups, [
        { code: '55', label: 'Troms Romsa Tromssa', municipalities: ['5501', '5503'] },
        { code: '56', label: 'Finnmark', municipalities: ['5601'] }
    ]);
    assert.deepEqual(ssbCountyGroups({ ...dim, geo: false }), []);
    assert.deepEqual(ssbCountyGroups({ ...dim, codes: ['0', '55'] }), []);
});

test('Historical and prefixed municipality codes stay distinct and unchanged in SSB exports', () => {
    const dim = { code: 'Region', geo: true, codes: ['1902', 'K-5501', 'K-5503', 'F-55', '0301'], labels: {} };
    const groups = ssbCountyGroups(dim);
    assert.equal(groups.find(group => group.code === '19').label, 'Troms');
    const group = groups.find(group => group.code === '55');
    const config = selectCountyMunicipalities({ mode: 'item', values: ['0301', 'K-5501'] }, group);
    assert.deepEqual(config.values, ['0301', 'K-5501', 'K-5503']);
    assert.deepEqual(buildSSBSelection([dim], { Region: config }).selection[0].valueCodes, ['K-5501', 'K-5503', '0301']);
    assert.deepEqual(selectCountyMunicipalities(config, group, true).values, ['0301']);
});
