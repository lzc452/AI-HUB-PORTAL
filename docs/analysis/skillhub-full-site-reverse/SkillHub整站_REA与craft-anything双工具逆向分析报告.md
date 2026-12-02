# SkillHub 整站游客态公开逆向分析最终报告

- 目标站点：`https://www.skillhub.cn/`（`skillhub.cn` / `www.skillhub.cn`；API 实测落在 `api.skillhub.cn`）
- 分析日期：2026-11-23（Asia/Shanghai）；口径：游客态公开只读，未登录、未索要凭据、未评论/收藏/发布/支付/投票，未绕过鉴权与付费墙。
- 证据构成：本轮 REA 新证据 20 场景 + 本轮 craft 新证据 32 canonical 场景；旧 REA 21 场景、旧 craft 18/18 walkthrough + 首页 MCP 会话作为旧证据复用，不计入本轮成功数。
- 边界声明：公开前端证据只能支持「公开可观察行为/接口」结论，不推断后端内部实现（语言/数据库/部署架构均保持未验证）；公开配置仅记录非敏感键值，不写 Cookie/Token/验证码/设备标识。

## 0. 摘要与证据边界

### 0.1 核心结论

1. 站点为 CSR 为主、少量 SSR/预渲染的前端形态：sitemap 19 条路由中除 `/tutorials`（SSR 46439B）外，shell 扫描均为约 7.4KB CSR 空壳（HTTP 200）；技能详情旧证据判定为 SSR 54432B 并内联 `__SSG_DATA__`。
2. 公开接口双风格：`/api/skills` 返回 `{code,data:{skills,total},message}` 包装；`/api/v1/*` 多数无包装，错误时 `{"error":"unauthorized"}`；游客 `GET /api/v1/auth/me` 统一 401。
3. 本轮新增覆盖首页导航双宽度、企业专区列表/详情、SkillPay 落地页与付费技能列表、SOUL 广场与人设详情、大赛三页、AI 搭子 Hermes 及两个登录子路由、四个活动专区、验签文档、about/updates 占位、团队技能拦截页；LoopForge 站内入口仍无法验证。
4. 登录边界清晰：团队技能整页拦截；Hermes 组合推荐 401；大赛我的参赛/投稿、收藏/评论/发布/支付均未进入登录后分支。

### 0.2 本轮工具运行计数（按索引计算，失败保留不计成功）

| 工具 | 场景/运行口径 | 计数 | 状态明细 |
|---|---|---|---|
| REA 6.10.1（本轮） | 新增场景 20 | success 15 / login_blocked 2 / not_found 2 / failed 1 | 存档失败尝试 6；响应正文 130 份；DOM 20 份；截图 13 份 |
| craft 0.6.1（本轮） | canonical 场景 32；walkthrough 运行文件 43 | 场景级 success 28 / login_blocked 1 / not_found 3 | 运行级：成功 28、步骤失败 3、瞬时 503 4、半壳 4；登录拦截 1、404/未确认 3 |
| 旧 REA | 既有场景 21 | 旧证据 | 报告与证据包见附录 C；完整字段以 p1/、p1_rerun/ 为准 |
| 旧 craft | 18/18 walkthrough + 首页 MCP open/capture/states/close | 旧证据 | 索引 craft-verification-summary.json；不计入本轮成功数 |

### 0.3 新旧证据与脱敏

- 本轮新证据：REA `site-reverse-expansion/rea/`；craft `site-reverse-expansion/craft/`。旧证据：`reference-old/`（REA 副本）与 `craft-verification/`（本地旧索引）。
- REA 采集 `response_body:true`、`request_body:false`、`header_values:false`；登录一次性 `state`/`ts` 已置 `<redacted>`。craft 仅保留网络轮廓（方法/状态/路径/公开查询参数），无响应正文、Cookie、认证头。
- 原始调研报告仅作线索，不作为本轮实证。

## 1. 工具、运行方式与证据链

### 1.1 REA（rea-agents 6.10.1）

- 版本：`rea-agents@6.10.1`（morluto/rea）；Node v22.23.4（/opt/nodejs/22/bin/node），npm 10.9.9；Chromium 146.0.7680.31；playwright-core 1.64.1（随包内置）。
- 安装/运行：未做全局变更；`npm pack rea-agents@6.10.1` 解包到 `tool/package/`；运行前缀 `REA_BROWSER_NO_SANDBOX=true`；逐场景串行执行 `node tool/package/scripts/rea.mjs capture-browser-scenario evidence/scenarios/<id>.json --json > evidence/results/<id>_result.json 2> evidence/results/<id>_stderr.txt`。
- 输入场景：20 个本轮场景（n0–n15 含 n7b/n7c/n12b/n14a–c），固定字段 scenario_id/module/page_url/public_entry_evidence/tool_version/run_mode/input_actions/status/raw_evidence_paths/observed_requests/observed_response_fields/conclusion/anomalies/limitations/pending/login_boundary。
- 原始证据：`evidence/scenarios/`（输入）、`evidence/results/`（Evidence JSON + stderr + run_codes.tsv，含 `failures/`）、`evidence/screenshots/`（13）、`evidence/network/dom/`（20）、`evidence/network/bodies/`（130）、`evidence/network/p0_shells/`（壳扫描 sweep_index.tsv）、`evidence/raw/`（环境/版本/doctor/help/capabilities）、`evidence/extracted-summary.json`（25 条抽取记录）。
- 失败与限制：6 个存档失败尝试（strict mode 多元素、无效 goto、dupe step_id、定位超时）；n12b 分类点击超时保留在 failures/；观察窗约 3 秒；响应体以 Playwright `Response.body()` 为准，不保证等于线路字节。

### 1.2 craft-anything（0.6.1）

- 版本：`craft-anything-cli 0.6.1`（官方 Linux 预编译包）；CLI 路径 `/home/user/Doubao/chats/38455844138396418/craft-verification/craft-anything-0.6.1-linux-x86_64/bin/craft-anything-cli`；Chromium 146.0.7680.31；每个 walkthrough 使用全新私密配置；MCP 协议 2025-06-18，30 tools。
- 运行方式：`web-walkthrough-check` 静态检查 → `--allow-run --deep web-walkthrough-record`；持续 open/capture/states 在同一 MCP stdio 会话内完成（CLI 命令间不共享页面）。
- 输入场景：32 个 canonical 场景；43 个 walkthrough 运行文件；成功判定：结果未 aborted、步骤数等于声明步骤数、每步 status=ok；失败/503/半壳全部保留，不计成功。
- 原始证据：`scenarios/*.input.json / *.check.json / *.result.json / *.stderr.txt`；`evidence/<场景>/<运行>/`（dom.html、accessibility.json、screenshot.png、outline.json）；`mcp/`（session-init、open/capture/states/close、home-site-capture/、home-page-states/）；`evidence/sitemap/`；`evidence-manifest.json`（417 条登记，zip 418 条目，含 manifest 本身）。
- 失败与限制：3 个 CDP 快照过期首轮失败（重试成功）；4 个瞬时 503；4 个半壳/加载失败；craft 无响应正文，部分 GET 状态未捕获（None），不据此推断后端或字段含义。

### 1.3 交叉判定规则

- **两者一致**：两工具直接证据支持同一限定口径。
- **仅 REA 支持**：仅 REA 有直接证据，craft 未覆盖或无法观察。
- **仅 craft-anything 支持**：仅 craft 有直接证据。
- **存在冲突**：同一对象、相近时点、同一口径下直接证据不兼容（本轮未发现需登记的真冲突）。
- **无法验证**：无直接证据、入口未确认或需登录。
- 工具观察粒度/时序差异不自动记为冲突；craft 轮廓未见某请求不等于该接口不存在；字段级结论一律以 REA 正文为准。

## 2. 站点整体分析

### 2.1 信息架构与页面结构

- 公开层级：首页 → 技能类（全部技能 / 插件 / MCP / 专家包 / SkillPay 付费列表）→ 详情类（技能详情、企业详情、SOUL 人设详情）→ 内容类（使用指南、验签文档）→ 活动类（大赛三页、活动专区四路由、Hermes 搭子）→ 登录/发布/团队技能等拦截页。
- 证据：REA n0/n1/n2、n4/n5、n6/n7/n8/n9/n10/n11/n12/n13/n14a–c/n15；craft 32 场景；旧 REA 21、旧 craft 18。
- 交叉状态：**两者一致**（页面结构与导航清单）；技术指纹/框架判断多来自 bundle 静态提取与旧调研线索，**仅 REA 支持**且未独立复核后端实现。

**REA 分析过程/结果**：以新场景与旧 21 场景建立页面/接口层级；**craft-anything 分析过程/结果**：以 32 个新 canonical 场景和旧 18/18 复核页面结构。

**证据依据**：§4.1—4.3 路由与流程矩阵、两工具场景索引。

**异常点**：公开层级中包含 sitemap 未单列的邻接路由。

**限制条件**：后端内部实现不可由公开前端证据推出。

**待确认项**：未渲染路由、登录后入口与字段级缺口。

### 2.2 全局导航、页脚、路由与公开入口

- 桌面常驻导航：全部技能 `/skills?sortBy=score`、企业专区 `/enterprise-zone`、SkillPay `/skillpay`、插件 `/plugins`、使用指南 `/tutorials`；「更多」下拉：专家包 `/skillspackage`、SOUL `/soul`、大赛 `/contest`；「开源」下拉为外链 GitHub Tencent/LoopForge 与 `https://loopforge.cn/`。
- 移动 390：汉堡抽屉展开后主链同桌面；抽屉内未展开「更多」二级菜单，未见 SOUL/大赛/专家包入口。
- 页脚：服务协议、隐私协议、建议反馈、ClawHub、邮箱（craft home-nav-footer-1440 清单）。
- 路由清单：sitemap.xml 19 条 loc（§4.1 登记）；robots.txt 全开放并指向 sitemap。邻接路由见 §4.2。
- 交叉状态：**两者一致**。

**REA 分析过程/结果**：n1/n2 记录桌面与移动导航、下拉和 sitemap；**craft-anything 分析过程/结果**：home-nav-*、home-more-dropdown 与 MCP capture 独立复核链接和布局。

**证据依据**：REA n1/n2 DOM/截图与 sweep_index.tsv；craft home-nav-*、sitemap 与 MCP capture。

**异常点**：/about、/updates 收录于 sitemap 但在线为 404 占位。

**限制条件**：移动抽屉二级菜单未展开；公开路由清单不等于全部隐藏路由。

**待确认项**：移动二级入口、邻接路由归属及 LoopForge 站内入口。

### 2.3 核心用户流程

- 游客可读流程：浏览榜单/列表 → 进入技能详情 → 查看文件树/评论/版本/评测/签名/用量预估/推荐；查看企业、大赛、活动专区、SOUL 卡面、指南与验签文档。
- 触发登录的流程：收藏、发表评论、Soul 测试、搭子搭配/组合推荐、团队技能、发布、大赛我的参赛/投稿、SkillPay 卖家与支付链路。
- 本轮未执行任何登录后流程；流程跳转链路以拦截信号与按钮文案登记。
- 交叉状态：游客可读部分 **两者一致**；登录后流程 **无法验证**。

**REA 分析过程/结果**：以列表—详情—公开子段及登录拦截场景还原流程；**craft-anything 分析过程/结果**：以 walkthrough 状态、按钮和拦截页交叉复核。

**证据依据**：§3 各模块场景与 §4.3 流程矩阵。

**异常点**：部分入口仅在操作后暴露，部分按钮直接触发登录弹窗。

**限制条件**：未执行登录后、写入、支付或发布流程。

**待确认项**：§6.4 登录协作表中的八类流程。

### 2.4 前后端公开交互、响应包装与数据形态

- `/api/skills`：`{code:0,data:{skills,total},message}`；本轮基线 total：首页 stars=236301、community=172927、enterprise=90122；列表 score=236303（n12b 快照 236290）。其中 community total=172927 取自场景索引抽取摘要；community/enterprise 共用落盘文件被后写入的 enterprise 响应覆盖，community 正文未独立留存。
- `/api/v1/*`：多数直接返回数据对象（plugins/mcp/enterprises/contest/skillsets 等）；错误 `{"error":"unauthorized"}`；企业资料、签名、evaluation、token-usage、recommendations 字段清单见 §4 矩阵。
- 批量读取：`POST /api/v1/skills/batch`（专家包旧证据、活动专区本轮），语义为公开批量读取，本轮未扩大 POST 使用；请求体不落盘。
- 文档/签名：`/api/v1/open/skills/{slug}/versions/{version}/signature` 返回 content_hash/hash_version/key_id/payload/signature/signed/signed_at。
- 交叉状态：接口轮廓 **两者一致**；响应字段与数值 **仅 REA 支持**（craft 无正文）。

**REA 分析过程/结果**：保存公开响应正文并抽取字段；**craft-anything 分析过程/结果**：独立记录请求方法、路径、状态与公开查询轮廓。

