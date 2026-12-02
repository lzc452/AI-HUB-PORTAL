#!/usr/bin/env python3
"""Round-2 craft-anything 0.6.1 public guest walkthrough runner for skillhub.cn.

Reuses the official CLI from the prior craft-verification install. Every run uses a
fresh private browser profile; only public pages and read-only scripted interactions.
No login, write, publish, payment, favorite or comment action is performed.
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


# module, page_url, entry evidence, guest boundary note are consumed by the index builder.
SCENARIOS = {
    # ---- 2.1 导航 / 路由 / 响应式 ----
    'home-nav-footer-1440': {
        'module': 'nav-routing',
        'page_url': 'https://www.skillhub.cn/',
        'entry': '公开首页链接 https://www.skillhub.cn/ ；旧 craft home 证据与旧 REA p0/home.html 同址可复核。',
        'actions': [goto('https://www.skillhub.cn/'), wait(1500)],
        'width': 1440, 'height': 900,
    },
    'home-nav-mobile-390': {
        'module': 'nav-routing',
        'page_url': 'https://www.skillhub.cn/',
        'entry': '公开首页链接；390px 宽度用于移动导航与响应式观察。',
        'actions': [goto('https://www.skillhub.cn/'), wait(1500)],
        'width': 390, 'height': 844,
    },
    'sitemap-public-routes': {
        'module': 'nav-routing',
        'page_url': 'https://skillhub.cn/sitemap.xml',
        'entry': '公开 robots.txt 声明 Sitemap: https://skillhub.cn/sitemap.xml ；旧 REA p0/sitemap.xml 为旧证据。',
        'actions': [goto('https://skillhub.cn/sitemap.xml'), wait(1000)],
        'width': 1440, 'height': 900,
    },
    # ---- 3.14 企业专区 ----
    'enterprise-zone-list': {
        'module': 'enterprise-zone',
        'page_url': 'https://www.skillhub.cn/enterprise-zone',
        'entry': '首页导航「企业专区」链接 /enterprise-zone（旧首页 DOM 锚点证据）；bundle 预研同址。',
        'actions': [goto('https://www.skillhub.cn/enterprise-zone'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'enterprise-detail-bv6b8qcb': {
        'module': 'enterprise-zone',
        'page_url': 'https://www.skillhub.cn/enterprise/org-bv6b8qcb',
        'entry': '旧首页企业轮播卡片锚点 /enterprise/org-bv6b8qcb（旧首页 DOM）。',
        'actions': [goto('https://www.skillhub.cn/enterprise/org-bv6b8qcb'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    # ---- 3.15 SkillPay ----
    'skillpay-landing': {
        'module': 'skillpay',
        'page_url': 'https://www.skillhub.cn/skillpay',
        'entry': '首页导航「SkillPay」链接 /skillpay；sitemap 条目「Skill Pay（A2A）页面」。',
        'actions': [goto('https://www.skillhub.cn/skillpay'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'skillpay-pay-skill-list': {
        'module': 'skillpay',
        'page_url': 'https://www.skillhub.cn/skills?category=pay-skill&sortBy=score',
        'entry': 'SkillPay 页内「查看更多」锚点（bundle 预研字符串）指向 /skills?category=pay-skill&sortBy=score。',
        'actions': [goto('https://www.skillhub.cn/skills?category=pay-skill&sortBy=score'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    # ---- 3.16 SOUL 广场 ----
    'soul-square': {
        'module': 'soul-square',
        'page_url': 'https://www.skillhub.cn/soul',
        'entry': 'sitemap 条目「Soul 人格广场」/soul（旧 REA p0/sitemap.xml 与本轮实时 sitemap）。',
        'actions': [goto('https://www.skillhub.cn/soul'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    # ---- 3.17 大赛 ----
    'contest-home': {
        'module': 'contest',
        'page_url': 'https://www.skillhub.cn/contest',
        'entry': 'sitemap 条目「大赛活动首页」/contest；bundle 预研 /api/v1/contest/* 路径。',
        'actions': [goto('https://www.skillhub.cn/contest'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'contest-winners': {
        'module': 'contest',
        'page_url': 'https://www.skillhub.cn/contest/winners',
        'entry': 'sitemap 条目「大赛获奖者展示」/contest/winners。',
        'actions': [goto('https://www.skillhub.cn/contest/winners'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'contest-skills': {
        'module': 'contest',
        'page_url': 'https://www.skillhub.cn/contest/skills',
        'entry': 'sitemap 条目「大赛技能列表」/contest/skills。',
        'actions': [goto('https://www.skillhub.cn/contest/skills'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    # ---- 其他 sitemap 公开路由（IA 补整） ----
    'areas-featured': {
        'module': 'campaign-areas',
        'page_url': 'https://www.skillhub.cn/areas/featured',
        'entry': 'sitemap 条目 /areas/featured。',
        'actions': [goto('https://www.skillhub.cn/areas/featured'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'hermes-page': {
        'module': 'hermes',
        'page_url': 'https://www.skillhub.cn/hermes',
        'entry': 'sitemap 条目「Hermes 抽卡页面」/hermes（邻接模块，仅 IA 观察）。',
        'actions': [goto('https://www.skillhub.cn/hermes'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'static-pages-about-updates-docs': {
        'module': 'static-docs',
        'page_url': 'https://www.skillhub.cn/about',
        'entry': 'sitemap 条目 /about、/updates、/docs/verify-signature。',
        'actions': [
            goto('https://www.skillhub.cn/about'), wait(1200),
            goto('https://www.skillhub.cn/updates'), wait(1200),
            goto('https://www.skillhub.cn/docs/verify-signature'), wait(1200),
        ],
        'width': 1440, 'height': 900,
    },
    'team-skills-gate': {
        'module': 'nav-routing',
        'page_url': 'https://www.skillhub.cn/team-skills',
        'entry': 'bundle 预研导航项「团队技能」/team-skills；本轮观察游客可达性边界。',
        'actions': [goto('https://www.skillhub.cn/team-skills'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    # ---- 保留模块缺口 ----
    'skills-list-default': {
        'module': 'skills-list',
        'page_url': 'https://www.skillhub.cn/skills',
        'entry': '首页导航「全部技能」/skills?sortBy=score；旧 craft skills-trending 仅覆盖 trending 切换。',
        'actions': [goto('https://www.skillhub.cn/skills'), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'detail-overview-segments': {
        'module': 'skill-detail',
        'page_url': DETAIL,
        'entry': '旧 craft detail-* 场景同详情路由；本轮补观察默认概览段（推荐/签名/token-usage 等公开段）。',
        'actions': [goto(DETAIL), wait(2000)],
        'width': 1440, 'height': 900,
    },
    'plugins-mobile-390': {
        'module': 'plugins',
        'page_url': 'https://www.skillhub.cn/plugins',
        'entry': '旧 craft plugins-list 为 1440；本轮补 390 响应式。',
        'actions': [goto('https://www.skillhub.cn/plugins'), wait(2000)],
        'width': 390, 'height': 844,
    },
    'mcp-mobile-390': {
        'module': 'mcp',
        'page_url': 'https://www.skillhub.cn/mcp',
        'entry': '旧 craft mcp-list 为 1440；本轮补 390 响应式。',
        'actions': [goto('https://www.skillhub.cn/mcp'), wait(2000)],
        'width': 390, 'height': 844,
    },
}

# Interaction scenarios are filled after reading the first-pass accessibility tree.
INTERACTION = {}


def main():
    selected = set(sys.argv[1:]) if len(sys.argv) > 1 else set(SCENARIOS)
    summary = []
    for name, meta in SCENARIOS.items():
        if name not in selected:
            continue
        scenario = {
            'headless': True,
            'launch': True,
            'actions': meta['actions'],
            'capture_network': True,
            'capture': {
                'at_end': ['dom', 'accessibility', 'screenshot'],
                'events': ['console', 'page_errors'],
            },
            'environment': {
                'width': meta['width'], 'height': meta['height'],
                'locale': 'zh-CN', 'timezone': 'Asia/Shanghai',
            },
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
        (OUT / 'round-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')

    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
