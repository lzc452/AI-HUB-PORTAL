# SkillHub 整站扩展 · craft-anything 0.6.1 本轮证据目录

本轮是 `https://www.skillhub.cn/` 游客态公开分析的第二轮 craft 实证，与同级 `../rea/` 目录互斥：本目录只放 craft 工具产出，REA 证据不复制到此。

## 工具与运行边界

- CLI：`/home/user/Doubao/chats/38455844138396418/craft-verification/craft-anything-0.6.1-linux-x86_64/bin/craft-anything-cli`（`craft-anything-cli 0.6.1`，官方预编译发布包）。
- 浏览器：craft 启动的 Chromium 146.0.7680.31；每个 walkthrough 使用全新私密配置，未登录、未收藏、未评论、未发布、未支付、未绕过鉴权。
- 运行命令：`web-walkthrough-check` 静态检查 → `--allow-run --deep web-walkthrough-record`；持续 open/capture/states 在同一 MCP stdio 会话内完成。
- 证据口径：craft 默认只保留网络轮廓（方法/状态/路径与公开查询参数），请求/响应正文、Cookie、认证头被丢弃；telemetry/beacon 主机只保留主机名计数，不保留其查询串。完整响应字段以 REA `p1/`、`p1_rerun` 证据为准。
- 成功判定：结果未 `aborted`、步骤数等于声明步骤数、每步 `status=ok`；失败、503、半壳记录全部保留，不计入成功。

## 目录结构

- `scenario-index.json`：机器可读场景索引（固定字段：scenario_id/module/page_url/public_entry_evidence/tool_version/run_mode/input_actions/started_at/status/raw_evidence_paths/observed_requests/observed_response_fields/conclusion/anomalies/limitations/pending/login_boundary/runs）。
- `run-summary.md`：逐场景运行汇总（版本、运行方式、输入、证据路径、请求轮廓、结论、异常、限制、待确认、登录边界）。
- `scenarios/`：每个运行的输入 `*.input.json`、静态检查 `*.check-input.json`/`*.check.json`、Evidence `*.result.json`、stderr `*.stderr.txt`；`round-summary.json` / `round2-summary.json` / `retries-summary.json` 为运行台账。
- `evidence/<scenario>/<run>/`：从 Evidence 解出的 `dom.html`、`accessibility.json`、`screenshot.png`、`outline.json`（请求轮廓 + 事件 + 非产品主机计数）。
- `mcp/`：同一 MCP 会话的 `mcp-home-open.json`、`mcp-home-capture.json`、`mcp-home-states.json`、`mcp-home-close.json`、`session-init.json`、`session.stderr.log`，以及 `home-site-capture/`（双宽度截图、page.html、capture.json、README）和 `home-page-states/`（状态截图与 states.json）。`mcp/project/` 为 craft 运行时工作目录，不纳入证据包。
- `evidence/sitemap/`：公开 `sitemap.xml`、`robots.txt` 原始抓取（只读 GET）。
- `scripts/`：可复现脚本 `run_scenarios.py`、`run_second_pass.py`、`run_retries.py`、`run_mcp_session.py`、`build_index.py`、`build_summary_md.py`。
- `runtime-environment.txt`：CLI/doctor/浏览器版本与主机记录。

## 新旧证据区分

- 旧 craft 18/18 walkthrough 与旧首页 MCP capture/states 仍在 `/home/user/Doubao/chats/38455844138396418/craft-verification/`，索引 `craft-verification-summary.json`；本轮只在 `scenario-index.json` 的 `reused_old_evidence` 中引用，不计入本轮成功数。
- 本轮所有 `*.result.json`、`evidence/`、`mcp/` 产物均为 2026-11-23 当轮运行。

## 已知陷阱（沿用旧结论并补充）

- CLI 命令间不共享页面；持续 open/capture/states 必须在同一 MCP 会话。
- DOM/源码读取需 Deep mode；详情控件角色为 button；文件树需等待渲染与完整 accessible name。
- 本轮新增：页面重渲染后偶发 CDP 快照过期（`DOM.pushNodesByBackendIdsToFrontend: Document needs to be requested first`），表现为点击步骤 `error`；延长等待后重试成功，首轮失败保留。
- 目标站边缘存在瞬时 503（upstream connect error）；首轮 503 的场景在重试后区分瞬时错误与持续不可用，失败首轮保留。
- craft 网络轮廓不能当作完整响应字段；状态码缺记时标 `None/未捕获`，不推断正文。

## 登录边界（本轮观察）

- `/team-skills`：整页登录拦截。
- 大赛「我的参赛 Skills」：登录后查看；「发布参赛 Skill」为发布/报名流程，未点击。
- 旧证据：评论发表、收藏、`/dashboard/publish` 游客拦截；`/api/v1/auth/me` 游客 401。
- 本轮未索要凭据、未执行登录回调或任何业务写操作。
