#!/usr/bin/env python3
"""Extract raw evidence artifacts and build scenario-index.json for round 2.

Success rule (per spec): no aborted, step count == action count, every step
status == "ok". Failed/503/partial runs are preserved and never counted as
success. Network outline keeps method/status/URL only; bodies and auth headers
are not retained (craft drops them by design).
"""
import base64
import json
import pathlib
import re
import html
import time
from urllib.parse import urlparse

ROOT = pathlib.Path('/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft')
SCEN = ROOT / 'scenarios'
EVID = ROOT / 'evidence'
EVID.mkdir(parents=True, exist_ok=True)

TOOL_VERSION = '0.6.1'
CLI = '/home/user/Doubao/chats/38455844138396418/craft-verification/craft-anything-0.6.1-linux-x86_64/bin/craft-anything-cli'

# Canonical series: id -> metadata. Runs are mapped explicitly so retries and
# failed attempts stay linked to one scenario.
SERIES = {
    'home-nav-footer-1440': {
        'module': 'nav-routing', 'page_url': 'https://www.skillhub.cn/',
        'entry': '公开首页链接；桌面 1440 宽度导航/页脚/路由清单。',
        'runs': ['home-nav-footer-1440', 'home-nav-footer-1440.503-attempt1'],
        'conclusion_hint': '首页桌面导航、轮播卡片与页脚公开链接清单。',
        'pending': '首页企业轮播分页（第 2/3 页企业）未逐页点开；导航「开源」弹层内容仅在 MCP states 中留影。',
    },
    'home-nav-mobile-390': {
        'module': 'nav-routing', 'page_url': 'https://www.skillhub.cn/',
        'entry': '公开首页链接；390px 移动宽度导航与响应式。',
        'runs': ['home-nav-mobile-390'],
        'conclusion_hint': '移动宽度出现「打开导航菜单」抽屉按钮；首页区块重排。',
        'pending': '移动端抽屉展开后的菜单项未逐项点开取证。',
    },
    'home-more-dropdown': {
        'module': 'nav-routing', 'page_url': 'https://www.skillhub.cn/',
        'entry': '首页导航 button「更多」（首轮 a11y 定位）。',
        'runs': ['home-more-dropdown'],
        'conclusion_hint': '「更多」下拉含 menuitem：专家包 /skillspackage、SOUL 广场 /soul、大赛 /contest。',
        'pending': '无。',
    },
    'sitemap-public-routes': {
        'module': 'nav-routing', 'page_url': 'https://skillhub.cn/sitemap.xml',
        'entry': 'robots.txt 声明的公开 Sitemap；旧 REA p0/sitemap.xml 为旧证据。',
        'runs': ['sitemap-public-routes'],
        'conclusion_hint': 'sitemap 列出 /、/skills、/skillpay、/skillspackage、/soul、/mcp、/contest、/contest/skills、/contest/winners、/enterprise-zone、/tutorials、/updates、/about、/docs/verify-signature、/areas/*、/hermes。',
        'pending': 'sitemap 为声明入口；个别条目（/about、/updates）在线 SPA 内落地为 404 组件，需以后端路由配置为准。',
    },
    'enterprise-zone-list': {
        'module': 'enterprise-zone', 'page_url': 'https://www.skillhub.cn/enterprise-zone',
        'entry': '首页导航「企业专区」/enterprise-zone。',
        'runs': ['enterprise-zone-list'],
        'conclusion_hint': '专区公开列表：精选企业 / 最新入驻 / 热门技能 HOT 标签，「如何入驻」说明；列表与企业卡片为公开可见。',
        'pending': '企业分页、行业标签筛选的交互未逐项触发；入驻表单属登录/业务流程，本轮未进入。',
    },
    'enterprise-detail': {
        'module': 'enterprise-zone', 'page_url': 'https://www.skillhub.cn/enterprise/org-rwhv0nty',
        'entry': '首页企业轮播卡片锚点（旧首页 DOM 与本轮 MCP capture 链接）。',
        'runs': ['enterprise-detail-bv6b8qcb', 'enterprise-detail-rwhv0nty'],
        'conclusion_hint': '企业详情公开：企业简介、publisher-profiles、企业技能列表；org-bv6b8qcb 首轮落地「该企业不存在」，org-rwhv0nty（中国银河证券）正常渲染。',
        'pending': '企业联系方式/入驻申请等可能含登录门槛的动作未点击；企业详情完整响应字段以 REA 证据为准。',
    },
    'skillpay-landing': {
        'module': 'skillpay', 'page_url': 'https://www.skillhub.cn/skillpay',
        'entry': '首页导航「SkillPay」/skillpay；sitemap 条目。',
        'runs': ['skillpay-landing'],
        'conclusion_hint': 'SkillPay 公开营销页：Pay Skill 按次付费调用、对话内闭环收费、普通 Skill 对比说明；本轮未观察到独立 SkillPay 列表 API。',
        'pending': '付费下单、支付核验、升级为 Pay Skill 的流程属业务写入/支付，本轮未进入；登录后卖家视角未验证。',
    },
    'skillpay-pay-skill-list': {
        'module': 'skillpay', 'page_url': 'https://www.skillhub.cn/skills?category=pay-skill&sortBy=score',
        'entry': 'SkillPay 页内「查看更多」锚点（bundle 预研字符串）。',
        'runs': ['skillpay-pay-skill-list'],
        'conclusion_hint': '技能列表带 category=pay-skill 参数；页面复用全部技能列表框架与筛选/排序控件。',
        'pending': '付费技能的价格、调用量、购买按钮在本轮列表轮廓中未取得正文字段（craft 无响应正文）。',
    },
    'soul-square': {
        'module': 'soul-square', 'page_url': 'https://www.skillhub.cn/soul',
        'entry': 'sitemap「Soul 人格广场」/soul；首页「更多」下拉「SOUL 广场」。',
        'runs': ['soul-square'],
        'conclusion_hint': 'SOUL 广场公开 persona 卡片墙（16 张人设卡片）、「测试我的 SOUL」「搭配专家包安装」入口；本轮未观察到独立 persona 列表 API，数据疑为前端静态/内嵌。',
        'pending': '「测试我的 SOUL」问答流程、专家包搭配结果未展开；persona 数据来源接口未确认。',
    },
    'soul-persona-detail': {
        'module': 'soul-square', 'page_url': 'https://www.skillhub.cn/soul/YYDS',
        'entry': '广场卡片 button「YYDS・神人 人设详情」。',
        'runs': ['soul-persona-detail', 'soul-persona-detail-re1'],
        'conclusion_hint': '人设详情落地 /soul/YYDS：人格风格、人设解读、安装方式（对话安装 / Zip 包安装）、可复制提示词；游客可读。',
        'pending': '「通过对话安装」跳转客户端/登录链路未触发；其余 15 张人设卡片未逐一打开。',
    },
    'contest-home': {
        'module': 'contest', 'page_url': 'https://www.skillhub.cn/contest',
        'entry': 'sitemap「大赛活动首页」/contest；首页「更多」下拉「大赛」。',
        'runs': ['contest-home', 'contest-home-retry', 'contest-home-re2'],
        'conclusion_hint': '大赛首页公开：第 3 期「宝藏母校 Skill 大赛」信息、参赛须知 Q&A、参赛流程、参赛作品与获奖入口；信息接口 /api/v1/contest/info、/contest/school/heat、/contest/skills?sort=trasce。',
        'pending': '「我的参赛 Skills」需登录（按钮「登录后查看我的参赛作品」）；「发布参赛 Skill」属发布/报名流程，本轮未点击。',
    },
    'contest-skills': {
        'module': 'contest', 'page_url': 'https://www.skillhub.cn/contest/skills',
        'entry': 'sitemap「大赛技能列表」/contest/skills。',
        'runs': ['contest-skills', 'contest-skills-retry'],
        'conclusion_hint': '参赛作品列表公开：综合/下载/收藏/最新排序与综合分（TRACE）说明；首轮 503 为边缘瞬时错误，重试渲染成功。',
        'pending': '排序切换的请求参数仅观察到列表轮廓；参赛作品详情跳转技能详情页，未在大赛分支内展开。',
    },
    'contest-winners': {
        'module': 'contest', 'page_url': 'https://www.skillhub.cn/contest/winners',
        'entry': 'sitemap「大赛获奖者展示」/contest/winners。',
        'runs': ['contest-winners'],
        'conclusion_hint': '荣誉榜公开：第 3 期获奖作品卡片、作者、下载/收藏数，链接到对应技能详情。',
        'pending': '往期赛季榜单切换未展开。',
    },
    'areas-featured': {
        'module': 'campaign-areas', 'page_url': 'https://www.skillhub.cn/areas/featured',
        'entry': 'sitemap /areas/featured。',
        'runs': ['areas-featured', 'areas-featured-retry'],
        'conclusion_hint': '精选榜单专区公开；成员技能经 POST /api/v1/skills/batch 公开批量读取（与专家包成员读取同一模式）。',
        'pending': '榜单条目完整字段以 REA 证据为准；专区换期规则未验证。',
    },
    'areas-618': {
        'module': 'campaign-areas', 'page_url': 'https://www.skillhub.cn/areas/618',
        'entry': 'sitemap /areas/618。',
        'runs': ['areas-618'],
        'conclusion_hint': '618 购物节专区公开榜单；成员技能经 skills/batch 批量读取。',
        'pending': '活动期结束后页面是否下线未验证。',
    },
    'areas-gaokao': {
        'module': 'campaign-areas', 'page_url': 'https://www.skillhub.cn/areas/gaokao',
        'entry': 'sitemap /areas/gaokao。',
        'runs': ['areas-gaokao', 'areas-gaokao-re1'],
        'conclusion_hint': '高考查分填报专区公开榜单；首轮 503 为边缘瞬时错误，重试渲染成功。',
        'pending': '活动期结束后页面是否下线未验证。',
    },
    'areas-miniprogram': {
        'module': 'campaign-areas', 'page_url': 'https://www.skillhub.cn/areas/miniprogram',
        'entry': 'sitemap /areas/miniprogram。',
        'runs': ['areas-miniprogram'],
        'conclusion_hint': '微信小程序 AI 开发专区公开榜单；成员技能经 skills/batch 批量读取。',
        'pending': '专区内两个示例技能的详情跳转未展开。',
    },
    'hermes-page': {
        'module': 'hermes', 'page_url': 'https://www.skillhub.cn/hermes',
        'entry': 'sitemap「Hermes 抽卡页面」/hermes（邻接模块，仅 IA 观察）。',
        'runs': ['hermes-page'],
        'conclusion_hint': '标题「AI 搭子 - SkillHub」；观察到 /api/v1/activity/20260415/combinations?page=1&pageSize=1 请求轮廓。',
        'pending': '抽卡/组合交互属业务行为，本轮未触发；页面正文在本轮轮廓内较薄，待后续复核。',
    },
    'about-page': {
        'module': 'static-docs', 'page_url': 'https://www.skillhub.cn/about',
        'entry': 'sitemap /about。',
        'runs': ['about-page'],
        'conclusion_hint': 'SPA 落地「? page not found 你访问的页面已不存在或已下线～ 返回首页」；sitemap 条目与在线路由内容不一致。',
        'pending': '若后端存在静态关于页，需登录态/后端路由配置进一步确认；本轮游客态观察为 404 组件。',
    },
    'updates-page': {
        'module': 'static-docs', 'page_url': 'https://www.skillhub.cn/updates',
        'entry': 'sitemap /updates。',
        'runs': ['updates-page'],
        'conclusion_hint': '同 /about，落地 page not found 组件；sitemap 条目与在线路由内容不一致。',
        'pending': '同上，更新日志正文未在游客在线页面取得。',
    },
    'docs-verify-signature': {
        'module': 'static-docs', 'page_url': 'https://www.skillhub.cn/docs/verify-signature',
        'entry': 'sitemap /docs/verify-signature。',
        'runs': ['docs-verify-signature'],
        'conclusion_hint': '验签文档公开：概述、发给 Agent 验签内容、终端命令、开发者集成、如何验证；观察到 /api/v1/open/skills/getnote/versions/1.5.7/signature 轮廓。',
        'pending': '文档命令的实际执行未在本轮开展。',
    },
    'static-pages-combined': {
        'module': 'static-docs', 'page_url': 'https://www.skillhub.cn/about',
        'entry': '首轮组合脚本依次 goto /about、/updates、/docs/verify-signature（已被拆分场景取代，保留原始记录）。',
        'runs': ['static-pages-about-updates-docs'],
        'conclusion_hint': '组合脚本末态仅保留 docs 页 DOM；/about、/updates 内容由拆分场景单独取证。',
        'pending': '该记录为过渡产物，结论以 about-page / updates-page / docs-verify-signature 为准。',
    },
    'team-skills-gate': {
        'module': 'nav-routing', 'page_url': 'https://www.skillhub.cn/team-skills',
        'entry': 'bundle 预研导航项「团队技能」/team-skills。',
        'runs': ['team-skills-gate'],
        'conclusion_hint': '游客被登录拦截：「需要登录才能访问 该页面需要登录后才能查看，请先登录您的账号 登录/注册」；页面未加载团队技能数据。',
        'pending': '用户手动登录后拟验证：团队技能列表、成员/权限、创建团队入口；本轮不索要凭据、不触发回调。',
    },
    'skills-list-default': {
        'module': 'skills-list', 'page_url': 'https://www.skillhub.cn/skills',
        'entry': '首页导航「全部技能」/skills。',
        'runs': ['skills-list-default'],
        'conclusion_hint': '列表公开：来源/分类/API Key 筛选、全部/近期飙升/收藏量/最近上新排序、列表/卡片视图；默认请求 /api/skills?page=1&pageSize=24&sortBy=score&order=desc。',
        'pending': '分页/无限滚动的下一页请求未触发；筛选下拉逐项选择未展开。',
    },
    'skills-filter-category': {
        'module': 'skills-list', 'page_url': 'https://www.skillhub.cn/skills',
        'entry': '列表筛选 button「所有场景分类」。',
        'runs': ['skills-filter-category'],
        'conclusion_hint': '分类下拉展开，可见含 Pay Skill 在内的分类选项；未选择具体分类提交。',
        'pending': '选择具体分类后的列表请求参数待后续复核。',
    },
    'skills-sort-newest': {
        'module': 'skills-list', 'page_url': 'https://www.skillhub.cn/skills',
        'entry': '列表排序 button「最近上新」。',
        'runs': ['skills-sort-newest', 'skills-sort-newest-re1'],
        'conclusion_hint': '「最近上新」映射 /api/skills?page=1&pageSize=24&sortBy=updated_at&order=desc。',
        'pending': '其余排序（收藏量/近期飙升）参数沿用旧 craft 与 REA 结论，本轮未重复逐项点击。',
    },
    'detail-overview-segments': {
        'module': 'skill-detail', 'page_url': 'https://www.skillhub.cn/skills/zcwl/multi-search-engine',
        'entry': '旧 craft detail-* 同详情路由。',
        'runs': ['detail-overview-segments'],
        'conclusion_hint': '默认概览段公开：标题/作者/认证/描述/标签/版本 v3.0.4、安装 prompt、侧栏推荐；评测入口与下载入口可见。',
        'pending': '完整响应字段以 REA p1/ p1_rerun 证据为准；craft 仅留网络轮廓。',
    },
    'detail-comments-newest': {
        'module': 'skill-detail-comments', 'page_url': 'https://www.skillhub.cn/skills/zcwl/multi-search-engine',
        'entry': '详情「评论」Tab 内「最新」排序按钮。',
        'runs': ['detail-comments-newest'],
        'conclusion_hint': '评论热门/最新切换公开；观察到 comments?sort=hot 与 comments?sort=new&limit=20 轮廓；详情段同时观察到 evaluation、contest/info、contest/skills/{slug}/joined、files、signature、token-usage、recommendations、file SKILL.md 等公开请求。',
        'pending': '评论正文字段以 REA comments_hot/new 证据为准；发表评论为登录/写操作，本轮未提交。',
    },
    'detail-recommendations-refresh': {
        'module': 'skill-detail', 'page_url': 'https://www.skillhub.cn/skills/zcwl/multi-search-engine',
        'entry': '详情侧栏「换一换」按钮。',
        'runs': ['detail-recommendations-refresh', 'detail-recommendations-refresh-re1'],
        'conclusion_hint': '推荐接口 /api/v1/skills/{slug}/recommendations?pageSize=3&namespace=zcwl 公开；「换一换」点击成功，但本轮轮廓内未捕获到第二次推荐请求（可能前端本地轮换或轮廓遗漏）。',
        'pending': '推荐刷新是否重新请求后端待复核。',
    },
    'plugins-mobile-390': {
        'module': 'plugins', 'page_url': 'https://www.skillhub.cn/plugins',
        'entry': '旧 craft plugins-list 为 1440；本轮补 390 响应式。',
        'runs': ['plugins-mobile-390', 'plugins-mobile-390-re1'],
        'conclusion_hint': '移动宽度 Plugin 广场渲染：插件列表与分类；首轮 503 致列表空渲染，重试后共 2.5 万 Plugins 轮廓。',
        'pending': '插件卡片在移动宽度下的详情跳转未展开。',
    },
    'mcp-mobile-390': {
        'module': 'mcp', 'page_url': 'https://www.skillhub.cn/mcp',
        'entry': '旧 craft mcp-list 为 1440；本轮补 390 响应式。',
        'runs': ['mcp-mobile-390', 'mcp-mobile-390-re1'],
        'conclusion_hint': '移动宽度 MCP 广场渲染：共 27 个 MCP、分类 chips；首轮 503 仅留壳，重试渲染成功。',
        'pending': 'MCP 详情移动布局未展开。',
    },
}

