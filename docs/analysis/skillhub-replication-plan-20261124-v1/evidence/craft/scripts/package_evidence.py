#!/usr/bin/env python3
"""Build evidence manifest (sha256) and zip for the round-2 craft evidence."""
import hashlib
import json
import pathlib
import zipfile

ROOT = pathlib.Path('/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft')
EXCLUDE_DIRS = {'project', '__pycache__'}
EXCLUDE_SUFFIX = {'.zip'}
EXCLUDE_FILES = {'evidence-manifest.json'}

files = []
for p in sorted(ROOT.rglob('*')):
    if not p.is_file():
        continue
    if any(part in EXCLUDE_DIRS for part in p.relative_to(ROOT).parts):
        continue
    if p.suffix in EXCLUDE_SUFFIX or p.name in EXCLUDE_FILES:
        continue
    rel = p.relative_to(ROOT)
    h = hashlib.sha256(p.read_bytes()).hexdigest()
    files.append({'path': str(rel), 'bytes': p.stat().st_size, 'sha256': h})

manifest = {
    'tool': 'craft-anything',
    'version': '0.6.1',
    'target': 'https://www.skillhub.cn/',
    'file_count': len(files),
    'files': files,
}
(ROOT / 'evidence-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')

zip_path = ROOT / 'craft-site-expansion-evidence.zip'
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(ROOT / f['path'], f['path'])
    z.write(ROOT / 'evidence-manifest.json', 'evidence-manifest.json')

print(json.dumps({'files': len(files), 'zip': str(zip_path), 'zip_bytes': zip_path.stat().st_size}, ensure_ascii=False))
