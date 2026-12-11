import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseOECDURL, oecdDataURL, validatePeriods, oecdSelectionKey, selectionsFromOECDKey,
    initialOECDSelections, oecdRCode, oecdPowerQuery, fetchOECDXML } from './oecd.mjs';

const flow = { space: 'public', agency: 'OECD.SDD.STES', id: 'DSD_STES@DF_CLI', version: '4.1' };
const model = { flow, dimensions: [
    { code: 'REF_AREA', label: 'Country', values: [{ code: 'NOR', label: 'Norway' }, { code: 'SWE', label: 'Sweden' }] },
    { code: 'FREQ', label: 'Frequency', values: [{ code: 'A', label: 'Annual' }] },
    { code: 'MEASURE', label: 'Measure', values: [{ code: 'M1', label: 'First' }, { code: 'M2', label: 'Second' }] }
], defaults: { MEASURE: ['M2'] } };

test('OECD keys preserve metadata order, multi-select codes and wildcard positions', () => {
    const choices = initialOECDSelections(model);
    assert.equal(oecdSelectionKey(model, choices), 'NOR.A.M2');
    choices.REF_AREA.values = ['NOR', 'SWE', 'NOR']; choices.MEASURE.all = true;
    const key = oecdSelectionKey(model, choices);
    assert.equal(key, 'NOR+SWE.A.');
    assert.equal(oecdSelectionKey(model, selectionsFromOECDKey(model, key)), key);
    assert.equal(oecdSelectionKey(model, selectionsFromOECDKey(model, 'all')), 'all');
    assert.throws(() => selectionsFromOECDKey(model, 'NOR.A'), /rekkefølge/);
    assert.throws(() => selectionsFromOECDKey(model, 'XXX.A.M1'), /Ugyldige/);
    choices.REF_AREA.values = [];
    assert.throws(() => oecdSelectionKey(model, choices), /minst én/);
});

test('OECD URL import accepts the official spaces and rejects unsafe or silently lossy inputs', () => {
    const url = oecdDataURL(flow, 'NOR+SWE.A.', { startPeriod: '2024', endPeriod: '2025-Q4' });
    const parsed = parseOECDURL(url);
    assert.deepEqual(parsed.flow, flow);
    assert.equal(parsed.key, 'NOR+SWE.A.');
    assert.equal(parsed.options.startPeriod, '2024');
    assert.equal(new URL(url).searchParams.get('format'), 'csvfilewithlabels');
    const unpinned = parseOECDURL('https://sdmx.oecd.org/dcd-public/rest/v1/data/OECD,DATA,/all?format=csvfile');
    assert.equal(unpinned.flow.version, 'latest'); assert.equal(unpinned.options.labels, false);
    for (const bad of [url.replace('sdmx.oecd.org', 'evil.example'), url.replace('https:', 'http:'), url.replace('public/rest', 'private/rest'), url + '&startPeriod=2020', url + '&lastNObservations=1', url + '#fragment']) assert.throws(() => parseOECDURL(bad));
    assert.throws(() => parseOECDURL('https://data-explorer.oecd.org/vis?df[id]=TEST'), /sdmx.oecd/);
    assert.throws(() => oecdDataURL(flow, 'NOR/A'), /Ugyldig/);
});

test('OECD period validation respects inclusive year/quarter/month ranges and leap dates', () => {
    for (const [start, end] of [['2025-02', '2025'], ['2025', '2025-Q1'], ['2025-S1', '2025-Q2'], ['2024-02-29', '2024-03']]) assert.doesNotThrow(() => validatePeriods(start, end));
    for (const [start, end] of [['2025-02-29', '2025'], ['2025-13', '2026'], ['2025-Q4', '2025-Q1'], ['2025-04', '2025-Q1'], ['x', '2025']]) assert.throws(() => validatePeriods(start, end));
});