# Negative-discovery pseudo scenario: no guessed URL opened.
LOOPFORGE = {
    'scenario_id': 'loopforge-discovery',
    'module': 'loopforge',
    'page_url': None,
    'public_entry_evidence': 'sitemap 19 条无 LoopForge/Forge 条目；本轮首页导航、「更多」下拉、页脚链接清单均无 LoopForge 入口；既有 REA bundle 预研材料对 loop/forge 零命中。',
    'tool_version': TOOL_VERSION,
    'started_at': None,
    'run_mode': 'negative-discovery (no browser run; entry search over public sitemap/nav/footer and existing pre-research materials)',
    'input_actions': ['enumerate sitemap.xml loc entries', 'enumerate homepage nav/footer anchors from walkthrough + MCP capture', 'grep existing bundle pre-research extract for loop/forge'],
    'status': 'not_found',
    'raw_evidence_paths': ['evidence/sitemap/sitemap.xml', 'mcp/home-site-capture/capture.json', 'scenarios/home-nav-footer-1440.result.json', 'scenarios/home-more-dropdown.result.json'],
    'observed_requests': [],
    'observed_response_fields': '不适用/未验证（未打开任何猜测 URL）',
    'conclusion': '本轮公开材料中未确认 LoopForge 的页面入口或公开接口；不猜测路由。',
    'anomalies': [],
    'limitations': '仅覆盖本轮可访问的公开首页、导航、页脚、sitemap 与既有预研摘录；隐藏路由或登录后入口不在范围。',
    'pending': '若用户提供官方链接或登录后在导航中发现入口，再验证其列表/详情/交互。',
    'login_boundary': '无入口可判定；未确认是否存在登录后入口。',
}


