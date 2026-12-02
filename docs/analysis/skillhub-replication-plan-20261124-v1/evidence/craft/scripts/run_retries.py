#!/usr/bin/env python3
"""Retry pass: transient edge 503 and CDP stale-snapshot click flakes.

Failed first/second attempts are preserved under their original result files;
retry outputs use -re1 / -re2 suffixes so no failed record is overwritten.
"""
import json
import pathlib
import subprocess
import sys
import time

ROOT = pathlib.Path('/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft')
CLI = pathlib.Path('/home/user/Doubao/chats/38455844138396418/craft-verification/craft-anything-0.6.1-linux-x86_64/bin/craft-anything-cli')
OUT = ROOT / 'scenarios'
DETAIL = 'https://www.skillhub.cn/skills/zcwl/multi-search-engine'


def goto(url, wait=2500):
    return {'kind': 'goto', 'url': url, 'wait_ms': wait}


def click(role, name):
    return {'kind': 'click', 'role': role, 'name': name}


def wait(ms=1200):
    return {'kind': 'wait', 'ms': ms}


SCENARIOS = {
    'soul-persona-detail-re1': {
        'actions': [goto('https://www.skillhub.cn/soul'), wait(2500), click('button', 'YYDS・神人 人设详情'), wait(1800)],
        'width': 1440, 'height': 900,
    },
    'detail-recommendations-refresh-re1': {
        'actions': [goto(DETAIL), wait(2500), click('button', '换一换'), wait(1800)],
        'width': 1440, 'height': 900,
    },
    'skills-sort-newest-re1': {
        'actions': [goto('https://www.skillhub.cn/skills'), wait(2500), click('button', '最近上新'), wait(1800)],
        'width': 1440, 'height': 900,
    },
    'contest-home-re2': {
        'actions': [goto('https://www.skillhub.cn/contest'), wait(3000)],
        'width': 1440, 'height': 900,
    },
    'areas-gaokao-re1': {
        'actions': [goto('https://www.skillhub.cn/areas/gaokao'), wait(2500)],
        'width': 1440, 'height': 900,
    },
}


def main():
    selected = set(sys.argv[1:]) if len(sys.argv) > 1 else set(SCENARIOS)
    summary = []
    for name, meta in SCENARIOS.items():
        if name not in selected:
            continue
        scenario = {
            'headless': True, 'launch': True, 'actions': meta['actions'],
            'capture_network': True,
            'capture': {'at_end': ['dom', 'accessibility', 'screenshot'], 'events': ['console', 'page_errors']},
            'environment': {'width': meta['width'], 'height': meta['height'], 'locale': 'zh-CN', 'timezone': 'Asia/Shanghai'},
            'timeout_secs': 90,
        }
        (OUT / f'{name}.input.json').write_text(json.dumps(scenario, ensure_ascii=False, indent=2), encoding='utf-8')
        (OUT / f'{name}.check-input.json').write_text(json.dumps({'script': scenario}, ensure_ascii=False), encoding='utf-8')
        check = subprocess.run(
            [str(CLI), 'web-walkthrough-check', '--json', '@' + str(OUT / f'{name}.check-input.json'), '--output-format', 'json'],
            capture_output=True, text=True, timeout=30,
        )
        (OUT / f'{name}.check.json').write_text(check.stdout + ('\nSTDERR:\n' + check.stderr if check.stderr else ''), encoding='utf-8')
        started = time.time()
        if check.returncode != 0:
            summary.append({'name': name, 'check_exit': check.returncode, 'run_exit': None})
            continue
        run = subprocess.run(
            [str(CLI), '--allow-run', '--deep', 'web-walkthrough-record', '--json', '@' + str(OUT / f'{name}.input.json'), '--output-format', 'json'],
            capture_output=True, text=True, timeout=120,
        )
        (OUT / f'{name}.result.json').write_text(run.stdout, encoding='utf-8')
        (OUT / f'{name}.stderr.txt').write_text(run.stderr, encoding='utf-8')
        summary.append({'name': name, 'check_exit': check.returncode, 'run_exit': run.returncode,
                        'seconds': round(time.time() - started, 2), 'started_at': time.strftime('%Y-%m-%dT%H:%M:%S%z')})
        (OUT / 'retries-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