**证据依据**：REA bodies/p1/p1_rerun 与 craft outline.json，详见 §4.3。

**异常点**：两种响应包装并存，batch 使用 POST 但语义为公开批量读取。

**限制条件**：community 正文未独立留存；craft 无响应正文。

**待确认项**：未保留正文接口的字段与分页/筛选参数。

### 2.5 游客态、登录态及业务状态边界

- 游客态：`GET /api/v1/auth/me` → 401 `{"error":"unauthorized"}`，非空用户对象；各公开列表/详情/文档可读。
- 登录拦截信号：路由级整页拦截（/dashboard/publish、/team-skills）；组件级拦截文案（/hermes/soul-test）；接口级 401（combinations）；弹窗级微信扫码（收藏/评论/soul-test）。
- 业务状态：大赛赛季 status=result；企业 followed 字段仅只读出现，未执行关注；收藏/点赞/投票/评论回写均未触发。
- 交叉状态：拦截存在性 **两者一致** 或单工具支持（见模块章）；登录后业务状态 **无法验证**。

**REA 分析过程/结果**：以 auth/me、combinations、路由和弹窗场景记录 401/拦截；**craft-anything 分析过程/结果**：以游客发布、团队技能及收藏/评论场景交叉复核。

**证据依据**：§3.12—3.13、§4.3 权限列与 §6.4。

**异常点**：拦截存在路由级、组件级、接口级和弹窗级四种公开形态。

**限制条件**：登录后会话、权限与业务回写全部未验证。

**待确认项**：团队技能、大赛个人视角、SkillPay、收藏/评论和发布审核。

### 2.6 公开前端依赖、公开配置与渲染模式

- shell 扫描：19 条 sitemap 路由中 `/tutorials` SSR 46439B，其余约 7.4KB CSR 壳（sweep_index.tsv）；详情旧证据 SSR 54432B。
- 公开配置观察到 `POST /ajax/rainbow?action=getRainbowConfig`（craft 轮廓 200）；旧壳内联非敏感键 `G_captchaAppId`、`G_user_info`（值不记录）。静态资源 contenthash + 长缓存（旧证据）。
- 前端框架/样式体系来自旧 bundle 静态提取与调研线索，本轮未独立复核；不下载或执行未知代码。
- 交叉状态：壳大小/SSR 判定 **仅 REA 支持**（p0/sweep）；rainbow 配置轮廓 **仅 craft-anything 支持**；技术指纹 **无法验证**（后端实现）。

**REA 分析过程/结果**：通过 shell、SSR HTML 与旧 bundle 静态件记录渲染和公开配置；**craft-anything 分析过程/结果**：通过运行时 DOM/capture 与 rainbow 请求轮廓补充。

**证据依据**：p0/sweep_index.tsv、旧详情/tutorials HTML、craft capture 与网络轮廓。

**异常点**：sitemap 声明路由与实际占位状态存在差异。

**限制条件**：公开配置仅记录非敏感键值；未独立复核全部技术指纹。

**待确认项**：后端语言、数据库、部署架构与未复核前端依赖。

### 2.7 响应式与关键交互

- 桌面 1440 与移动 390 双宽度取证：REA n1/n2；craft home-nav-footer-1440、home-nav-mobile-390；插件/ MCP 移动宽度由 craft plugins-mobile-390、mcp-mobile-390 补证（首轮半壳/加载失败，重试成功）。
- MCP capture 断点记录 600px；旧 craft 390 capture 曾记录 980px 宽并出现横向滚动（旧异常，保留登记）。
- 关键交互：下拉菜单（Radix 运行时渲染 button/anchor，静态壳不含链接）、抽屉导航、排序/筛选按钮、文件树、推荐换一换。
- 交叉状态：双宽度渲染 **两者一致**（导航）；移动插件/MCP **仅 craft-anything 支持**；部分交互（分类提交、版本点选、换一换二次请求）**无法验证**。

## 3. 模块分项分析

**REA 分析过程/结果**：以 1440/390 导航、排序和文件等场景记录交互；**craft-anything 分析过程/结果**：以双宽度 capture/states、移动插件/MCP 和点击 walkthrough 交叉复核。

**证据依据**：REA n1/n2 与旧场景；craft home-*、plugins/mcp-mobile-390、MCP capture/states。

**异常点**：旧移动 capture 有横向滚动；首轮半壳与 CDP 快照过期已保留。

**限制条件**：分类提交、版本点选和推荐二次请求未验证。

**待确认项**：移动二级导航、筛选/分页、文件与推荐细节交互。

### 3.1 首页

**分析结论**：首页为 CSR 运行时渲染：Hero、核心能力卡片轮播（Plugin 广场 / SkillPay / 企业专区）、近期飙升人气热榜、专家包推广、企业卡片墙与页脚在游客态可见；首屏并发读取接口集在本轮 REA 与 craft 轮廓中一致。

**REA 分析过程/结果**：新证据 n0_smoke（首屏 3 秒窗口）、n1_nav_desktop_menus（桌面常驻导航 + 更多/开源下拉）、n2_nav_mobile_menu（390×844 抽屉）；旧证据 s0_smoke、s1_home_cta 基线对照。首屏接口：/api/skills?page=1&pageSize=8&sortBy=stars&order=desc、/api/v1/showcase/trending、/api/v1/enterprises/featured?pageSize=6、4 个 org-*、/api/skills?page=1&pageSize=3&sortBy=downloads&order=desc、source=community/enterprise、/api/v1/enterprises?page=1&pageSize=1、/api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified、/api/v1/categories、/api/skills?page=1&pageSize=24、/api/v1/auth/me(401)。

**craft-anything 分析过程/结果**：新证据 home-nav-footer-1440（导航/轮播/页脚清单）、home-nav-mobile-390、home-more-dropdown；旧证据 home。MCP 同一会话 capture：2 截图、244 outline items、15 标题、50 图、47 链接、0 表单；states 留影「更多」「开源」「人气热榜」3 个控件状态。

**证据依据**：REA evidence/screenshots/n0_smoke.png、n1_nav_desktop_menus.png、n2_nav_mobile_menu.png；evidence/network/dom/n0/n1/n2.html；evidence/network/bodies/n0_smoke__*（14 份）。craft evidence/home-nav-footer-1440/、home-nav-mobile-390/、home-more-dropdown/；mcp/home-site-capture/capture.json、mcp/home-page-states/。

**异常点**：showcase/trending 本轮响应体未被 Playwright 保留（旧 p1_rerun/showcase_trending.json 可复用，total=100）；首页企业轮播分页（第 2/3 页）未逐页点开；states 中「更多」「开源」菜单 changed=[]（craft 已知悬停菜单限制）。

**限制条件**：craft 无响应正文，卡片文案/数字以 REA DOM 与 p1 响应为准；REA 观察窗仅 3 秒，未滚动加载后续榜单。

**待确认项**：首页懒加载榜单后续分页、轮播自动切换时序；移动抽屉内更多二级菜单内容。

**交叉状态**：两者一致

### 3.2 全部技能

**分析结论**：列表页 CSR，默认 /skills?sortBy=score；排序 Tab（全部/近期飙升/收藏量/最近上新）、搜索框、列表/卡片切换、场景分类控件可见。默认列表 /api/skills?page=1&pageSize=24&sortBy=score&order=desc，data.total=236303。

**REA 分析过程/结果**：新证据 n12_skills_list（默认列表正文）；n12b_skills_category 点击 10000ms 超时失败（存档 failures/，不计成功）。旧证据 s2_skills_sort_tabs（收藏量 stars、最近上新 updated_at）、s2b_skills_search（keyword=Excel）、s2c/s2d trending 隔离实验（URL 落 trending 但观察窗内无新列表请求，mapSortOption 将 trending 归入 default→score）。

**craft-anything 分析过程/结果**：新证据 skills-list-default（默认轮廓）、skills-filter-category（分类下拉展开，含 Pay Skill 选项，未提交）、skills-sort-newest（最近上新映射 sortBy=updated_at&order=desc，首轮 CDP 快照过期，re1 成功）；旧证据 skills-trending（进入 trending 后仅见普通列表请求，无 sortBy=trending）。

**证据依据**：REA bodies/n12_skills_list__api_skills_*、n12b_*（failures/）；旧 p1/skills_sort_stars.json、skills_sort_updated_at.json、skills_excel.json；p1_rerun/skills_sort_trending.json（400）。craft evidence/skills-list-default/、skills-filter-category/、skills-sort-newest/（含 -re1）。

**异常点**：craft 记录到普通无 sortBy 的 /api/skills?page=1&pageSize=24 请求，REA 隔离场景未观察到同类新列表请求——属观察粒度/时序差异，不记冲突。排序参数合法值（400 报文）：updated_at/downloads/stars/installs/score；trending/newest 返回 400。

**限制条件**：本轮未重复排序/搜索点击；craft 无正文，字段结构以 REA p1 为准；REA 分类控件为自定义 Select 触发层，aria-label 节点可能非可点击目标。

**待确认项**：分类下拉选项与 category= 请求；来源/场景分类/API Key 筛选参数；列表/卡片视图切换；滚动加载下一页参数；trending 缓存命中行为复核。

**交叉状态**：两者一致

### 3.3 技能详情

**分析结论**：样本 /skills/zcwl/multi-search-engine（v3.0.4，namespace=zcwl）概览段与公开子段游客可读：evaluation、files、open signature、token-usage、recommendations、contest joined 均 200；file 正文 302 跳转。旧证据判定详情为 SSR/预渲染（54432B，内联 __SSG_DATA__）。

**REA 分析过程/结果**：新证据 n13_detail_segments 重跑确认各公开段 200；evaluation 字段 createdAt/dimensions/skillId/summary/updatedAt/userSummary/versionId；joined {joined:false, slug}；signature content_hash/hash_version/key_id/payload/signature/signed/signed_at；token-usage available/found/estimated/model/requestId/queryType/updatedAt/usage/referenceNote；recommendations hasMore/items/namespace/nextCursor/slug/traceId。旧证据 s3/s3b/s4/s9 五 Tab 与侧栏信息（安装说明、下载 Zip、安装到本地 Agent、收藏、131.0K tokens 预估、1124.4 万下载、200 收藏、4.7/5 AI 评分、已认证作者、内容指纹/签名）。

**craft-anything 分析过程/结果**：新证据 detail-overview-segments（标题/作者/认证/描述/标签/版本 v3.0.4/安装 prompt/侧栏推荐；评测与下载入口可见）、detail-comments-newest（详情段轮廓同覆盖）、detail-recommendations-refresh（换一换按钮点击成功，未捕获第二次推荐请求）；旧证据 detail-files/file-preview/comments/versions/evaluation/guest-favorite-login。

**证据依据**：REA bodies/n13_detail_segments__*（10 份）；旧 p1/signature.json、token_usage.json、recommendations.json、detail.html；craft evidence/detail-overview-segments/、detail-comments-newest/、detail-recommendations-refresh/（-re1）。

**异常点**：file?path=SKILL.md 返回 302（跳转 COS/正文），与旧 p1 file_skill_md_followed 一致；推荐「换一换」二次请求未捕获，可能前端本地轮换或轮廓遗漏。

**限制条件**：craft 无响应正文；雷达图数值未与接口逐项对齐；未逐 Tab 切换评论/版本/评测（旧证据可复用）；s4/s9 completeness=incomplete（events 段缺失）。

**待确认项**：概述长文目录/折叠；分享海报形态；安装到本地 Agent 唤起协议；推荐翻页；换一换是否重新请求后端。

**交叉状态**：两者一致

### 3.4 文件树

**分析结论**：files 接口 count=4：SKILL.md(22864B)、references/engines.md(6717B)、references/operators.md(3804B)、scripts/multi_search.py(35694B)；files[]{path,sha256,size}，默认版本 v3.0.4；单文件接口 302 跟随后正文渲染进 markdown-body。

**REA 分析过程/结果**：旧证据 s3b_detail_filetree + p1/files.json、file_skill_md_followed.txt、file_skill_md.json；本轮 n13 重跑 files 接口（count=4，sha256/size 字段复核一致）。

**craft-anything 分析过程/结果**：旧证据 detail-files（4 个文件及树节点）、detail-file-preview（完整 accessible name「SKILL.md 22.3 KB」预览、返回，7/7 步完成）；本轮未重跑文件树。

**证据依据**：REA p1/files.json；n13 bodies/...files_version_namespace.json；craft 旧 scenarios/detail-files、detail-file-preview 证据包。

**异常点**：craft 首轮失败：树未等待渲染、accessible name 不完整、Tab 角色误按 role=tab（实际 button）；失败证据保留未计成功。

**限制条件**：仅验证 SKILL.md 一个文件预览；其余三文件未逐一打开。

**待确认项**：目录展开/折叠、脚本/参考文档预览渲染、文件下载与 sha256 校验展示。

**交叉状态**：两者一致

### 3.5 评论

