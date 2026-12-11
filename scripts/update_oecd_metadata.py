"""Refresh OECD's public dataset catalogue and explicitly requested SDMX structures.

Examples:
  python scripts/update_oecd_metadata.py --catalog
  python scripts/update_oecd_metadata.py --flow 'OECD.SDD.STES,DSD_STES@DF_CLI,4.1'
No observation data is downloaded. HTTP errors stop the update; no automatic retries.
"""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1] / 'data/oecd'
NS = {'s': 'http://www.sdmx.org/resources/sdmxml/schemas/v2_1/structure',
      'c': 'http://www.sdmx.org/resources/sdmxml/schemas/v2_1/common'}


def download(url):
    with urlopen(Request(url, headers={'Accept': 'application/vnd.sdmx.structure+xml;version=2.1'}), timeout=60) as response:
        value = response.read(25_000_001)
    if len(value) > 25_000_000:
        raise ValueError('Metadata exceeds the 25 MB import limit.')
    ET.fromstring(value)
    return value


def catalogue(xml, space):
    items = []
    for node in ET.fromstring(xml).findall('.//s:Dataflows/s:Dataflow', NS):
        names = node.findall('c:Name', NS)
        name = next((n.text for n in names if n.get('{http://www.w3.org/XML/1998/namespace}lang') == 'en'), node.get('id'))
        items.append({'space': space, 'agency': node.get('agencyID'), 'id': node.get('id'),
                      'version': node.get('version'), 'label': name})
    if not items:
        raise ValueError('No dataflows found; existing catalogue was not replaced.')
    return items


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--catalog', action='store_true')
    parser.add_argument('--flow', action='append', default=[])
    parser.add_argument('--space', choices=['public', 'sti-public', 'dcd-public'], default='public')
    args = parser.parse_args()
    if not args.catalog and not args.flow:
        parser.error('Choose --catalog or --flow AGENCY,ID,VERSION')
    ROOT.mkdir(parents=True, exist_ok=True)
    target = ROOT / 'catalog.json'
    old = json.loads(target.read_text(encoding='utf-8')) if target.exists() else {'flows': []}
    cached = {(f['space'], f['agency'], f['id'], f['version']): f.get('structureFile') for f in old['flows']}
    if args.catalog:
        items = catalogue(download('https://sdmx.oecd.org/' + args.space + '/rest/dataflow/all/all/latest?references=none'), args.space)
        for flow in items:
            structure_file = cached.get((flow['space'], flow['agency'], flow['id'], flow['version']))
            if structure_file:
                flow['structureFile'] = structure_file
        old = {'fetchedAt': datetime.now(timezone.utc).isoformat(), 'curated': False,
               'flows': [f for f in old['flows'] if f['space'] != args.space] + items}
    for flow_ref in args.flow:
        parts = flow_ref.split(',')
        if len(parts) != 3 or not re.fullmatch(r'[\w.-]+,[\w@-]+,\d+(?:\.\d+){0,3}', flow_ref):
            raise ValueError('Use AGENCY,ID,VERSION with an explicit version.')
        agency, ident, version = parts
        xml = download(f'https://sdmx.oecd.org/{args.space}/rest/dataflow/{agency}/{ident}/{version}?references=all')
        flows = catalogue(xml, args.space)
        flow = next(f for f in flows if f['agency'] == agency and f['id'] == ident and f['version'] == version)
        filename = 'structures/' + args.space + '_' + agency + '_' + ident.replace('@', '_') + '_' + version + '.xml'
        (ROOT / 'structures').mkdir(exist_ok=True)
        (ROOT / filename).write_bytes(xml)
        flow['structureFile'] = filename
        old['flows'] = [f for f in old['flows'] if (f['space'], f['agency'], f['id'], f['version']) != (args.space, agency, ident, version)] + [flow]
    old['fetchedAt'] = datetime.now(timezone.utc).isoformat()
    target.write_text(json.dumps(old, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print('Saved', len(old['flows']), 'dataset references')