SENSITIVE_QUERY_KEYS = {'uin', 'sessionid', 'aid', 'token', 'authorization', 'secret', 'code', 'state'}


def sanitize_url(url: str) -> str:
    parts = urlparse(url)
    if not parts.query:
        return url
    kept = []
    for kv in parts.query.split('&'):
        k = kv.split('=', 1)[0].lower()
        if k in SENSITIVE_QUERY_KEYS:
            kept.append(kv.split('=', 1)[0] + '=<redacted>')
        else:
            kept.append(kv)
    return parts._replace(query='&'.join(kept)).geturl()


def body_text(dom: str) -> str:
    d = re.sub(r'<script[\s\S]*?</script>', ' ', dom)
    d = re.sub(r'<style[\s\S]*?</style>', ' ', d)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', d))).strip()


def classify(run, dom_text):
    result = run['result']
    steps = result['steps']
    step_ok = not result.get('aborted') and len(steps) == result['action_count'] and all(s['status'] == 'ok' for s in steps)
    if not step_ok:
        return 'failed'
    if 'upstream connect error' in dom_text or 'reset reason' in dom_text:
        return 'server_error'
    if '需要登录才能访问' in dom_text:
        return 'login_blocked'
    if 'page not found' in dom_text or '该企业不存在' in dom_text:
        return 'not_found'
    if '加载失败' in dom_text or '大赛信息加载中' in dom_text or '共 0 个 Plugins' in dom_text:
        return 'partial_shell'
    if len(dom_text) < 1200 and result['network']['request_count'] <= 10:
        return 'partial_shell'
    return 'success'