**分析结论**：评论 Tab 游客可读：热门 /comments?sort=hot&offset=0&limit=20&namespace=zcwl；最新 /comments?sort=new&limit=20&namespace=zcwl（无 offset）。旧证据 total=12；字段 parentId/rootId/replies{total,preview}/status=visible/auditStatus=passed/replyCount/likeCount/liked/createdAt/nextCursor。

**REA 分析过程/结果**：旧证据 s9_comments_latest + p1/comments_hot.json、comments_new.json、p1_rerun/comments_hot.json；本轮未重跑评论列表。

**craft-anything 分析过程/结果**：新证据 detail-comments-newest 同时捕获 hot 与 new 两条评论轮廓；旧证据 detail-comments（热门）、guest-comment-login（发表评论弹登录；输入框最多 500 字、表情、上传图片 0/9）。

**证据依据**：REA p1/comments_hot.json、comments_new.json；craft evidence/detail-comments-newest/；旧 craft guest-comment-login 证据包。

**异常点**：sort 合法值为 hot|new（若预研写 hot|latest 需更正）；craft 收藏场景 file 请求状态缺失（None）属轮廓不完整，不影响「弹登录、无写请求」结论。

**限制条件**：响应字段仅 REA 可复核；s9 events 段缺失；未触发任何评论 POST/写请求。

**待确认项**：回复展开/回复发表、点赞、nextCursor 翻页、评论图片上传；评论写入体与审计回写（硬边界未写）。

**交叉状态**：两者一致

### 3.6 版本历史

**分析结论**：versions 接口返回 5 个版本：3.0.4 / 3.0.2 / 3.0.1 / 3.0.0 / 2.1.5；versions[]{version,changelog,createdAt,versionId,securityReports}；DOM 时间线圆点计数=5，changelog 全文可读。

**REA 分析过程/结果**：旧证据 s3_detail_tabs、s9b_versions_click；p1/versions.json、p1_rerun/versions.json。

**craft-anything 分析过程/结果**：旧证据 detail-versions（捕获 versions API 轮廓，页面保留 v3.0.4 与下载入口）；本轮未重跑。

**证据依据**：REA p1/versions.json；旧 craft detail-versions 证据包。

**异常点**：REA s9b clickOldVersion 步骤失败：div:text-is('v3.0.2') 8s 超时；时间线版本节点不是可点击 div 文本——该交互列为未验证，非工具故障。

**限制条件**：craft 无版本列表响应正文；changelog 文本以 REA p1 为准。

**待确认项**：点击历史版本后文件树/正文是否联动切换；旧版本下载包入口行为。

**交叉状态**：两者一致

### 3.7 评测报告

**分析结论**：TRACE 评测体系五维：Trust 信任 / Reliability 可靠性 / Adaptability 适用性 / Convention 规范性 / Effectiveness 有效性；综合 4.7/5.0（AI 评分）。evaluation 接口 dimensions 五键，items{score(1–5 整数),reason,userReason}，另有 summary/userSummary 与 createdAt/updatedAt/skillId/versionId。

**REA 分析过程/结果**：旧证据 s3_detail_tabs + p1/evaluation.json、p1_rerun/evaluation.json；本轮 n13 重跑 evaluation 正文，字段结构一致。

**craft-anything 分析过程/结果**：旧证据 detail-evaluation（评测节点记录 TRACE 维度说明、4.7/5、Trust 5.0/5、Reliability 4.4/5 等维度名与分值）；本轮未重跑。

**证据依据**：REA p1/evaluation.json；n13 bodies/...evaluation_namespace.json；旧 craft detail-evaluation 证据包。

**异常点**：各维子键按维度不同（如 adaptability: boundary/trigger；convention: antiPatternFaq/docQuality/progressive/structure；effectiveness: accuracy/completeness/creativity/usability；reliability: errorHandling/func/stability；trust: domestic/scan）。

**限制条件**：REA 未解析 SVG 图形坐标，各维分数未与雷达图形逐一核对；分值以接口 items.score 为准。

**待确认项**：评测详情展开项、userReason 展示逻辑；评分更新时间口径。

**交叉状态**：两者一致

### 3.8 DSH 插件

**分析结论**：/plugins CSR；列表 /api/v1/plugins?page=1&page_size=24&sort=stars&scope=verified + /api/v1/plugins/categories；详情 /api/v1/plugins/{owner}/{slug} + .../readme（302→COS，跟随正文 33167B）；首页/详情出现 DSH 标识。

**REA 分析过程/结果**：旧证据 s6_plugins、s11_plugin_detail；p1/plugins_list.json、plugins_categories.json、plugin_detail.json、plugin_readme_followed.json。

**craft-anything 分析过程/结果**：旧证据 plugins-list、plugin-detail（节点含 npm/downloads/stars/license 与 README 段落）；本轮 craft plugins-mobile-390 补移动宽度：首轮半壳/加载失败，重试后共约 2.5 万 Plugins 轮廓。

**证据依据**：REA p1/plugins_*；craft evidence/plugins-mobile-390/（含 -re1）；旧 craft plugins-list/plugin-detail 证据包。

**异常点**：craft 插件详情 logo 记录「图片加载失败」；两工具详情样本不同（REA=Ebony-Vinyl/dsh-our-free-model，craft=dsh-market/dsh-market），样本差异非冲突；s11 events 段缺失。

**限制条件**：本轮未重跑桌面列表/详情；移动宽度详情跳转未展开。

**待确认项**：插件分类筛选交互、安装/下载按钮行为、GitHub 上游同步字段展示。

**交叉状态**：两者一致

### 3.9 MCP 插件

**分析结论**：/mcp CSR；列表 /api/v1/mcp/servers?page=1&pageSize=24&sortBy=updated_at&order=desc + /api/v1/mcp/categories；详情 /api/v1/mcp/servers/{slug} + /readme（REA 样本 readme 2885B），页面含 npx/安装命令。

**REA 分析过程/结果**：旧证据 s6_mcp、s10_mcp_detail；p1/mcp_list.json、mcp_detail.json、mcp_readme_followed.json、p1_rerun/mcp_list.json。

**craft-anything 分析过程/结果**：旧证据 mcp-list、mcp-detail（分类：全部/腾讯产品MCP/搜索与信息检索/开发者工具/文档工具/支付与交易/数据库与文件/位置服务/内容抓取/浏览器自动化/社交媒体/设计与创意；详情 mcp-server-tapd）；本轮 craft mcp-mobile-390：首轮半壳/加载失败，重试渲染成功，共 27 个 MCP、分类 chips。

**证据依据**：REA p1/mcp_*；craft evidence/mcp-mobile-390/（含 -re1）；旧 craft mcp-list/mcp-detail 证据包。

**异常点**：两工具详情样本不同（REA=cos-mcp，craft=mcp-server-tapd），非冲突。

**限制条件**：本轮未重跑桌面列表/详情；MCP 详情移动布局未展开。

**待确认项**：MCP 卡片完整字段结构；安装命令复制/客户端选择交互；分类筛选与分页。

**交叉状态**：两者一致

### 3.10 使用指南

**分析结论**：/tutorials SSR 46439B；页面无独立业务 API 请求，仅全局 auth/me、categories、/api/skills 导航依赖。标题结构：通过 CLI 和 Agent 发布 Skill / 准备事项 / 何时用 CLI / 注册账号+实名认证 / 创建 API Token / 安装 SkillHub CLI / 连上服务 / 准备 Skill 并发布 / 更新 Skill / 对话式发布 / 常见问题 / 快捷入口。

**REA 分析过程/结果**：旧证据 s6_tutorials；p0/tutorials.html（h3 带 id）；p3/install_skillhub_md.txt、ai_release_md.txt、install_sh.txt。

**craft-anything 分析过程/结果**：旧证据 tutorials（教程节点含阅读进度、文档导航、本篇目录；请求同样仅导航级依赖）；本轮未重跑。

