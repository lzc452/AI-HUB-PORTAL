#!/usr/bin/env python3
"""Second-pass craft-anything 0.6.1 scenarios: retries, interaction, split static pages.

Read-only guest interactions only: navigation clicks, filter/sort/tab toggles, persona
detail view. No form submit, favorite, comment, payment or publish action.
"""
import json
import pathlib
import subprocess
import sys
import time

ROOT = pathlib.Path('/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft')
CLI = pathlib.Path('/home/user/Doubao/chats/38455844138396418/craft-verification/craft-anything-0.6.1-linux-x86_64/bin/craft-anything-cli')
OUT = ROOT / 'scenarios'
OUT.mkdir(parents=True, exist_ok=True)

DETAIL = 'https://www.skillhub.cn/skills/zcwl/multi-search-engine'


def goto(url, wait=2500):
    return {'kind': 'goto', 'url': url, 'wait_ms': wait}


def click(role, name):
    return {'kind': 'click', 'role': role, 'name': name}


def wait(ms=1200):
    return {'kind': 'wait', 'ms': ms}


SCENARIOS = {
    # ---- retries for transient edge 503 / loading states ----
    'enterprise-detail-rwhv0nty': {
        'module': 'enterprise-zone',
        'page_url': 'https://www.skillhub.cn/enterprise/org-rwhv0nty',
        'entry': '首轮列表/旧首页线索同域；org-rwhv0nty 在公开企业 API 返回 200（规划用 curl 只读探测，证据以浏览器场景为准）。',
        'actions': [goto('https://www.skillhub.cn/enterprise/org-rwhv0nty'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'contest-home-retry': {
        'module': 'contest',
        'page_url': 'https://www.skillhub.cn/contest',
        'entry': '首轮 /contest 停留在「大赛信息加载中」，本轮重试区分瞬时 503 与持续不可用。',
        'actions': [goto('https://www.skillhub.cn/contest'), wait(2500)],
        'width': 1440, 'height': 900,
    },
    'contest-skills-retry': {
        'module': 'contest',
        'page_url': 'https://www.skillhub.cn/contest/skills',
        'entry': 'sitemap /contest/skills；首轮 503 upstream error，本轮重试。',
        'actions': [goto('https://www.skillhub.cn/contest/skills'), wait(2500)],
        'width': 1440, 'height': 900,
    },
    'areas-featured-retry': {
        'module': 'campaign-areas',
        'page_url': 'https://www.skillhub.cn/areas/featured',
        'entry': 'sitemap /areas/featured；首轮 503 upstream error，本轮重试。',
        'actions': [goto('https://www.skillhub.cn/areas/featured'), wait(2500)],
        'width': 1440, 'height': 900,
    },
    'areas-618': {
        'module': 'campaign-areas',
        'page_url': 'https://www.skillhub.cn/areas/618',
        'entry': 'sitemap /areas/618。',
        'actions': [goto('https://www.skillhub.cn/areas/618'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'areas-gaokao': {
        'module': 'campaign-areas',
        'page_url': 'https://www.skillhub.cn/areas/gaokao',
        'entry': 'sitemap /areas/gaokao。',
        'actions': [goto('https://www.skillhub.cn/areas/gaokao'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    # ---- split static pages ----
    'about-page': {
        'module': 'static-docs',
        'page_url': 'https://www.skillhub.cn/about',
        'entry': 'sitemap /about；首轮组合脚本仅保留末页 DOM，本轮拆分单独取证。',
        'actions': [goto('https://www.skillhub.cn/about'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'updates-page': {
        'module': 'static-docs',
        'page_url': 'https://www.skillhub.cn/updates',
        'entry': 'sitemap /updates。',
        'actions': [goto('https://www.skillhub.cn/updates'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'docs-verify-signature': {
        'module': 'static-docs',
        'page_url': 'https://www.skillhub.cn/docs/verify-signature',
        'entry': 'sitemap /docs/verify-signature。',
        'actions': [goto('https://www.skillhub.cn/docs/verify-signature'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    # ---- interactions ----
    'home-more-dropdown': {
        'module': 'nav-routing',
        'page_url': 'https://www.skillhub.cn/',
        'entry': '首页导航 button「更多」（首轮 a11y 定位）；展开后记录可见菜单项与链接。',
        'actions': [goto('https://www.skillhub.cn/'), wait(1200), click('button', '更多'), wait(1200)],
        'width': 1440, 'height': 900,
    },
    'soul-persona-detail': {
        'module': 'soul-square',
        'page_url': 'https://www.skillhub.cn/soul',
        'entry': 'SOUL 广场卡片 button「YYDS・神人 人设详情」（首轮 a11y 定位）；观察详情弹层/路由与游客边界。',
        'actions': [goto('https://www.skillhub.cn/soul'), wait(1500), click('button', 'YYDS・神人 人设详情'), wait(1500)],
        'width': 1440, 'height': 900,
    },
    'detail-comments-newest': {
        'module': 'skill-detail-comments',
        'page_url': DETAIL,
        'entry': '旧 craft detail-comments 仅捕获热门；本轮点「评论」Tab 后切「最新」排序。',
        'actions': [goto(DETAIL), wait(1500), click('button', '评论'), wait(1000), click('button', '最新'), wait(1500)],
        'width': 1440, 'height': 900,
    },
    'detail-recommendations-refresh': {
        'module': 'skill-detail',
        'page_url': DETAIL,
        'entry': '详情侧栏「换一换」推荐刷新按钮（首轮 a11y 定位）；观察推荐请求轮廓。',
        'actions': [goto(DETAIL), wait(1500), click('button', '换一换'), wait(1500)],
        'width': 1440, 'height': 900,
    },
    'skills-filter-category': {
        'module': 'skills-list',
        'page_url': 'https://www.skillhub.cn/skills',
        'entry': '列表筛选 button「所有场景分类」（首轮 a11y 定位）；展开分类下拉，只读观察。',
        'actions': [goto('https://www.skillhub.cn/skills'), wait(1500), click('button', '所有场景分类'), wait(1200)],
        'width': 1440, 'height': 900,
    },
    'skills-sort-newest': {
        'module': 'skills-list',
        'page_url': 'https://www.skillhub.cn/skills',
        'entry': '列表排序 button「最近上新」（首轮 a11y 定位）；观察列表请求参数。',
        'actions': [goto('https://www.skillhub.cn/skills'), wait(1500), click('button', '最近上新'), wait(1500)],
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
            summary.append({'name': name, 'check_exit': check.returncode, 'run_exit': None, 'seconds': 0, 'started_at': None})
            continue
        try:
            run = subprocess.run(
                [str(CLI), '--allow-run', '--deep', 'web-walkthrough-record', '--json', '@' + str(OUT / f'{name}.input.json'), '--output-format', 'json'],
                capture_output=True, text=True, timeout=120,
            )
            (OUT / f'{name}.result.json').write_text(run.stdout, encoding='utf-8')
            (OUT / f'{name}.stderr.txt').write_text(run.stderr, encoding='utf-8')
            exit_code = run.returncode
        except subprocess.TimeoutExpired as exc:
            (OUT / f'{name}.result.json').write_text(exc.stdout or '', encoding='utf-8')
            (OUT / f'{name}.stderr.txt').write_text((exc.stderr or '') + '\nTIMEOUT after 120s', encoding='utf-8')
            exit_code = 124
        summary.append({'name': name, 'check_exit': check.returncode, 'run_exit': exit_code,
                        'seconds': round(time.time() - started, 2), 'started_at': time.strftime('%Y-%m-%dT%H:%M:%S%z')})
        (OUT / 'round2-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')

    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