STARTED_AT_MAP = {}


def extract_run(run_id, series_id, result, mtime=None):
    r = result['result']
    fa = r['final_artifacts']
    dom_text = fa.get('dom', {}).get('text', '')
    status = classify(result, body_text(dom_text))
    # request outline: public document + product API, method/status/path+public query only.
    # CDN/asset and telemetry/beacon hosts are reduced to host-level counts; their query
    # strings (session id / aid / uin) are not retained.
    PRODUCT_HOSTS = ('api.skillhub.cn', 'www.skillhub.cn', 'skillhub.cn')
    reqs = []
    other_hosts = {}
    for x in r['network']['requests']:
        url = x.get('url', '')
        if not url:
            continue
        host = urlparse(url).netloc
        if any(host == h or host.endswith('.' + h) for h in PRODUCT_HOSTS):
            reqs.append({'method': x.get('method'), 'status': x.get('status'), 'url': sanitize_url(url)})
        else:
            other_hosts[host] = other_hosts.get(host, 0) + 1
    def sanitize_event_text(text):
        if not text:
            return text
        return re.sub(r'(https?://[^\s\'"]+)', lambda m: urlparse(m.group(1)).netloc, text)
    events = [
        {'kind': e.get('kind'), 'level': e.get('level'), 'step_index': e.get('step_index'), 'text': sanitize_event_text(e.get('text'))}
        for e in r['events'].get('items', [])
    ]
    out_dir = EVID / series_id / run_id
    out_dir.mkdir(parents=True, exist_ok=True)
    if dom_text:
        (out_dir / 'dom.html').write_text(dom_text, encoding='utf-8')
    acc = fa.get('accessibility', {}).get('nodes', [])
    if acc:
        (out_dir / 'accessibility.json').write_text(json.dumps(acc, ensure_ascii=False, indent=2), encoding='utf-8')
    shot = fa.get('screenshot', {})
    if shot.get('base64'):
        (out_dir / 'screenshot.png').write_bytes(base64.b64decode(shot['base64']))
    (out_dir / 'outline.json').write_text(json.dumps({'requests': reqs, 'other_hosts': other_hosts, 'events': events}, ensure_ascii=False, indent=2), encoding='utf-8')
    return {
        'run_id': run_id,
        'status': status,
        'evidence_id': result.get('id'),
        'summary': result.get('summary'),
        'steps': [{'index': s['index'], 'action': s['action'], 'status': s['status'], 'url': s.get('url'), 'error': s.get('error')} for s in r['steps']],
        'request_count': r['network']['request_count'],
        'observed_requests': reqs,
        'other_hosts': other_hosts,
        'events': events,
        'started_at': STARTED_AT_MAP.get(run_id) or (time.strftime('%Y-%m-%dT%H:%M:%S%z', time.localtime(mtime)) if mtime else None),
        'dom_text_head': body_text(dom_text)[:300],
        'final_url': r['steps'][-1].get('url') if r['steps'] else None,
        'artifacts_dir': str(out_dir.relative_to(ROOT)),
        'browser': r.get('browser', {}),
        'environment': r.get('environment', {}).get('requested', {}),
    }