**证据依据**：REA p0/tutorials.html、p3/*；旧 craft tutorials 证据包。

**异常点**：REA 未观察到 href="/tutorials#…" 形式页内锚点链接（命中 0）；标题虽有 id，锚点跳转行为未验证；s6_tutorials events 段缺失。

**限制条件**：CLI 命令在文档外的真实执行属硬边界，未跑。

**待确认项**：左侧文档导航二级条目与锚点跳转；SkillPay/企业版能力章节入口。

**交叉状态**：两者一致

### 3.11 专家包

**分析结论**：/skillspackage CSR；列表 /api/v1/skillsets?page=1&pageSize=200（一次拉全量），total=54；详情 /api/v1/skillsets/{slug} + POST /api/v1/skills/batch 批量取成员。batch 为公开批量读取，不是发布或业务写入。

**REA 分析过程/结果**：旧证据 s6_skillspackage、s12_skillspackage_detail；p1/skillsets.json（380565B，skillSets[]+total=54）、skillset_detail.json、p1_rerun/skillsets.json；另有遗留 packages 端点 p1/expert_packages.json（packages[]{packageId,name,description,logoUrl,targetClients,latestVersion,publishedAt}，total=2），用途待确认。

**craft-anything 分析过程/结果**：旧证据 expert-packages、expert-package-detail、expert-package-skills（列表搜索/视图切换/卡片；详情自动化测试、6 个技能模块、步骤 1–6、源自 SkillHub、技术工程标签；切「技能模块」tab=skills 再次 batch）；本轮未重跑。

**证据依据**：REA p1/skillsets.json、skillset_detail.json；旧 craft expert-* 证据包。

**异常点**：p1/expert_packages.json 与 skillsets 结构不同，归属接口未在本轮复核。

**限制条件**：craft batch 仅见 200 与响应头轮廓，无请求体/响应体；成员技能字段以 REA 证据为准。

**待确认项**：专家包分类 Tab、搜索过滤、成员技能跳转、包内步骤编排字段；遗留 packages 端点用途。

**交叉状态**：两者一致

### 3.12 登录

**分析结论**：独立路由 /login 不存在（直开站内 404 占位）；实际登录形态为站内弹窗：点收藏/发表评论触发 GET /api/v1/auth/wechat/qrcode + 微信 qrconnect iframe。游客 GET /api/v1/auth/me → 401 {error:unauthorized}。

**REA 分析过程/结果**：旧证据 s7_login、s4_guest_star、s9_comments_latest；p1/p1_rerun auth_me.json。本轮新证据 n7b_soul_test：qrcode 正文 {authUrl, state}，iframe qrconnect（一次性 state/ts 已置 `<redacted>`；appid/scope/redirect_uri 为公开 OAuth 参数，按非敏感信息保留）。

**craft-anything 分析过程/结果**：旧证据 guest-comment-login、guest-favorite-login；弹窗节点：个人登录 / 团队登录（新功能）/ 微信 / 手机 / Close / 协议文案《SkillHub 服务协议》《隐私协议》。本轮 team-skills-gate 邻接拦截页。

**证据依据**：REA bodies/n7b_soul_test__api_v1_auth_wechat_qrcode.json、auth_me.json；旧 p1/auth_me.json；旧 craft guest-*-login 证据包。

**异常点**：REA 旧证据仅观察到微信扫码；craft 弹窗另见「手机」「团队登录」Tab，属工具观察补充，未实测手机验证码流程；craft 轮廓部分请求状态缺失（None）。

**限制条件**：硬边界：不登录；回调后会话建立与 redirect_uri 回跳未验证；不索要凭据；未观察短信验证码/人脸实名/GitHub OAuth 绑定流程。

**待确认项**：手机验证码登录（+86、6 位、首登自动注册）；团队登录形态；GitHub OAuth authorize/status/unbind；实名 faceid；登录后用户中心。

**交叉状态**：两者一致

### 3.13 发布

**分析结论**：游客直开 /dashboard/publish：URL 不跳转，同页渲染拦截块「需要登录才能访问」「该页面需要登录后才能查看，请先登录您的账号」+ 登录/注册按钮；页面无任何发布业务接口请求（仅 auth/me、categories、/api/skills 导航依赖）。

**REA 分析过程/结果**：旧证据 s5_publish_guard；本轮未重跑。

**craft-anything 分析过程/结果**：旧证据 guest-publish-gate（节点「需要登录才能访问」「登录/注册」「该页面需要登录后才能查看」；请求仅导航级）；本轮未重跑。

**证据依据**：旧 REA evidence/rea/s5_publish_guard_result.json；旧 craft guest-publish-gate 证据包。

**异常点**：无。

**限制条件**：硬边界：不发布；表单字段、提交接口、审核状态未验证。

**待确认项**：发布表单字段、/api/v1/community/skills/publish 请求体、pending_review 审核链路、Pay Skill 上架流程；CLI/Agent 替代发布路径（文档线索）。

**交叉状态**：两者一致

### 3.14 企业专区（仅分析，不纳入此前实现范围）

**分析结论**：/enterprise-zone 公开可读：精选企业、最新入驻、热门技能、行业标签、企业列表四段。列表 /api/v1/enterprises?sort=downloads&page=1&pageSize=18，total=2205；详情路由 /enterprise/:orgId。

**REA 分析过程/结果**：新证据 n4_enterprise_zone：featured?pageSize=5（items[5], total=7）、latest?pageSize=6（观察窗内 request-unfinished，状态/正文未保留）、hot-skills?pageSize=6（total=89002）、industry-tags（items[12]{displayNameEn,displayNameZh,sortOrder,tagKey}）、列表 total=2205。n5_enterprise_detail（org-2orcbd4z 智创未来）：企业资料 13 字段、publisher-profiles items[1] total=1、成员技能 ?sort=downloads&page=1&pageSize=12。

**craft-anything 分析过程/结果**：新证据 enterprise-zone-list（精选/最新入驻/热门 HOT 标签/行业标签/「如何入驻」说明轮廓）；enterprise-detail（org-rwhv0nty 中国银河证券正常；org-bv6b8qcb 首轮落地「该企业不存在」，企业轮播仍列该卡）。

**证据依据**：REA bodies/n4_enterprise_zone__*（7 份，含导航级 skills/auth_me/categories）、n5_enterprise_detail__*（6 份）；screenshot n4/n5.png、dom；craft evidence/enterprise-zone-list/、enterprise-detail/（两个运行目录）。

**异常点**：latest 接口未完成；org-bv6b8qcb 卡片在轮播中但详情落地不存在；两工具详情样本不同（非冲突）。

**限制条件**：未翻页、未切行业标签/排序；入驻表单属登录/业务流程未进入；响应字段仅 REA 可复核；followed 写操作未执行。

**待确认项**：latest 接口重跑；行业标签筛选与列表分页/排序；其他企业详情字段差异；成员技能翻页与筛选；入驻申请链路。

**交叉状态**：两者一致

### 3.15 SkillPay（仅分析，不纳入此前实现范围）

**分析结论**：/skillpay 为公开招商/说明落地页：变现能力、双渠道接入、已入驻企业、接入步骤；本轮未观察到独立 SkillPay 业务列表接口。付费技能复用全部技能框架：/skills?category=pay-skill&sortBy=score。

**REA 分析过程/结果**：新证据 n6_skillpay：公开链接 /tutorials#skillpay-overview、/skills?category=pay-skill&sortBy=score、外链合作方站、/dashboard/publish?from=skillpay_cta；页面未见支付/商户态接口，pay-skill 分类来自全局 categories。旧证据 s1_home_cta 导航/卡片入口；p1/categories.json 首项 key=pay-skill。

**craft-anything 分析过程/结果**：新证据 skillpay-landing（按次付费调用、对话内闭环收费、普通 Skill 对比说明；无独立列表 API 轮廓）；skillpay-pay-skill-list（category=pay-skill 列表轮廓，价格/调用量/购买按钮正文未取得）。

**证据依据**：REA bodies/n6_skillpay__*（3 份）、screenshot n6.png、dom；craft evidence/skillpay-landing/、skillpay-pay-skill-list/。

**异常点**：落地页无商户/成交接口轮廓；卡片调用量/收益为自标示例数据，不能当作真实业务基线。

**限制条件**：未进入支付/商户入驻流程；合作方外链未访问；付费技能正文字段 craft 无正文，需 REA 式复核。

**待确认项**：Pay Skill 列表筛选；商户号绑定与成交链路；微信/支付宝渠道；卖家视角（登录/业务写范围）。

**交叉状态**：两者一致

### 3.16 SOUL 广场（仅分析，不纳入此前实现范围）

**分析结论**：/soul 公开展示人格卡片网格（YYDS 神人/HHHH 幽默者/MIAO 喵之人/OH-NO 哦不人/WHY 疑问者/GRASS 草人/MONK 僧侣/MUM 妈妈/SOLO 独行者/GOOD 好人/MALO 吗喽/FAKE 假面人等；craft 轮廓 16 张）；公开子路由 /hermes/soul-test、/hermes/soul。本轮未观察到独立 SOUL 列表接口。

**REA 分析过程/结果**：新证据 n7_soul：卡片为 button 形态，详情链接在卡片交互后才出现；未点开单卡；本轮未观察到独立 persona 列表/详情 API，卡片数据来源形态待确认。n7b/n7c 为子路由登录边界（见 3.12 与 §6）。

**craft-anything 分析过程/结果**：新证据 soul-square（16 张人设卡片、「测试我的 SOUL」「搭配专家包安装」入口；本轮未观察到独立 persona 列表 API，卡片数据来源未定位）；soul-persona-detail（/soul/YYDS：人格风格、人设解读、对话安装/Zip 包安装、可复制提示词；游客可读；首轮 CDP 快照过期，re1 成功）。

**证据依据**：REA bodies/n7_soul__*（3 份）、screenshot n7.png、dom；craft evidence/soul-square/、soul-persona-detail/（-re1）。

**异常点**：REA 与 craft 均未捕获列表接口；两工具一致于「本轮未观察到独立接口」，不得写成「前端内嵌」的实锤结论。

**限制条件**：测试问答流程、专家包搭配结果未展开；其余 15 张卡片未逐一打开；「通过对话安装」客户端/登录链路未触发；详情文案无响应正文。

**待确认项**：persona 列表/详情接口可达性；人设解读文案来源；单卡字段；对话安装链路。

**交叉状态**：两者一致

### 3.17 大赛（仅分析，不纳入此前实现范围）

**分析结论**：大赛三页公开：落地页赛季 2026-s3「母校宝藏skill大赛」status=result，stats entryCount=1432、totalAuthors=1052；参赛作品列表 total=1432；荣誉榜 gold/silver/bronze 各 5、sparkle 0，awards 15 条。

**REA 分析过程/结果**：新证据 n8_contest：info、school/heat?limit=1（items[1], total=495）、contest/skills?sort=trasce&page=1&pageSize=9。n9_contest_skills：?sort=trasce&page=1&pageSize=5，条目 category/downloads/iconUrl/joinedAt/name/namespace{canonicalName,displayName,handle,publicSlug}/ownerName/ownerNickname/priority/slug/stars/summary/summaryZh/trasceScore。n10_contest_winners：seasons（s1/s2/s3 均 result）、info、2026-s3/final-awards?season=3；奖项条目 awardName/awardTier/awardedAt/category/contestId/displayName/downloads/iconUrl/namespace/ownerHandle/ownerNickname/seasonNumber/skillSlug/stars/summary/summaryZh。

**craft-anything 分析过程/结果**：新证据 contest-home（信息/须知 Q&A/流程/入口；前两轮加载中/Failed to fetch 半壳，re2 成功）、contest-skills（综合/下载/收藏/最新排序与综合分 TRACE 说明；首轮 503 重试成功）、contest-winners（获奖卡片/作者/下载收藏数，链接技能详情）。旧证据详情场景附带 contest/info 与 joined 轮廓。

**证据依据**：REA bodies/n8_*（6 份）、n9_*（4 份）、n10_*（7 份）；screenshot n8/n10.png、dom；craft evidence/contest-home/（3 运行）、contest-skills/（2）、contest-winners/。

**异常点**：前端排序参数字面量 sort=trasce（疑似 trace 笔误），接口仍 200；作品条目字段名 trasceScore 按实测保留，不擅自改 TRACE；seasons 接口本页被请求两次。

**限制条件**：未翻页、未切换排序；历史赛季榜单未切换；报名/我的作品/投票点赞属登录/写范围未触发；craft 无正文，字段以 REA 为准。

**待确认项**：作品翻页与排序枚举、票数/状态字段；历史赛季获奖数据；my-entries/profile/status 等 bundle 路径可达性；报名是否需登录。

**交叉状态**：两者一致

### 3.18 LoopForge（仅分析，不纳入此前实现范围）

**分析结论**：本轮公开材料未确认 LoopForge 的站内页面入口或公开接口；不猜测路由。REA 桌面「开源」下拉观察到外链 GitHub Tencent/LoopForge 与 https://loopforge.cn/；/hermes 自报标题「AI 搭子 - SkillHub」，不是 LoopForge。

**REA 分析过程/结果**：新证据 n1_nav_desktop_menus 开源下拉外链观察；旧 bundle_api_paths.txt 静态提取无 loopforge 相关路径；旧原始调研未出现该名称。

**craft-anything 分析过程/结果**：新证据 loopforge-discovery（not_found，0 请求）：sitemap 19 条无 LoopForge/Forge；首页导航/更多下拉/页脚清单均无入口；既有预研摘录零命中。

**证据依据**：REA n1 dom/screenshot；craft evidence/sitemap/sitemap.xml、mcp/home-site-capture/capture.json、scenarios/home-nav-footer-1440.result.json、home-more-dropdown.result.json。

**异常点**：无站内冲突证据；不得将 /hermes 或任何活动专区误记为 LoopForge。

**限制条件**：仅覆盖本轮可访问的公开首页/导航/页脚/sitemap 与既有预研摘录；隐藏路由或登录后入口不在范围。

**待确认项**：若取得官方链接或登录后导航入口，再验证列表/详情/交互。

**交叉状态**：无法验证

## 4. 页面—流程—接口—字段—权限/状态矩阵

### 4.1 sitemap 19 条路由登记

| # | URL | 模块 | 证据定位 | 渲染/验证状态 |
|---|---|---|---|---|
| 1 | https://skillhub.cn/ | 首页 | REA n0/n1/n2；craft home-*；旧 s0/s1/home | 已渲染验证 |
| 2 | https://skillhub.cn/skills | 全部技能 | REA n12；craft skills-list-*；旧 s2-*/skills-trending | 已渲染验证 |
| 3 | https://skillhub.cn/skillpay | SkillPay 落地页 | REA n6；craft skillpay-landing | 已渲染验证 |
| 4 | https://skillhub.cn/skillspackage | 专家包 | 旧 REA s6/s12；旧 craft expert-*；本轮未重跑 | 旧证据验证 |
| 5 | https://skillhub.cn/soul | SOUL 广场 | REA n7；craft soul-square | 已渲染验证 |
| 6 | https://skillhub.cn/mcp | MCP 广场 | 旧 REA s6/s10；旧 craft mcp-*；本轮 craft mcp-mobile-390 | 已渲染验证（旧+本轮移动） |
| 7 | https://skillhub.cn/contest | 大赛落地页 | REA n8；craft contest-home | 已渲染验证 |
| 8 | https://skillhub.cn/contest/skills | 大赛参赛作品 | REA n9；craft contest-skills | 已渲染验证 |
| 9 | https://skillhub.cn/contest/winners | 大赛获奖榜 | REA n10；craft contest-winners | 已渲染验证 |
| 10 | https://skillhub.cn/enterprise-zone | 企业专区列表 | REA n4；craft enterprise-zone-list | 已渲染验证 |
| 11 | https://skillhub.cn/tutorials | 使用指南 | 旧 REA s6_tutorials；旧 craft tutorials | 旧证据验证 |
| 12 | https://skillhub.cn/updates | 更新动态 | REA n14b；craft updates-page | 在线落地 404 占位组件 |
| 13 | https://skillhub.cn/about | 关于 | REA n14a；craft about-page | 在线落地 404 占位组件 |
| 14 | https://skillhub.cn/docs/verify-signature | 验签文档 | REA n14c；craft docs-verify-signature | 已渲染验证 |
| 15 | https://skillhub.cn/areas/618 | 618 专区 | craft areas-618；REA 仅 CSR 壳 | craft 渲染；REA 未渲染验证 |
| 16 | https://skillhub.cn/areas/gaokao | 高考专区 | craft areas-gaokao；REA 仅 CSR 壳 | craft 渲染；REA 未渲染验证 |
| 17 | https://skillhub.cn/areas/miniprogram | 小程序专区 | craft areas-miniprogram；REA 仅 CSR 壳 | craft 渲染；REA 未渲染验证 |
| 18 | https://skillhub.cn/areas/featured | 精选专区 | REA n15；craft areas-featured | 已渲染验证 |
| 19 | https://skillhub.cn/hermes | AI 搭子 | REA n11；craft hermes-page | 已渲染验证 |

### 4.2 公开邻接路由登记（非 sitemap 条目或未单独收录）

| 路由 | 用途 | 证据定位 | 验证状态 |
|---|---|---|---|
| /plugins | DSH 插件广场 | 导航常驻；旧证据两工具列表/详情；本轮 craft 390 移动补证 | 已渲染验证 |
| /enterprise/:orgId | 企业详情 | REA n5（org-2orcbd4z）；craft enterprise-detail（org-rwhv0nty / org-bv6b8qcb 404） | 已渲染验证（样本不同） |
| /skills/:namespace/:slug | 技能详情 | 样本 /skills/zcwl/multi-search-engine；REA n13；craft detail-* | 已渲染验证 |
| /soul/:persona | SOUL 人设详情 | 样本 /soul/YYDS；craft soul-persona-detail | 仅 craft 验证 |
| /hermes/soul-test | Soul 性格测试 | REA n7b 登录拦截；craft 未打开 | REA 登录拦截验证 |
| /hermes/soul | 搭子搭配 | REA n7c 登录拦截；craft 未打开 | REA 登录拦截验证 |
| /team-skills | 团队技能 | craft team-skills-gate 整页拦截；bundle 预研入口 | 仅 craft 登录拦截验证 |
| /dashboard/publish | 发布页 | 旧 REA s5；旧 craft guest-publish-gate；游客路由级拦截 | 旧证据验证 |
| /login | 独立登录路由 | 旧证据：直开 404 占位；实际登录为弹窗 | 旧证据验证 |
| /contest/my-entries | 我的参赛作品 | bundle 路径/按钮文案；游客未访问 | 未验证（登录边界） |
| /skills?category=pay-skill&sortBy=score | 付费技能列表 | craft skillpay-pay-skill-list | 仅 craft 验证 |
| https://loopforge.cn/ | LoopForge 外链 | REA n1 开源下拉观察；未跳转 | 仅 REA 外链观察；站内入口无法验证 |