test('OECD exports request one UTF-8 CSV, preserve identifiers and reject non-observation responses', () => {
    const url = oecdDataURL(flow, 'NOR.A.M1', { startPeriod: '2025', endPeriod: '2025' });
    const r = oecdRCode(url), m = oecdPowerQuery(url);
    assert.match(r, /colClasses = "character"/); assert.match(r, /na.strings = ""/);
    assert.doesNotMatch(r, /requireNamespace|install.packages|req_retry|function\(/);
    assert.match(r, /OBS_VALUE/); assert.match(m, /Encoding = 65001/);
    assert.match(m, /RelativePath = "public\/rest\/data\//); assert.match(m, /Table.PromoteHeaders/);
    const long = oecdRCode(oecdDataURL(flow, Array(2000).fill('NOR').join('+')));
    assert.ok(long.split('\n').every(line => Buffer.byteLength(line) < 4094));
    const catalog = JSON.parse(fs.readFileSync(new URL('../../data/oecd/catalog.json', import.meta.url), 'utf8'));
    assert.equal(catalog.flows.length, 14);
    assert.equal(catalog.flows.filter(flow => flow.regional).length, 10);
    assert.ok(catalog.flows.some(flow => flow.structureFile));
});

test('OECD fetch reports access/rate limits without retries and preserves cancellation', async () => {
    const original = globalThis.fetch; let calls = 0;
    try {
        globalThis.fetch = async () => { calls++; return { ok: false, status: 403 }; };
        await assert.rejects(fetchOECDXML('https://sdmx.oecd.org/public/rest/dataflow/all'), /403/);
        assert.equal(calls, 1);
        globalThis.fetch = async () => ({ ok: false, status: 429 });
        await assert.rejects(fetchOECDXML('https://sdmx.oecd.org/public/rest/dataflow/all'), /grense/);
        const controller = new AbortController(); controller.abort();
        globalThis.fetch = async () => { throw new DOMException('Aborted', 'AbortError'); };
        await assert.rejects(fetchOECDXML('https://sdmx.oecd.org/public/rest/dataflow/all', controller.signal), { name: 'AbortError' });
        await assert.rejects(fetchOECDXML('https://sdmx.oecd.org/public/rest/dataflow/all'), /nettleseren/);
    } finally { globalThis.fetch = original; }
});

const candidates = ['Rscript', ...(process.env.LOCALAPPDATA ? [path.join(process.env.LOCALAPPDATA, 'Programs/R/R-4.5.3/bin/Rscript.exe')] : [])];
const rscript = candidates.find(candidate => spawnSync(candidate, ['--vanilla', '-e', 'quit(status=if(requireNamespace("httr2",quietly=TRUE)) 0 else 1)'], { encoding: 'utf8' }).status === 0);
test('Generated OECD R reads zeroes, missing observations, code NA and quoted CSV fields', { skip: !rscript && 'R/httr2 not installed' }, () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'oecd-r-'));
    try {
        const code = oecdRCode(oecdDataURL(flow, 'NOR.A.M1', { startPeriod: '2025' }));
        const source = `library(httr2)
request <- function(url) url
req_perform <- function(req) req
resp_body_string <- function(response) 'REF_AREA,OBS_VALUE,OBS_STATUS,UNIT_MULT,Name\nNOR,0,A,6,"Æ, Ø"\nNA,,M,0,""\n'
${code}
stopifnot(nrow(data) == 2L, data$OBS_VALUE[1] == "0", is.na(data$OBS_VALUE[2]), data$REF_AREA[2] == "NA", data$UNIT_MULT[1] == "6", data$Name[1] == "Æ, Ø")
resp_body_string <- function(response) '<html>Access denied</html>'
error <- tryCatch({${code}\n NULL}, error=identity)
stopifnot(inherits(error,"error"))
cat("OECD R OK\\n")`;
        const script = path.join(directory, 'test.R');
        fs.writeFileSync(script, source.replace(/[^\x00-\x7f]/g, char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')));
        const result = spawnSync(rscript, ['--vanilla', script], { cwd: directory, encoding: 'utf8', timeout: 30000 });
        assert.equal(result.status, 0, result.stdout + result.stderr);
    } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});
