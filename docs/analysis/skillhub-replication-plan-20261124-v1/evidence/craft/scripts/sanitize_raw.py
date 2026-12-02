#!/usr/bin/env python3
"""Redact non-product beacon/telemetry URLs in raw stored Evidence copies.

Product hosts (api.skillhub.cn / www.skillhub.cn / skillhub.cn) keep their
public path and query. Every other host is reduced to scheme://host so device
identifiers (uin), sdk tokens, attaid/product_id and session ids are not kept.
Event text URLs are reduced the same way.
"""
import json
import pathlib
import re
from urllib.parse import urlparse

SCEN = pathlib.Path('/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/scenarios')
PRODUCT_HOSTS = ('api.skillhub.cn', 'www.skillhub.cn', 'skillhub.cn')
SENSITIVE_QUERY = {'uin', 'token', 'attaid', 'aid', 'sessionid', 'appkey', 'product_id', 'id', 'secret', 'code', 'state'}


def clean_url(url: str) -> str:
    if not url:
        return url
    p = urlparse(url)
    if not p.netloc:
        return url
    if any(p.netloc == h or p.netloc.endswith('.' + h) for h in PRODUCT_HOSTS):
        if not p.query:
            return url
        kept = []
        for kv in p.query.split('&'):
            k = kv.split('=', 1)[0].lower()
            kept.append(kv.split('=', 1)[0] + '=<redacted>' if k in SENSITIVE_QUERY else kv)
        return p._replace(query='&'.join(kept)).geturl()
    return f'{p.scheme}://{p.netloc}/<redacted>'


def clean_text(text: str) -> str:
    if not text:
        return text
    return re.sub(r'https?://[^\s\'")\]]+', lambda m: clean_url(m.group(0)), text)


count = 0
for p in sorted(SCEN.glob('*.result.json')):
    data = json.loads(p.read_text(encoding='utf-8'))
    changed = False
    for req in data.get('result', {}).get('network', {}).get('requests', []):
        u = req.get('url')
        if u:
            cu = clean_url(u)
            if cu != u:
                req['url'] = cu
                changed = True
    for ev in data.get('result', {}).get('events', {}).get('items', []):
        t = ev.get('text')
        if t:
            ct = clean_text(t)
            if ct != t:
                ev['text'] = ct
                changed = True
    if changed:
        p.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
        count += 1

print(f'sanitized {count} raw evidence files')