### 4.3 逐行矩阵

| 模块 | 页面 URL | 公开入口 | 流程/动作 | 方法与接口路径 | 公开请求参数 | 响应字段及来源 | 游客状态 | 登录/业务状态 | 证据定位 | 交叉状态 | 限制/待确认 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 首页 | https://www.skillhub.cn/ | 导航直达首页；sitemap 第 1 条 | 首屏渲染（Hero/轮播/榜单/Plugin/企业/专家包横幅/页脚） | GET /（CSR 壳 7429B，运行时渲染） | — | 壳内无业务正文；运行时数据见下方接口；craft MCP capture：47 links / 15 headings / 50 images / 0 forms / 244 outline items | 公开可读 | 游客 auth/me 401；写操作未触发 | REA n0_smoke、n1_nav_desktop_menus、n2_nav_mobile_menu；craft home-nav-footer-1440、home-nav-mobile-390、home-more-dropdown、mcp/home-site-capture | 两者一致 | craft 无响应正文；首屏 3 秒观察窗，未滚动加载后续榜单 |
| 首页 | https://www.skillhub.cn/ | 首页并发读取 | 人气/飙升/企业/插件/分类首屏数据加载 | GET /api/skills?page=1&pageSize=8&sortBy=stars&order=desc；GET /api/v1/showcase/trending；GET /api/v1/enterprises/featured?pageSize=6；GET /api/v1/enterprises/org-{handle}×4；GET /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc；GET /api/skills?page=1&pageSize=1&source=community；GET /api/skills?page=1&pageSize=1&source=enterprise；GET /api/v1/enterprises?page=1&pageSize=1；GET /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified；GET /api/v1/categories；GET /api/skills?page=1&pageSize=24；GET /api/v1/auth/me | page, pageSize, sortBy, order, source, sort, scope, page_size | /api/skills 包装 {code,data:{skills,total},message}（stars total=236301；community total=172927；enterprise total=90122）；plugins {items,page,pageSize,total}；categories {count,items[13]}；auth/me 401 {error:unauthorized}。正文见 REA bodies/n0_smoke__*；showcase/trending 本轮未保留正文（旧 p1_rerun/showcase_trending.json，total=100） | 公开可读 | auth/me 401 | REA bodies n0_smoke__api_skills_*、n0_smoke__api_v1_plugins_*、n0_smoke__api_v1_categories.json、n0_smoke__api_v1_auth_me.json；craft home-nav-footer-1440 outline.json | 仅 REA 支持 | craft 仅留方法/状态/路径轮廓，无响应体；trending 正文依赖旧证据 |
| 站点整体-导航 | https://www.skillhub.cn/ | 顶部常驻导航与下拉 | 桌面导航/更多下拉/开源下拉；移动 390 抽屉 | 页面内控件，无独立业务请求 | — | 桌面主链：/skills?sortBy=score、/enterprise-zone、/skillpay、/plugins、/tutorials；更多下拉：/skillspackage、/soul、/contest；开源下拉外链：GitHub Tencent/LoopForge、https://loopforge.cn/。移动抽屉主链同桌面；更多二级菜单未展开 | 公开可读 | 发布/登录按钮未点击 | REA n1_nav_desktop_menus、n2_nav_mobile_menu（screenshot+dom）；craft home-nav-footer-1440、home-nav-mobile-390、home-more-dropdown（accessibility.json） | 两者一致 | 移动抽屉内更多二级菜单未展开；开源下拉其余条目未逐项展开 |
| 站点整体-路由清单 | https://skillhub.cn/sitemap.xml | robots.txt 声明 Sitemap | 只读抓取 sitemap/robots | GET /sitemap.xml；GET /robots.txt | — | sitemap 19 条 loc（见 §4.1 路由登记）；robots.txt：User-agent *，Disallow: 空，Sitemap 指向 sitemap.xml | 公开可读 | — | REA evidence/network/sitemap.xml、robots.txt；craft evidence/sitemap/sitemap.xml、robots.txt；旧 p0/sitemap.xml | 两者一致 | sitemap 为声明入口；/about、/updates 在线落地 404 组件 |
| 全部技能 | https://www.skillhub.cn/skills | 导航 /skills?sortBy=score；sitemap 第 2 条 | 默认列表加载 | GET /api/skills?page=1&pageSize=24&sortBy=score&order=desc；GET /api/v1/categories；GET /api/v1/auth/me；GET /api/skills?page=1&pageSize=24 | page, pageSize, sortBy, order | {code,data:{skills[24],total=236303},message}；categories {count,items[13]}。正文 REA bodies/n12_skills_list__* | 公开可读 | auth/me 401 | REA n12_skills_list；craft skills-list-default；旧 REA s2_*；旧 craft skills-trending | 两者一致 | 首屏未见分页控件，疑似懒加载；翻页参数未触发 |
| 全部技能 | https://www.skillhub.cn/skills | 列表排序按钮 | 「最近上新」排序切换 | GET /api/skills?page=1&pageSize=24&sortBy=updated_at&order=desc | sortBy=updated_at, order=desc | 同列表包装结构；正文以旧 REA p1/skills_sort_updated_at.json 为准 | 公开可读 | — | craft skills-sort-newest（re1 重试成功）；旧 REA s2_skills_sort_tabs | 两者一致 | 收藏量/近期飙升排序本轮未逐项点击；其余排序参数沿用旧结论 |
| 全部技能 | https://www.skillhub.cn/skills | 列表筛选 button「所有场景分类」 | 分类下拉展开（未提交选择） | 无筛选请求；仅默认列表与 categories 轮廓 | —（category= 未取得） | 下拉含 Pay Skill 等分类选项；选项清单未逐项落盘 | 公开可读 | — | craft skills-filter-category；REA n12b_skills_category（点击超时失败，存档 failures/） | 仅 craft-anything 支持 | 选择具体分类后的 category= 请求未取得；REA 定位/可操作性失败不作为功能不存在证据 |
| 全部技能 | https://www.skillhub.cn/skills?keyword=Excel | 旧 REA 搜索框实测 | 关键词搜索 | GET /api/skills?...&keyword=Excel | keyword | 命中 kunlungrowth/excel 等；正文旧 p1/skills_excel.json | 公开可读 | — | 旧 REA s2b_skills_search；旧 craft skills-trending 未覆盖搜索 | 仅 REA 支持 | 本轮未重跑搜索；搜索参数与结果分页沿用旧证据 |
| 技能详情 | https://www.skillhub.cn/skills/zcwl/multi-search-engine | 列表/推荐卡片链接；旧 s3 同址 | 详情概览段与公开子段加载 | GET /api/v1/skills/multi-search-engine/evaluation?namespace=zcwl；GET /api/v1/contest/info；GET /api/v1/contest/skills/multi-search-engine/joined；GET /api/v1/skills/multi-search-engine/files?version=3.0.4&namespace=zcwl；GET /api/v1/open/skills/multi-search-engine/versions/3.0.4/signature?namespace=zcwl；GET /api/v1/skills/multi-search-engine/token-usage?namespace=zcwl；GET /api/v1/skills/multi-search-engine/recommendations?pageSize=3&namespace=zcwl；GET /api/v1/skills/multi-search-engine/file?path=SKILL.md&version=3.0.4&namespace=zcwl（302） | namespace, version, path, pageSize | evaluation: createdAt/dimensions/skillId/summary/updatedAt/userSummary/versionId；joined: {joined:false, slug}；files: count=4, files[]{path,sha256,size}, namespace, version；signature: content_hash/hash_version/key_id/payload/signature/signed/signed_at；token-usage: available/found/estimated/model/requestId/queryType/updatedAt/usage/referenceNote；recommendations: hasMore/items/namespace/nextCursor/slug/traceId。正文 REA bodies/n13_detail_segments__* | 公开可读 | 收藏/评论写操作未执行；auth/me 401 | REA n13_detail_segments；craft detail-overview-segments、detail-comments-newest、detail-recommendations-refresh；旧 REA s3/s3b/s4/s9；旧 craft detail-* | 两者一致 | craft 无响应正文；雷达图数值未与接口逐项对齐；推荐翻页待确认 |
| 文件树 | https://www.skillhub.cn/skills/zcwl/multi-search-engine（files Tab） | 详情文件 Tab | 文件树加载与单文件预览 | GET /api/v1/skills/multi-search-engine/files?version=3.0.4&namespace=zcwl；GET /api/v1/skills/multi-search-engine/file?path=SKILL.md&version=3.0.4&namespace=zcwl（302 跟随） | version, namespace, path | count=4：SKILL.md(22864B)、references/engines.md(6717B)、references/operators.md(3804B)、scripts/multi_search.py(35694B)；files[]{path,sha256,size}。旧 p1/files.json、file_skill_md_followed.txt | 公开可读 | — | 旧 REA s3b_detail_filetree + p1/files.json；旧 craft detail-files、detail-file-preview；本轮 REA n13 重跑 files 接口 | 两者一致 | 仅打开 SKILL.md 一个文件预览；目录展开/其他文件类型未验证 |
| 评论 | https://www.skillhub.cn/skills/zcwl/multi-search-engine（comments Tab） | 详情评论 Tab | 热门/最新排序切换（只读） | GET /api/v1/skills/multi-search-engine/comments?sort=hot&offset=0&limit=20&namespace=zcwl；GET /api/v1/skills/multi-search-engine/comments?sort=new&limit=20&namespace=zcwl | sort(hot/new), offset, limit, namespace | total=12；parentId/rootId/replies{total,preview}/status=visible/auditStatus=passed/replyCount/likeCount/liked/createdAt/nextCursor。正文旧 p1/comments_hot.json、comments_new.json、p1_rerun/comments_hot.json | 公开可读 | 发表评论触发登录弹窗；无评论 POST/写请求 | 旧 REA s9_comments_latest；旧 craft detail-comments、guest-comment-login；本轮 craft detail-comments-newest | 两者一致 | 响应字段仅 REA 可复核；回复展开/点赞/翻页/图片上传未验证；s9 events 段缺失 |
| 版本历史 | https://www.skillhub.cn/skills/zcwl/multi-search-engine（versions Tab） | 详情版本 Tab | 版本时间线加载 | GET /api/v1/skills/multi-search-engine/versions?namespace=zcwl | namespace | 5 个版本：3.0.4 / 3.0.2 / 3.0.1 / 3.0.0 / 2.1.5；versions[]{version,changelog,createdAt,versionId,securityReports}。旧 p1/versions.json、p1_rerun/versions.json | 公开可读 | — | 旧 REA s3_detail_tabs、s9b_versions_click；旧 craft detail-versions | 两者一致 | 点选历史版本联动失败（s9b 8s 超时），该交互无法验证；craft 无版本正文 |
| 评测报告 | https://www.skillhub.cn/skills/zcwl/multi-search-engine（evaluation Tab） | 详情评测入口 | TRACE 五维雷达图渲染 | GET /api/v1/skills/multi-search-engine/evaluation?namespace=zcwl | namespace | dimensions 五键 trust/reliability/adaptability/convention/effectiveness；items{score(1–5),reason,userReason}；summary/userSummary；综合 4.7/5.0。旧 p1/evaluation.json；本轮 n13 重跑正文 | 公开可读 | — | 旧 REA s3_detail_tabs；旧 craft detail-evaluation；本轮 REA n13 | 两者一致 | SVG 坐标未解析，维度分未与雷达图逐一核对；子项命名以接口为准 |
| DSH 插件 | https://www.skillhub.cn/plugins | 导航「插件」；sitemap 未单列（邻接路由） | 插件列表与分类加载；本轮补 390 移动宽度 | GET /api/v1/plugins?page=1&page_size=24&sort=stars&scope=verified；GET /api/v1/plugins/categories；旧详情 GET /api/v1/plugins/{owner}/{slug} + .../readme(302→COS) | page, page_size, sort, scope | 列表 {items,page,pageSize,total}；详情 avatarUrl/categoryKey/manifest/owner/stars/topics/readme；readme 跟随正文 33167B。旧 p1/plugins_list.json、plugins_categories.json、plugin_detail.json、plugin_readme_followed.json | 公开可读 | — | 旧 REA s6_plugins、s11_plugin_detail；旧 craft plugins-list、plugin-detail；本轮 craft plugins-mobile-390 | 两者一致 | 两工具详情样本不同（非冲突）；移动宽度详情跳转未展开；分类筛选/安装按钮未测 |
| MCP 插件 | https://www.skillhub.cn/mcp | 导航/邻接；sitemap 第 6 条 | MCP 列表与分类加载；本轮补 390 移动宽度 | GET /api/v1/mcp/servers?page=1&pageSize=24&sortBy=updated_at&order=desc；GET /api/v1/mcp/categories；旧详情 GET /api/v1/mcp/servers/{slug} + /readme | page, pageSize, sortBy, order | 列表 {items,page,pageSize,total}（移动轮廓共 27 个 MCP）；详情 name/publisher/publisherType/readme/repoUrl/stats/tags/status；readme 2885B。旧 p1/mcp_list.json、mcp_detail.json、mcp_readme_followed.json | 公开可读 | — | 旧 REA s6_mcp、s10_mcp_detail；旧 craft mcp-list、mcp-detail；本轮 craft mcp-mobile-390 | 两者一致 | 样本不同（非冲突）；MCP 详情移动布局、安装命令复制/客户端选择未展开 |
| 使用指南 | https://www.skillhub.cn/tutorials | 导航「使用指南」；sitemap 第 11 条 | SSR 文档页渲染 | 无独立业务 API；仅导航级 auth/me、categories、/api/skills | — | SSR 46439B；标题结构：CLI/Agent 发布准备→注册实名→API Token→CLI 安装→连接服务→准备并发布→更新→对话发布→FAQ→快捷入口。旧 p0/tutorials.html、p3/*.md/sh | 公开可读 | — | 旧 REA s6_tutorials；旧 craft tutorials；本轮未重跑 | 两者一致 | 页内锚点跳转行为未验证；CLI 命令未在文档外真实执行（硬边界） |
| 专家包 | https://www.skillhub.cn/skillspackage | 「更多」下拉；sitemap 第 4 条 | 专家包列表与详情成员加载 | GET /api/v1/skillsets?page=1&pageSize=200；GET /api/v1/skillsets/{slug}；POST /api/v1/skills/batch（批量取成员，公开读取语义） | page, pageSize | skillsets skillSets[] + total=54；详情字段 + batch 成员。旧 p1/skillsets.json、skillset_detail.json；遗留 packages 端点 total=2 用途待确认 | 公开可读 | — | 旧 REA s6_skillspackage、s12_skillspackage_detail；旧 craft expert-packages、expert-package-detail、expert-package-skills；本轮未重跑 | 两者一致 | batch 请求/响应正文仅 REA 可复核；分类 Tab/搜索过滤/包内步骤编排字段未验证；遗留 packages 端点归属未复核 |
| 登录 | 站内弹窗（收藏/评论触发）；独立 /login 为 404 占位 | 游客点收藏/发表评论触发；n7b 直开 soul-test | 登录弹窗与微信扫码轮廓观察（不扫码、不回调） | GET /api/v1/auth/me（401）；GET /api/v1/auth/wechat/qrcode；GET open.weixin.qq.com/connect/qrconnect（iframe 文档） | 一次性 state/ts 已置 `<redacted>`；appid/scope/redirect_uri 为公开 OAuth 参数，按非敏感信息保留 | qrcode 正文 {authUrl, state}；401 {error:unauthorized}。craft 弹窗节点另见 个人登录/团队登录/微信/手机/Close/协议文案 | 游客 401 | 未登录、未完成扫码、未触发回调；手机验证码/团队登录/GitHub OAuth/实名流程未验证 | 旧 REA s7_login、s4_guest_star、s9_comments_latest；旧 craft guest-comment-login、guest-favorite-login；本轮 REA n7b_soul_test | 两者一致 | 手机/团队 Tab 为 craft 补充观察；登录后会话与回跳链路无法验证；不索要凭据 |
| 发布 | https://www.skillhub.cn/dashboard/publish | 导航「发布 Skill」；SkillPay CTA /dashboard/publish?from=skillpay_cta | 游客访问发布页的路由级拦截 | 无发布业务接口；仅 auth/me、categories、/api/skills 导航依赖 | from=skillpay_cta（公开入口参数） | 拦截块「需要登录才能访问」「该页面需要登录后才能查看，请先登录您的账号」+ 登录/注册按钮 | 登录拦截 | 表单字段/提交接口/审核状态/Pay Skill 上架未验证 | 旧 REA s5_publish_guard；旧 craft guest-publish-gate；本轮未重跑 | 两者一致 | 硬边界：不发布；CLI/Agent 替代发布路径仅文档线索 |
| 企业专区 | https://www.skillhub.cn/enterprise-zone | 导航「企业专区」；sitemap 第 10 条 | 精选/最新入驻/热门技能/行业标签/企业列表加载 | GET /api/v1/enterprises/featured?pageSize=5；GET /api/v1/enterprises/latest?pageSize=6；GET /api/v1/enterprises/hot-skills?pageSize=6；GET /api/v1/enterprises/industry-tags；GET /api/v1/enterprises?sort=downloads&page=1&pageSize=18 | pageSize, sort, page, pageSize | featured items[5] total=7；hot-skills items total=89002；industry-tags items[12]{displayNameEn,displayNameZh,sortOrder,tagKey}；列表 items[18] total=2205。正文 REA bodies/n4_enterprise_zone__*；latest 请求观察窗内未完成，状态/正文未保留 | 公开可读 | 入驻申请未进入；followed 写操作未执行 | REA n4_enterprise_zone；craft enterprise-zone-list；旧 REA s0/s1 首页企业卡片；旧 craft home | 两者一致 | latest 接口待重跑；分页/行业标签/排序筛选未操作；响应字段仅 REA 可复核 |
| 企业专区 | https://www.skillhub.cn/enterprise/org-2orcbd4z（REA 样本）；https://www.skillhub.cn/enterprise/org-rwhv0nty（craft 样本） | 列表/首页企业卡片锚点 | 企业资料、发布者档案、成员技能三段加载 | GET /api/v1/enterprises/{org}；GET /api/v1/enterprises/{org}/publisher-profiles；GET /api/v1/enterprises/{org}/skills?sort=downloads&page=1&pageSize=12 | sort, page, pageSize | 企业资料 description/enterpriseFullName/enterpriseShortName/followed/followersCount/industryTags/isFeatured/logoUrl/name/orgId/publishedSkillCount/totalDownloads/totalStars；publisher-profiles items[1] total=1{displayName,isDefault,logoUrl,publishedSkillCount}。正文 REA bodies/n5_* | 公开可读 | 关注写操作未执行 | REA n5_enterprise_detail；craft enterprise-detail（rwhv0nty 正常；bv6b8qcb 首轮「该企业不存在」） | 两者一致 | 两工具样本不同（非冲突）；仅一个 REA 样本；详情排序/业务大类控件未操作；联系方式/入驻申请未点击 |
| SkillPay | https://www.skillhub.cn/skillpay | 导航「SkillPay」；sitemap 第 3 条；首页特性卡 | 招商/说明落地页渲染 | 页面未加载独立 SkillPay 业务列表接口；仅导航级 auth/me、categories、/api/skills | — | 变现能力/双渠道接入/已入驻企业/接入步骤说明；公开链接 /tutorials#skillpay-overview、/skills?category=pay-skill&sortBy=score、外链合作方站、/dashboard/publish?from=skillpay_cta | 公开可读 | 下单/支付核验/升级 Pay Skill/商户绑定未进入 | REA n6_skillpay；craft skillpay-landing；旧 REA s1_home_cta（导航入口） | 两者一致 | 无商户/成交正文字段；合作方外链未访问 |
| SkillPay | https://www.skillhub.cn/skills?category=pay-skill&sortBy=score | SkillPay 页内「查看更多」锚点 | 付费技能列表（复用全部技能框架） | GET /api/skills?page=1&pageSize=24&sortBy=score&order=desc&category=pay-skill | category=pay-skill, sortBy, order | craft 仅见轮廓；价格/调用量/购买按钮正文字段未取得 | 公开可读 | 购买链路未进入 | craft skillpay-pay-skill-list | 仅 craft-anything 支持 | 字段级需 REA 式正文复核；category=pay-skill 来自全局 categories（首项 key） |
| SOUL 广场 | https://www.skillhub.cn/soul | 「更多」下拉；sitemap 第 5 条 | 人格卡片网格渲染 | 本轮未加载独立 SOUL 列表接口；仅导航级 auth/me、categories、/api/skills | — | 卡片：YYDS 神人/HHHH 幽默者/MIAO 喵之人/OH-NO 哦不人/WHY 疑问者/GRASS 草人/MONK 僧侣/MUM 妈妈/SOLO 独行者/GOOD 好人/MALO 吗喽/FAKE 假面人等（craft 轮廓 16 张）；公开子路由 /hermes/soul-test、/hermes/soul | 列表公开可读 | 测试/搭配入口在子路由触发登录 | REA n7_soul；craft soul-square | 两者一致 | 本轮未观察到独立 persona 列表接口；不得断言前端内嵌；卡片数据来源待确认 |
| SOUL 广场 | https://www.skillhub.cn/soul/YYDS | 广场卡片 button「YYDS・神人 人设详情」 | 人设详情落地 | 详情页仅导航级轮廓；未捕获独立详情接口 | — | 人格风格/人设解读/安装方式（对话安装、Zip 包安装）/可复制提示词；游客可读 | 公开可读 | 「通过对话安装」客户端/登录链路未触发；其余 15 张卡片未逐一打开 | craft soul-persona-detail（re1 重试成功） | 仅 craft-anything 支持 | 无响应正文；人设文案来源接口未定位 |
| 大赛 | https://www.skillhub.cn/contest | 「更多」下拉；sitemap 第 7 条 | 赛季信息/赛程/奖项/赞助/统计/校园热度/参赛技能榜加载 | GET /api/v1/contest/info；GET /api/v1/contest/school/heat?limit=1；GET /api/v1/contest/skills?sort=trasce&page=1&pageSize=9 | limit, sort, page, pageSize | info: name=母校宝藏skill大赛, seasonNumber=3, status=result, stats{entryCount=1432,totalAuthors=1052}, awards/sponsors/startDate/endDate/resultDate/nextSeasonStart/submissionEndDate/contestId；school/heat items[1] total=495；contest/skills items[9] total=1432。正文 REA bodies/n8_contest__* | 公开可读 | 报名/提交/我的作品/投票点赞未触发 | REA n8_contest；craft contest-home（前两轮半壳，re2 成功） | 两者一致 | 排序参数字面量 sort=trasce（前端拼写，接口仍 200），按实测保留；FAQ 折叠未展开 |
| 大赛 | https://www.skillhub.cn/contest/skills | 落地页「查看全部参赛作品」；sitemap 第 8 条 | 参赛作品列表加载 | GET /api/v1/contest/skills?sort=trasce&page=1&pageSize=5；GET /api/v1/contest/info | sort, page, pageSize | data items[5]/page/pageSize/total=1432；条目 category/downloads/iconUrl/joinedAt/name/namespace{canonicalName,displayName,handle,publicSlug}/ownerName/ownerNickname/priority/slug/stars/summary/summaryZh/trasceScore。正文 REA bodies/n9_contest_skills__* | 公开可读 | 投票/提交未触发 | REA n9_contest_skills；craft contest-skills（首轮 503，重试成功） | 两者一致 | 未翻页、未切换排序；票数/状态字段待确认；作品跳转普通技能详情 |
| 大赛 | https://www.skillhub.cn/contest/winners | sitemap 第 9 条；赛季切换默认 season=3 | 荣誉榜加载 | GET /api/v1/contest/seasons；GET /api/v1/contest/info；GET /api/v1/contest/2026-s3/final-awards?season=3 | season | seasons items[3]（s1/s2/s3 均 result）；final-awards data{awardCounts{gold:5,silver:5,bronze:5,sparkle:0}, awards[15], contestId, seasonNumber}；奖项条目 awardName/awardTier/awardedAt/category/contestId/displayName/downloads/iconUrl/namespace/ownerHandle/ownerNickname/seasonNumber/skillSlug/stars/summary/summaryZh。正文 REA bodies/n10_* | 公开可读 | — | REA n10_contest_winners；craft contest-winners | 两者一致 | 历史赛季获奖数据未切换；seasons 接口本页被请求两次 |
| LoopForge | 站内入口未确认；公开外链 https://loopforge.cn/ | REA 桌面「开源」下拉观察到外链；sitemap/导航/页脚/首页 DOM 无站内页面 | 入口发现（未跳转外链） | 未观察到 LoopForge 站内接口；不猜测路由 | — | 外链：GitHub Tencent/LoopForge、https://loopforge.cn/；/hermes 标题为「AI 搭子 - SkillHub」，不是 LoopForge | — | 隐藏路由或登录后入口不在本轮范围 | REA n1_nav_desktop_menus；craft loopforge-discovery（not_found，无请求）；旧 bundle_api_paths 零命中 | 无法验证 | 外链存在性仅 REA DOM 观察；站内列表/详情/接口均无证据；禁止把 /hermes 当作 LoopForge |
| 活动专区 | https://www.skillhub.cn/areas/featured | sitemap 第 18 条 | 精选榜单渲染与成员技能批量读取 | POST /api/v1/skills/batch（公开批量读取语义，非写入） | 请求体不落盘（request_body:false） | {count=10, items[10]{latestVersion, owner, securityReports, skill}, missing=[]}。正文 REA bodies/n15_area_featured__api_v1_skills_batch.json | 公开可读 | — | REA n15_area_featured；craft areas-featured（首轮 503，重试成功） | 两者一致 | 换期规则未验证；其余专区字段以 REA 为准 |
| 活动专区 | https://www.skillhub.cn/areas/618 | sitemap 第 15 条 | 618 购物节专区榜单 | POST /api/v1/skills/batch（craft 轮廓 200） | — | craft 轮廓无正文；REA 侧仅取得 CSR 壳 7429B（未浏览器渲染验证） | craft 渲染公开可读 | — | craft areas-618；REA p0_shells/sweep_index.tsv | 仅 craft-anything 支持 | 活动期结束后是否下线未验证；条目字段无正文证据 |
| 活动专区 | https://www.skillhub.cn/areas/gaokao | sitemap 第 16 条 | 高考查分填报专区榜单 | POST /api/v1/skills/batch（craft 轮廓） | — | craft 轮廓无正文；REA 侧仅 CSR 壳 7429B；首轮 503 重试成功 | craft 渲染公开可读 | — | craft areas-gaokao（re1）；REA sweep_index.tsv | 仅 craft-anything 支持 | 活动期结束后状态未验证；字段无正文证据 |
| 活动专区 | https://www.skillhub.cn/areas/miniprogram | sitemap 第 17 条 | 微信小程序 AI 开发专区榜单 | POST /api/v1/skills/batch（craft 轮廓） | — | craft 轮廓无正文；REA 侧仅 CSR 壳 7432B | craft 渲染公开可读 | — | craft areas-miniprogram；REA sweep_index.tsv | 仅 craft-anything 支持 | 专区内示例技能详情跳转未展开；字段无正文证据 |
| AI 搭子 Hermes | https://www.skillhub.cn/hermes | sitemap 第 19 条；SOUL 子路由挂其下 | 两步装配落地页（选 Soul → 选技能包）；公开速查人格卡 | GET /api/v1/activity/20260415/combinations?page=1&pageSize=1（401） | page, pageSize；活动路径含日期段 20260415 | 401 {error:unauthorized}；正文 REA bodies/n11_hermes__api_v1_activity_*；craft 仅轮廓 | 页面公开；组合推荐需登录 | 组合推荐/盲盒抽取（0/3）/技能包搭配不可见；活动路径有效期待观察 | REA n11_hermes；craft hermes-page | 两者一致 | 页面正文在 craft 轮廓内较薄；抽卡交互未触发；非 LoopForge |
| AI 搭子 Hermes | https://www.skillhub.cn/hermes/soul-test | n7 SOUL 页公开按钮链接 | Soul 性格测试登录拦截直开 | GET /api/v1/activity/20260415/combinations?page=1&pageSize=1（401）；GET /api/v1/auth/wechat/qrcode（200）；微信 qrconnect iframe 文档 | 扫码一次性 state/ts 已脱敏 | 拦截文案「请先登录后再进行 Soul 性格测试」；qrcode {authUrl,state}；combinations 401 | 登录拦截 | 答题提交/匹配结果/盲盒次数与回写未验证 | REA n7b_soul_test（dom+bodies）；craft 未打开该子路由 | 仅 REA 支持 | 未扫码、未完成测试；二维码一次性参数不记录 |
| AI 搭子 Hermes | https://www.skillhub.cn/hermes/soul | n7 SOUL 页公开按钮链接 | 技能包组合推荐与搭配安装登录拦截直开 | GET /api/v1/activity/20260415/combinations?page=1&pageSize=1（401） | page, pageSize | 401 {error:unauthorized}；未出现扫码弹窗 | 登录拦截 | 可选 Soul/技能包列表/组合结果/安装到 Agent 链路未验证 | REA n7c_soul_install；craft 未打开该子路由 | 仅 REA 支持 | 未登录，组合推荐与专家包搭配不可见 |
| 团队技能 | https://www.skillhub.cn/team-skills | bundle 预研导航项；非 sitemap 条目 | 整页登录拦截直开 | GET /api/v1/auth/me（401）；无团队技能数据请求 | — | 拦截文案「需要登录才能访问 该页面需要登录后才能查看，请先登录您的账号 登录/注册」 | 登录拦截 | 团队技能列表/成员/权限/创建团队入口未验证 | craft team-skills-gate；REA 未覆盖该路由 | 仅 craft-anything 支持 | 入口来自 bundle 预研；登录后视角待用户明确确认 |
| 验签文档 | https://www.skillhub.cn/docs/verify-signature | 详情「使用说明」链接；sitemap 第 14 条 | 公开文档页渲染 + 示例签名请求 | GET /api/v1/open/skills/getnote/versions/1.5.7/signature（200） | —（示例固定技能 getnote@1.5.7） | 签名 content_hash/hash_version/key_id/payload/signature/signed/signed_at；正文 REA bodies/n14c_docs_signature__* | 公开可读 | 未在终端实际执行验签命令；公钥获取入口未单独核验 | REA n14c_docs_signature；craft docs-verify-signature | 两者一致 | 文档命令可执行性待受控环境验证 |
| 静态占位 | https://www.skillhub.cn/about | sitemap 第 13 条 | 在线 SPA 落地 page-not-found 占位 | 仅导航级 auth/me、categories、/api/skills；无独立业务接口 | — | SEO title「关于 SkillHub - AI Skills 社区」；正文「? page not found 你访问的页面已不存在或已下线～返回首页」 | 公开（占位） | — | REA n14a_about；craft about-page | 两者一致 | 若后端存在静态关于页，需路由配置/登录态进一步确认 |
| 静态占位 | https://www.skillhub.cn/updates | sitemap 第 12 条 | 在线 SPA 落地 page-not-found 占位 | 仅导航级；无动态列表接口 | — | SEO title「更新动态 - SkillHub」；同 404 占位组件 | 公开（占位） | — | REA n14b_updates；craft updates-page | 两者一致 | 更新动态列表上线后需重测 |
| 邻接路由 | https://www.skillhub.cn/contest/my-entries | bundle 路径/「登录后查看我的参赛作品」按钮 | 未访问（登录边界） | 未取得请求；bundle 路径线索 | — | 无一手字段证据 | 未访问 | 我的参赛作品属登录后视角 | REA n8_contest login_boundary 登记；craft contest-home 边界文案 | 无法验证 | 禁止把 bundle 路径当作已验证接口 |
| 邻接路由 | https://www.skillhub.cn/login | 旧证据直开 | 独立登录路由 404 占位 | 无表单/无 iframe | — | 站内 404 组件；实际登录为弹窗形态 | 公开（占位） | — | 旧 REA s7_login；旧 craft 登录弹窗场景 | 两者一致 | 本轮未重跑；结论沿用旧证据 |

