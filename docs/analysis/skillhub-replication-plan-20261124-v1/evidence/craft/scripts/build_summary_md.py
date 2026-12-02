#!/usr/bin/env python3
"""Generate run-summary.md from scenario-index.json."""
import json
import pathlib
from urllib.parse import urlparse

ROOT = pathlib.Path('/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft')
idx = json.loads((ROOT / 'scenario-index.json').read_text(encoding='utf-8'))

lines = []
A = lines.append

A('# craft-anything 0.6.1 本轮游客态公开扩展运行汇总')
A('')
A(f"- 目标：`{idx['target']}`")
A(f"- 工具：`{idx['tool']}` `{idx['tool_version']}`；CLI：`{idx['cli']}`")
A(f"- 生成时间：{idx['generated_at']}")
A('- 运行方式：全新私密浏览器配置，游客未登录；仅公开页面与只读脚本交互；无登录、写操作、发布、支付、收藏、评论提交或鉴权绕过。')
A('- 成功判定：结果未 aborted、步骤数等于声明步骤数、每步 `status=ok`；失败/503/半壳记录全部保留，不计入成功。')
A('- 响应口径：craft 默认只保留网络轮廓（方法/状态/路径），请求/响应正文与认证头被丢弃；字段级结论以 REA `p1/`、`p1_rerun` 证据为准。')
A('')

c = idx['counts']
A('## 计数')
A('')
A(f"- 本轮 canonical 场景：{c['canonical_scenarios']}（含 1 个无入口的 LoopForge 反向发现记录）")
A(f"- walkthrough 运行文件：{c['walkthrough_run_files']}")
A(f"- 运行成功：{c['run_success']}；步骤失败：{c['run_failed']}；边缘 503：{c['run_server_error']}；半壳/未渲染：{c['run_partial_shell']}；登录拦截：{c['run_login_blocked']}；路由 404：{c['run_not_found']}")
A(f"- 场景级：成功 {c['series_success']}，登录拦截 {c['series_login_blocked']}，入口/路由未确认或 404 {c['series_not_found']}，持续服务错误 {c['series_server_error']}")
A('')

A('## 同一 MCP 会话证据（open → capture → states → close）')
A('')
ms = idx['mcp_session']
A(f"- 会话说明：{ms['note']}")
for k, label in [('open', 'web_site_open'), ('capture', 'web_site_capture'), ('states', 'web_page_states_capture'), ('close', 'web_site_close')]:
    t = ms['tools'][k]
    A(f"- `{label}`：isError={t.get('is_error')}；{t.get('summary') or 'closed'}；证据 `{t.get('response_file')}`")
A(f"- 截图/DOM/蓝图目录：`{ms['session_files']['capture_folder']}`；状态截图目录：`{ms['session_files']['states_folder']}`；stderr：`{ms['session_files']['stderr_log']}`")
A('')

A('## 复用的旧证据（不计入本轮成功）')
A('')
old = idx['reused_old_evidence']
A(f"- 旧 craft walkthrough：{old['craft_walkthroughs']['count']} 索引 `{old['craft_walkthroughs']['summary_index']}`")
A(f"- 旧首页 MCP：open `{old['craft_home_mcp']['open']}`；capture `{old['craft_home_mcp']['capture']}`；states `{old['craft_home_mcp']['states']}`")
A(f"- 响应正文归属：{old['rea_reference']}")
A('')

A('## 逐场景记录')
A('')

def short_url(u):
    if not u:
        return '—'
    p = urlparse(u)
    return p.path + ('?' + p.query if p.query else '')

for s in idx['scenarios']:
    A(f"### {s['scenario_id']} — `{s['status']}`")
    A('')
    A(f"- 模块：{s['module']}")
    A(f"- 页面 URL：{s['page_url'] or '无（未打开猜测 URL）'}")
    A(f"- 公开入口证据：{s['public_entry_evidence']}")
    A(f"- 工具版本：{s['tool_version']}")
    A(f"- 运行方式：{s['run_mode']}")
    A(f"- 输入动作：{', '.join(s['input_actions']) if s['input_actions'] else '无浏览器动作（反向发现）'}")
    A(f"- 结论：{s['conclusion']}")
    A(f"- 观察到的请求轮廓：")
    if s['observed_requests']:
        seen = set()
        for x in s['observed_requests']:
            row = (x['method'], x.get('status'), x['url'])
            if row in seen:
                continue
            seen.add(row)
            A(f"  - `{x['method']}` {x.get('status')} `{short_url(x['url'])}`")
    else:
        A('  - 无公开 API 请求轮廓（或未打开页面）')
    A(f"- 响应字段口径：{s['observed_response_fields']}")
    if s['raw_evidence_paths']:
        A(f"- 原始证据：{', '.join('`'+p+'`' for p in s['raw_evidence_paths'])}")
    else:
        A('- 原始证据：见场景记录与反向发现线索文件')
    if s.get('anomalies'):
        A(f"- 异常：{'; '.join(s['anomalies'])}")
    else:
        A('- 异常：无')
    A(f"- 限制：{s['limitations']}")
    A(f"- 待确认：{s['pending']}")
    A(f"- 登录边界：{s['login_boundary']}")
    for r in s.get('runs', []):
        A(f"  - 运行 `{r['run_id']}`：status={r['status']}，请求数={r.get('request_count')}，证据目录 `{r.get('artifacts_dir')}`，步骤={[(st['action'], st['status']) for st in r.get('steps', [])]}")
    A('')

A('## 登录边界清单（游客态已观察）')
A('')
A('1. `/team-skills`：整页拦截「需要登录才能访问」；未加载团队技能数据。拟登录后验证：团队技能列表、成员与权限、创建团队入口。')
A('2. 大赛「我的参赛 Skills」：按钮「登录后查看我的参赛作品」；个人参赛记录需登录。')
A('3. 大赛「发布参赛 Skill」：发布/报名流程入口，本轮未点击；拟登录并确认规则后再验证投稿动作。')
A('4. 旧证据已记录：详情「发表评论」「收藏」触发微信扫码登录；`/dashboard/publish` 游客拦截；`/api/v1/auth/me` 游客 401。')
A('5. 本轮未索要任何凭据，未执行登录回调或写操作。')
A('')

A('## 异常与不可验证项')
A('')
A('- 边缘瞬时 503：`/contest/skills`、`/areas/featured`、`/areas/gaokao`、首页首次批次、移动 MCP/插件首轮均出现 upstream connect error 或资源 503；重试后多数渲染成功，保留首轮失败记录。')
A('- CDP 快照过期：3 个点击步骤报 `DOM.pushNodesByBackendIdsToFrontend: Document needs to be requested first`（soul 人设详情、推荐换一换、最近上新排序）；延长等待后重试成功，首轮失败保留。')
A('- `/about`、`/updates`：sitemap 有条目，但在线 SPA 落地 page not found 组件；内容无法验证。')
A('- LoopForge：公开导航/页脚/sitemap 与既有 bundle 预研均无入口，未猜测路由，标未确认。')
A('- 响应正文：craft 轮廓无正文，价格、调用量、人设正文等字段级结论需 REA 证据或后续登录态复核。')

(ROOT / 'run-summary.md').write_text('\n'.join(lines), encoding='utf-8')
print('wrote run-summary.md', len(lines), 'lines')