def load_ledger():
    started = {}
    for fname in ('round-summary.json', 'round2-summary.json', 'retries-summary.json'):
        p = SCEN / fname
        if p.exists():
            for row in json.loads(p.read_text(encoding='utf-8')):
                started[row['name']] = row.get('started_at')
    return started


def main():
    global STARTED_AT_MAP
    STARTED_AT_MAP = load_ledger()
    index = {
        'tool': 'craft-anything',
        'tool_version': TOOL_VERSION,
        'cli': CLI,
        'round': 'site-reverse-expansion round 2 (guest public)',
        'target': 'https://www.skillhub.cn/',
        'generated_at': __import__('time').strftime('%Y-%m-%dT%H:%M:%S%z'),
        'evidence_rules': [
            'Fresh private browser profile; guest signed-out; no login, write, publish, payment, favorite, comment or bypass performed.',
            'Network outline keeps method/status/URL only; request/response bodies and auth headers are dropped by craft; full response fields remain REA-owned.',
            'Success requires every scripted step status=ok, no aborted, step count matches; failed/503/partial runs are preserved and excluded from success count.',
            'Old craft 18/18 walkthroughs and old homepage MCP capture/states are reused only as old evidence, listed in reused_old_evidence.',
        ],
        'scenarios': [],
    }

    for series_id, meta in SERIES.items():
        runs = []
        for run_id in meta['runs']:
            p = SCEN / f'{run_id}.result.json'
            if not p.exists():
                runs.append({'run_id': run_id, 'status': 'missing', 'observed_requests': [], 'steps': [], 'events': [], 'artifacts_dir': None})
                continue
            result = json.loads(p.read_text(encoding='utf-8'))
            runs.append(extract_run(run_id, series_id, result, p.stat().st_mtime))
        statuses = [x['status'] for x in runs]
        if any(x['status'] == 'success' for x in runs):
            series_status = 'success'
        elif 'login_blocked' in statuses:
            series_status = 'login_blocked'
        elif 'not_found' in statuses:
            series_status = 'not_found'
        elif all(s in ('server_error', 'partial_shell', 'missing') for s in statuses):
            series_status = 'server_error'
        else:
            series_status = 'failed'
        best = next((x for x in runs if x['status'] == 'success'), runs[0])
        index['scenarios'].append({
            'scenario_id': series_id,
            'module': meta['module'],
            'page_url': meta['page_url'],
            'public_entry_evidence': meta['entry'],
            'tool_version': TOOL_VERSION,
            'run_mode': 'web_walkthrough_record (--allow-run --deep; fresh private profile)',
            'input_actions': [s['action'] for s in best['steps']],
            'started_at': best.get('started_at'),
            'status': series_status,
            'raw_evidence_paths': [x['artifacts_dir'] for x in runs if x['artifacts_dir']],
            'observed_requests': best['observed_requests'],
            'observed_response_fields': 'craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准',
            'conclusion': meta['conclusion_hint'],
            'anomalies': [f"{x['run_id']}: {x['status']}" for x in runs if x['status'] not in ('success',)],
            'limitations': meta['pending'],
            'pending': meta['pending'],
            'login_boundary': '团队技能页整体登录拦截；大赛「我的参赛 Skills」需登录；发布/支付/评论/收藏未进入' if series_id in ('team-skills-gate', 'contest-home') else '游客可公开阅读；写操作与登录后视角本轮未验证',
            'runs': runs,
        })

    index['scenarios'].append(LOOPFORGE)

    # ---- persistent single-session MCP evidence ----
    mcp_dir = ROOT / 'mcp'
    mcp_session = {}
    for key, fname in [('open', 'mcp-home-open.json'), ('capture', 'mcp-home-capture.json'),
                        ('states', 'mcp-home-states.json'), ('close', 'mcp-home-close.json')]:
        p = mcp_dir / fname
        if not p.exists():
            mcp_session[key] = {'present': False}
            continue
        env = json.loads(p.read_text(encoding='utf-8'))
        sc = env.get('result', {}).get('structuredContent', {})
        mcp_session[key] = {
            'present': True,
            'is_error': env.get('result', {}).get('isError'),
            'evidence_id': sc.get('id'),
            'summary': sc.get('summary'),
            'result': sc.get('result'),
            'response_file': str(p.relative_to(ROOT)),
        }
    index['mcp_session'] = {
        'note': 'open -> capture -> states -> close executed in one MCP stdio session (CLI commands do not share a page).',
        'session_files': {
            'init': str((mcp_dir / 'session-init.json').relative_to(ROOT)),
            'stderr_log': str((mcp_dir / 'session.stderr.log').relative_to(ROOT)),
            'capture_folder': 'mcp/home-site-capture',
            'states_folder': 'mcp/home-page-states',
        },
        'tools': mcp_session,
    }

    # ---- reused old evidence (marked old, not counted in this round) ----
    index['reused_old_evidence'] = {
        'craft_walkthroughs': {
            'summary_index': '/home/user/Doubao/chats/38455844138396418/craft-verification/craft-verification-summary.json',
            'count': '18/18 old walkthroughs (home, skills-trending, detail files/preview/comments/versions/evaluation, guest comment/favorite login gates, publish gate, plugins, plugin detail, mcp list/detail, tutorials, expert packages list/detail/skills).',
            'note': 'Old evidence only; this round does not recount it as new success.',
        },
        'craft_home_mcp': {
            'open': '/home/user/Doubao/chats/38455844138396418/craft-verification/mcp-home-open-2.json',
            'capture': '/home/user/Doubao/chats/38455844138396418/craft-verification/mcp-home-capture-2.json',
            'states': '/home/user/Doubao/chats/38455844138396418/craft-verification/mcp-home-states-2.json',
            'note': 'Old homepage MCP capture/states; reused for cross-reference only.',
        },
        'rea_reference': 'REA p1/ p1_rerun hold full response bodies; craft outline must not be cited for response fields.',
    }

    # counts
    all_runs = [x for s in index['scenarios'] for x in s.get('runs', [])]
    index['counts'] = {
        'canonical_scenarios': len(index['scenarios']),
        'walkthrough_run_files': len(all_runs),
        'run_success': sum(x['status'] == 'success' for x in all_runs),
        'run_failed': sum(x['status'] == 'failed' for x in all_runs),
        'run_server_error': sum(x['status'] == 'server_error' for x in all_runs),
        'run_partial_shell': sum(x['status'] == 'partial_shell' for x in all_runs),
        'run_login_blocked': sum(x['status'] == 'login_blocked' for x in all_runs),
        'run_not_found': sum(x['status'] == 'not_found' for x in all_runs),
        'series_success': sum(s['status'] == 'success' for s in index['scenarios']),
        'series_login_blocked': sum(s['status'] == 'login_blocked' for s in index['scenarios']),
        'series_not_found': sum(s['status'] == 'not_found' for s in index['scenarios']),
        'series_server_error': sum(s['status'] == 'server_error' for s in index['scenarios']),
    }
    (ROOT / 'scenario-index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(index['counts'], ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