## 5. 工具验证覆盖矩阵

| 整体/模块 | REA 旧场景 | REA 新场景 | craft 旧场景 | craft 新场景 | 截图/DOM | 响应字段来源 | 交叉状态 | 未覆盖缺口 |
|---|---|---|---|---|---|---|---|---|
| 站点整体 | s0_smoke, s1_home_cta, s5_publish_guard, s6_plugins, s6_mcp, s6_skillspackage, s6_tutorials | n0_smoke, n1_nav_desktop_menus, n2_nav_mobile_menu | home | home-nav-footer-1440, home-nav-mobile-390, home-more-dropdown, sitemap-public-routes, mcp/home-site-capture, home-page-states | REA 截图 13/DOM 20；craft 双宽度截图 + accessibility/outline；MCP capture 244 outline items | 响应字段以 REA bodies 为准；craft 仅轮廓 | 两者一致 | 后端语言/数据库/部署形态前端不可观察；企业轮播分页未逐页点开 |
| 首页 | s0_smoke, s1_home_cta | n0_smoke, n1, n2 | home | home-nav-footer-1440, home-nav-mobile-390, home-more-dropdown | REA n0/n1/n2 screenshot+dom；craft outline+截图 | REA p1/p1_rerun 与本轮 bodies | 两者一致 | 轮播自动切换时序、懒加载后续分页未验证；trending 本轮正文未保留 |
| 全部技能 | s2_skills_sort_tabs, s2b_skills_search, s2c_trending_isolated, s2d_trending_from_stars | n12_skills_list, n12b_skills_category(failed) | skills-trending | skills-list-default, skills-filter-category, skills-sort-newest | REA n12 screenshot+dom；craft outline/accessibility | REA p1/skills_*；craft 无正文 | 两者一致 | 分类选择提交参数、分页/无限滚动下一页、视图切换、来源/API Key 筛选未实测 |
| 技能详情 | s3_detail_tabs, s3b_detail_filetree, s4_guest_star, s9_comments_latest | n13_detail_segments | detail-files, detail-file-preview, detail-comments, detail-versions, detail-evaluation, guest-favorite-login | detail-overview-segments, detail-comments-newest, detail-recommendations-refresh | REA n13 screenshot+dom；craft outline/截图 | REA p1 signature/token_usage/recommendations/evaluation/files | 两者一致 | 概述长文目录/折叠、分享海报、安装到本地 Agent 唤起协议；推荐换一换二次请求待复核 |
| 文件树 | s3b_detail_filetree | n13（files 接口重跑） | detail-files, detail-file-preview | — | 旧 craft 树节点 + accessible name 预览 | REA p1/files.json, file_skill_md_followed.txt | 两者一致 | 目录展开/折叠、其余三文件预览、下载与 sha256 校验展示 |
| 评论 | s9_comments_latest | — | detail-comments, guest-comment-login | detail-comments-newest | craft 评论 Tab 节点（输入框/表情/上传 0/9） | REA p1/comments_hot.json, comments_new.json | 两者一致 | 回复展开/发表、点赞、nextCursor 翻页、图片上传；评论写入体与审计回写 |
| 版本历史 | s3_detail_tabs, s9b_versions_click(未验证交互) | — | detail-versions | — | 旧 craft 版本节点 | REA p1/versions.json | 两者一致 | 点选历史版本后文件树/正文联动；旧版本下载包行为 |
| 评测报告 | s3_detail_tabs | n13（evaluation 重跑） | detail-evaluation | — | craft 维度名/分值节点 | REA p1/evaluation.json | 两者一致 | 用户评价 userReason 展示逻辑；评分更新时间口径；SVG 坐标对齐 |
| DSH 插件 | s6_plugins, s11_plugin_detail | — | plugins-list, plugin-detail | plugins-mobile-390 | 本轮 craft 390 宽度截图；旧 craft 详情节点 | REA p1/plugins_list/categories/detail/readme | 两者一致 | 分类筛选交互、安装/下载按钮、GitHub 上游同步字段；移动详情跳转 |
| MCP 插件 | s6_mcp, s10_mcp_detail | — | mcp-list, mcp-detail | mcp-mobile-390 | 本轮 craft 390 宽度截图；分类 chips | REA p1/mcp_list/detail/readme | 两者一致 | 卡片完整字段结构、安装命令复制/客户端选择、分类筛选与分页；移动详情布局 |
| 使用指南 | s6_tutorials | — | tutorials | — | 旧 craft 教程导航/目录节点 | REA p0/tutorials.html, p3/*.md/sh | 两者一致 | 文档导航二级条目与锚点跳转；SkillPay/企业版章节入口；CLI 真实执行 |
| 专家包 | s6_skillspackage, s12_skillspackage_detail | — | expert-packages, expert-package-detail, expert-package-skills | — | 旧 craft 包卡片/步骤节点 | REA p1/skillsets.json, skillset_detail.json | 两者一致 | 分类 Tab、搜索过滤、成员跳转、包内步骤编排；遗留 packages 端点用途 |
| 登录 | s7_login, s4_guest_star, s9_comments_latest | n7b_soul_test | guest-comment-login, guest-favorite-login | team-skills-gate（邻接） | REA n7b DOM；craft 弹窗节点 | REA p1/p1_rerun auth_me.json, qrcode body | 两者一致 | 手机验证码/团队登录/GitHub OAuth/实名流程；登录后用户中心与会话回跳 |
| 发布 | s5_publish_guard | — | guest-publish-gate | — | 旧 craft 拦截节点 | 无发布接口正文（硬边界） | 两者一致 | 表单字段、发布请求体、pending_review 审核链路、Pay Skill 上架；CLI/Agent 替代路径 |
| 企业专区 | s0_smoke, s1_home_cta（仅首页卡片/接口） | n4_enterprise_zone, n5_enterprise_detail | home | enterprise-zone-list, enterprise-detail | REA n4/n5 screenshot+dom；craft outline/截图 | REA bodies/n4_*, n5_* | 两者一致 | latest 接口重跑；分页/行业标签/排序筛选；其余企业样本；入驻表单 |
| SkillPay | s1_home_cta（导航/卡片入口） | n6_skillpay | home | skillpay-landing, skillpay-pay-skill-list | REA n6 screenshot+dom；craft outline | 无商户/成交正文字段；pay-skill 列表字段待 REA 复核 | 两者一致 | 价格/调用量/购买按钮、商户号绑定、成交链路、微信/支付宝渠道；卖家视角 |
| SOUL 广场 | —（旧标无法验证） | n7_soul | — | soul-square, soul-persona-detail | REA n7 screenshot+dom；craft 卡片/详情节点 | 无独立列表接口正文；详情文案无正文 | 两者一致 | persona 数据来源接口；其余 15 卡片；测试问答/搭配结果；对话安装链路 |
| 大赛 | 详情 joined/info 接口（s3/s3b/s4/s9/s9b） | n8_contest, n9_contest_skills, n10_contest_winners | 详情场景附带 joined/info 轮廓 | contest-home, contest-skills, contest-winners | REA n8/n10 screenshot+dom；craft outline/截图 | REA bodies/n8_*, n9_*, n10_* | 两者一致 | 作品翻页/排序枚举/票数字段；历史赛季；报名/我的作品/投票点赞；my-entries 未访问 |
| LoopForge | —（bundle 零命中） | n1（开源下拉外链观察） | — | loopforge-discovery（not_found） | 无站内页面截图 | 无接口正文 | 无法验证 | 站内入口、列表/详情/接口；需官方链接或登录后导航证据；不得将 /hermes 视作 LoopForge |
| 活动专区 | — | n15_area_featured（+ shell sweep 三路由） | — | areas-featured, areas-618, areas-gaokao, areas-miniprogram | REA n15 screenshot+dom；craft 四专区 outline | 仅 featured batch 正文（REA）；其余三专区无正文 | 两者一致 | 618/gaokao/miniprogram 字段级复核；专区换期/下线规则；示例技能详情跳转 |
| AI 搭子 Hermes | — | n11_hermes, n7b_soul_test, n7c_soul_install | — | hermes-page | REA n11/n7b/n7c dom；craft outline | REA combinations 401 body；qrcode body | 两者一致 | 组合推荐/盲盒/搭配结果；活动路径有效期；soul-test/soul 子路由 craft 未覆盖 |
| 团队技能 | — | — | — | team-skills-gate | craft 拦截页节点 | 无团队数据正文 | 仅 craft-anything 支持 | 团队技能列表/成员/权限/创建团队；需登录后确认 |
| 静态文档/占位 | — | n14a_about, n14b_updates, n14c_docs_signature | — | about-page, updates-page, docs-verify-signature, static-pages-combined(过渡) | REA DOM（about/updates 无截图）；craft outline/截图 | REA n14c signature body | 两者一致 | about/updates 是否路由下线；验签命令可执行性；公钥接口路径 |

## 6. 异常、冲突与不可验证项

### 6.1 真正冲突

本轮在同一对象、相近时点、同一口径下**未发现两工具直接证据不兼容的真冲突**；矩阵中「存在冲突」计数为 0。下列条目均为工具粒度/时序差异或单工具异常，不记冲突。

### 6.2 工具粒度与时序差异（非冲突）

- **列表普通请求轮廓差异**：craft 在 /skills 记录到普通无 sortBy 的 `/api/skills?page=1&pageSize=24`，REA 隔离场景未观察到同类新列表请求；两者均无 `sortBy=trending` 透传，共同结论一致于「不得透传 trending」；额外请求是否出现属观察粒度差异，待确认。
- **craft 状态缺失**：部分 GET 状态记为 None（轮廓记录不完整），不代表接口失败或不存在。
- **样本不同**：插件详情 REA 与 craft 样本不同；企业详情两工具样本不同；MCP 详情样本不同——样本差异非冲突。
- **首轮失败/重试**：craft 3 个 CDP 快照过期、4 个瞬时 503、4 个半壳均重试区分并保留首轮记录；REA 6 个存档失败尝试与 n12b 超时保留在 failures/。

### 6.3 入口未确认 / 登录阻断 / 工具无正文 / 动态变化登记

- **LoopForge 站内入口**：仅 REA 观察到开源下拉外链；站内页面/接口零证据，状态 **无法验证**；`/hermes` 不是 LoopForge。
- **SOUL 列表接口**：两工具本轮均未观察到独立 persona 列表接口；只能写「本轮未观察到」，不能断言前端内嵌。
- **about / updates**：sitemap 收录但在线 SPA 落地 404 占位组件；是否路由下线需后端配置确认。
- **企业 latest 接口**：REA 观察窗内 request-unfinished，状态/正文未保留。
- **推荐换一换**：craft 点击成功但未捕获第二次推荐请求，可能本地轮换或轮廓遗漏。
- **活动专区时效**：618/gaokao/miniprogram 活动期结束后是否下线未验证；Hermes 活动路径含日期段 20260415，有效期待观察。
- **craft 无响应正文**：所有字段级结论以 REA bodies/p1/p1_rerun 为准；craft 轮廓不支撑字段断言。

### 6.4 登录协作表（本轮未继续登录后操作）

下列入口本轮停在游客/拦截状态；若用户手动登录并明确确认，方可在对应范围内验证，且仍不执行破坏性/越权操作。

| 入口 URL | 已观察边界 | 手动登录并确认后拟验证范围 | 状态 |
|---|---|---|---|
| https://www.skillhub.cn/hermes/soul-test | REA n7b：拦截文案「请先登录后再进行 Soul 性格测试」；auth/wechat/qrcode 200 + 微信扫码 iframe；combinations 401；无测试提交写请求 | 性格测试答题提交、SOUL 匹配结果、盲盒抽取次数（0/3）与结果回写 | 无法验证 |
| https://www.skillhub.cn/hermes/soul | REA n7c：组合推荐 combinations 401 {error:unauthorized}；未出现扫码弹窗；搭配/安装动作未执行 | 可选 Soul/技能包列表、组合推荐结果、安装到 Agent 链路 | 无法验证 |
| https://www.skillhub.cn/hermes | REA n11 / craft hermes-page：页面公开；combinations 组合推荐 401；抽卡交互未触发 | 组合推荐、盲盒抽取、技能包搭配；活动路径有效期 | 无法验证 |
| https://www.skillhub.cn/team-skills | craft team-skills-gate：整页拦截「需要登录才能访问」；未加载团队技能数据；auth/me 401 | 团队技能列表、成员/权限、创建团队入口 | 无法验证 |
| https://www.skillhub.cn/skillpay（商户/成交视角） | REA n6 / craft skillpay-landing：公开招商说明页；无独立业务列表接口；CTA /dashboard/publish?from=skillpay_cta；下单/支付未进入 | Pay Skill 列表筛选、商户号绑定、成交链路（登录/业务写范围） | 无法验证 |
| https://www.skillhub.cn/contest（我的参赛 / 投稿） | REA n8 / craft contest-home：「登录后查看我的参赛作品」对应 bundle 路径 contest/my-entries，游客未访问；「发布参赛 Skill」跳发布流程未执行 | 报名提交、我的参赛作品、投票/点赞状态 | 无法验证 |
| 详情页收藏 / 发表评论（旧证据入口） | 旧 REA s4/s9 与旧 craft guest-*-login：触发微信扫码登录弹窗；网络记录无收藏/评论 POST | 收藏状态回写、评论发表/回复/点赞；个人收藏列表 | 无法验证 |
| https://www.skillhub.cn/dashboard/publish | 旧 REA s5 / 旧 craft guest-publish-gate：游客路由级拦截；无发布业务接口 | 发布表单字段、提交接口、pending_review 审核链路、Pay Skill 上架 | 无法验证 |

## 7. 结论与后续验证优先级

### 7.1 公开证据可支持的站点行为

- 技能/插件/MCP/专家包/企业/大赛/活动专区/SOUL 卡面/指南/验签文档在游客态的公开可读结构、导航入口与公开接口轮廓；游客 401 与各登录拦截信号；公开响应包装形态与已落盘字段。
- 不支持的结论：后端语言/数据库/部署架构、登录后业务数据、支付与商户链路、未观察到接口的字段含义。

### 7.2 待确认项优先级（按整站理解价值排序，不扩写为实施工作量）

1. 登录后协作验证：团队技能、大赛我的参赛/投稿、收藏/评论回写、发布审核、SkillPay 卖家与成交（需用户手动登录并明确确认）。
2. 字段级复核：企业/SOUL/大赛/活动专区列表与详情响应体（需 REA 式正文抓取）；618/gaokao/miniprogram 条目字段。
3. 列表交互补证：分类选择提交、来源/API Key 筛选、分页/懒加载参数、视图切换；大赛作品翻页/排序/票数字段；历史赛季。
4. 入口追踪：LoopForge 官方链接或登录后导航；SOUL persona 数据来源；about/updates 路由下线情况。
5. 细节交互：版本点选联动、推荐换一换二次请求、文件树其余文件、MCP/插件移动详情、指南锚点跳转。

## 附录

### A. 本轮 REA 场景索引与原始输出

- 索引：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/scenario-index.json`；运行汇总：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/run-summary.md`；清单：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/MANIFEST.md`；证据 zip：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/rea-evidence-6.10.1.zip`（285 条目）。
- 场景状态：success 15（n0、n1、n2、n4、n5、n6、n7、n8、n9、n10、n11、n12、n13、n14c、n15）；login_blocked 2（n7b、n7c）；not_found 2（n14a、n14b）；failed 1（n12b）；存档失败 6（n0 strictmode、n7 strictmode、n8 strictmode、n14 invalid goto、n14 dupe stepid、n12b click timeout 存档）。
- 证据目录：`evidence/scenarios/`、`evidence/results/`（含 `failures/`、`run_codes.tsv`）、`evidence/screenshots/`、`evidence/network/dom/`、`evidence/network/bodies/`（130）、`evidence/network/p0_shells/`、`evidence/raw/`、`evidence/extracted-summary.json`。

### B. 本轮 craft 场景索引与原始输出

- 索引：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/scenario-index.json`；运行汇总：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/run-summary.md`；README：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/README.md`；环境：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/runtime-environment.txt`；清单：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/evidence-manifest.json`；证据 zip：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/craft-site-expansion-evidence.zip`（418 条目）。
- 场景状态：场景级 success 28、login_blocked 1（team-skills-gate）、not_found 3（about-page、updates-page、loopforge-discovery）；运行级成功 28 / 步骤失败 3 / 503 4 / 半壳 4。
- 证据目录：`scenarios/`（43 个 result.json + input/check/stderr）、`evidence/<场景>/<运行>/`、`mcp/`、`evidence/sitemap/`、`scripts/`。

### C. 既有 REA/craft 证据映射

- 旧 REA 21 场景索引与字段定位：`/home/user/.doubao/agent_mode/workspace/.sessions/38455844138396418/agents/s_000VwZHm36s/artifacts/legacy-evidence-map.md`（及 `.json`）。
- 旧 REA 报告：飞书文件 `APMHbBaamoyb1yxktq3caZYSn1d`；旧 REA 证据包：飞书文件 `YPicb4NgMot1MDxlAawcPjjjnob`；本地副本 `rea/reference-old/`。
- 旧 craft 18/18 + 首页 MCP：本地索引 `/home/user/Doubao/chats/38455844138396418/craft-verification/craft-verification-summary.json`；说明同目录 README.md；旧证据包飞书文件 `B8ImbS3wxodO2hx2r0McxN8Gnrg`（sha256 `b5553f75…8286`）。
- 原始调研（仅线索）：飞书文件 `Ax8ZbhdKgo3DxBx38XzcgYLCnFe`，不作本轮实证。

### D. 失败与修复记录

- REA：strict mode 多元素触发已统一用 `#app`；goto 必须带 `wait_until`；同场景 step_id 须唯一；分类控件改待办 role=combobox/父级 trigger 重试。
- craft：CLI 命令间不共享页面，持续 open/capture/states 必须同一会话；MCP open 仅传 schema 字段；walkthrough 需 script 包装；DOM/源码读取需 Deep mode；详情控件角色是 button；文件树需等待渲染与完整 accessible name。
- 瞬时 503/半壳：区分首轮失败与重试结果，失败证据保留，不计成功。

### E. 证据包文件清单与校验值

- REA zip 285 条目；craft manifest 登记 417 条、zip 418 条目（manifest 自身计入）；逐条 sha256 见 `craft/evidence-manifest.json`。
- 本报告配套机器可读矩阵：`cross-tool-matrix.json`；证据定位索引：`report-evidence-index.md`。
