# SkillHub 复刻目标证据基线（target-evidence-baseline）

- 目标站点：`https://www.skillhub.cn/（skillhub.cn / www.skillhub.cn；API 实测落在 api.skillhub.cn）`
- 生成日期：2026-11-24；基线用途：为 AI-HUB-PORTAL 复刻提供只基于既有证据材料的目标能力基线：目标能力、页面/接口/字段/状态、证据出处、观察状态、必须满足的验收点与不能当作事实的限制。不访问或修改业务代码。
- 证据边界：游客态公开只读 + 附着同一已登录浏览器标签的只读观察 + 用户一次性强授权后范围内可逆写操作；高风险/禁止分支在边界停止；未绕过鉴权与付费墙；公开前端证据不证明后端内部实现。
- 原始证据根（1399 设备）：`D:\workspace\AI-HUB-PORTAL\docs\analysis\skillhub-replication-plan-20261124-v1\evidence`
- 本机同步根：`/home/user/Doubao/chats/38455844138396418/`

## 1. 证据来源（必须完整利用的四份核心材料）

| ID | 角色 | 原始路径 | 同步路径 | 章节 |
|---|---|---|---|---|
| main-report | 主报告（双工具逆向分析 + 登录轮次 + 写测试对照） | `SkillHub整站_REA与craft-anything双工具逆向分析报告.md` | `/home/user/Doubao/chats/38455844138396418/SkillHub整站_REA与craft-anything双工具逆向分析报告.md` | §0 摘要与边界；§3.1–3.21 模块分项；§4.1–4.4.2 路由/页面/登录轮次/预检/写测试矩阵；§5 覆盖矩阵；§6 异常与不可验证项；§7 结论与最终未验证清单；附录 A–F |
| evidence-index | 证据定位索引（场景 ID、DOM/截图/响应正文/网络路径索引） | `SkillHub整站_证据定位索引.md` | `/home/user/Doubao/chats/38455844138396418/SkillHub整站_证据定位索引.md` | §1 站点整体；§2 模块-场景对照；§3 登录轮次 S01–S07f；§4 预检 P01–P06；§5 写测试 W01–W09；§6 排除登记 |
| cross-matrix | 双工具交叉验证矩阵（机器可读 JSON） | `SkillHub整站_双工具交叉验证矩阵.json` | `/home/user/Doubao/chats/38455844138396418/SkillHub整站_双工具交叉验证矩阵.json` | modules(21)；page_matrix(39)；login_collaboration(7)；browser_use_round(24)；test_skill_preflight(6)；authorized_write_tests(9)；counts；excluded_modules(2) |
| blackbox-list | 后端黑盒清单（BL 基线 / IF 接口 / DE 实体 / SD 部署 / EX 横切 / UK 未知，A/B/C 判定） | `site-reverse-expansion\deliverables\SkillHub目标站后端关键情况结构化清单.md` | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/deliverables/SkillHub目标站后端关键情况结构化清单.md` | §1 范围与观察手段；§2 候选清单口径；§3 IF；§4 DE；§5 SD；§6 EX；§7 UK；§8 不得写成事实的推断 |
| risk-report | 代码审计与迁移验收风险终版（佐证契约口径与未验证前提；本地源码快照，不作为目标站运行证据） | `final-report\deliverables\AI-HUB-PORTAL_SkillHub复刻_代码审计与迁移验收风险终版.md` | `/home/user/Doubao/chats/38455844138396418/final-report/deliverables/AI-HUB-PORTAL_SkillHub复刻_代码审计与迁移验收风险终版.md` | §2.2 目标站已实证架构与契约；§4.2 横切基线；§7.2 不能声称已完成的运行验证；§7.3 目标站仍未验证的交互 |

### 1.1 解包证据根

- **browser_use_logged_in**：site-reverse-expansion/logged-in-browser/evidence/（scenario-index.json、run-summary.md、api-network-summary.md、dom/、screenshots/、write-test-results.json、write-scenarios.json、preflight-*、excluded/EXCLUDED.md）
- **rea**：site-reverse-expansion/rea/（scenario-index.json、run-summary.md、MANIFEST.md、evidence/results/、evidence/network/bodies/ 130 份、screenshots/、dom/、failures/）
- **craft**：site-reverse-expansion/craft/（scenario-index.json、evidence-manifest.json、scenarios/ 43 运行文件、evidence/<场景>/<运行>/、mcp/）
- **legacy_craft**：craft-verification/craft-verification-summary.json（旧 18/18 walkthrough + 首页 MCP 会话索引）
- **legacy_rea**：site-reverse-expansion/rea/reference-old/（旧 21 场景本地副本）

## 2. 状态口径

- `observed`：已观察：页面/接口/字段在证据中直接可见（已渲染 DOM 或留存响应正文）
- `partial`：部分观察：结构/入口/空态已见，但写分支、响应正文、翻页或结果链路未验证
- `inferred`：推断：仅 bundle 线索、导航轮廓或旧证据转述，未在本轮实证
- `unverified`：未验证：未执行、证据不足或会话外 401，不得作为目标站已证实事实

- 双工具交叉状态取值：两者一致、仅 REA 支持、仅 craft-anything 支持、存在冲突、无法验证
- 脱敏规则：账号句柄 user_<REDACTED>、GitHub 绑定 gh_<REDACTED>、企业标识 org-<REDACTED>、其他用户/企业 ID 与 ownerId/命名空间/时间戳以 <ID>/<REDACTED> 代替；不记录 Cookie/Token/localStorage/密码/密钥值/实名 PII/通知私密正文/企业全称；遥测 uin 已掩码；二维码一次性 state/ts 已置 <redacted>。

## 3. 范围排除（不列待办）

- **X01 SkillPay**：用户完全排除：商户/价格/订单/结算/绑卡/支付/下单链路一律不纳入基线，不列待办；历史只读触碰隔离于 excluded/EXCLUDED.md，仅留痕。
- **X02 LoopForge**：用户完全排除：站内入口、页面、接口均不追踪；本轮零访问；不得把 /hermes 或任何活动专区误记为 LoopForge。

- 本轮禁止动作：退出登录、换绑手机/微信、修改实名、解绑 GitHub/身份、注销账号、支付或资金操作、本机 Agent 安装、大赛投稿/投票、SkillPay 任何访问、LoopForge 任何访问
- 第二账号策略：跨用户通知、审核端控制台、其他角色视角单账号不可见；不申请第二账号，相关视角保持未验证。

## 4. 横切主题覆盖索引

| 主题 | 模块 | 说明 |
|---|---|---|
| 游客与登录 | M01, M02, M13, M22 | 游客公开只读；登录弹窗/401/拦截信号；登录态只读轮廓。 |
| 搜索 / 筛选 / 分页 | M03 | keyword/source/category/API Key 筛选、排序页签、滚动加载 page=2；深组合与深翻页未验证。 |
| 详情五 Tab | M04, M05, M06, M07, M08 | 概述 / 文件 / 评论 / 版本历史 / 评测报告。 |
| 发布与审核 | M14 | 游客拦截；表单字段约束；W01 已发布；上传端点与审核链路未验证。 |
| 权限与账号 | M13, M20, M22 | 登录边界、团队技能未验证、实名/密钥/设置/绑定轮廓；写回未执行。 |
| 评论 / 回复 / 收藏 / 关注 / 通知 / API 密钥 | M06, M15, M22 | W02 收藏往返还原；W03 关注往返还原；W04 评论未发；W05 无通知；W09 密钥未创建。 |
| 企业 / Plugin / 专家包 / 大赛 | M15, M09, M10, M12, M17 | 企业专区与主页；DSH 插件；MCP 插件；专家包；大赛三页与荣誉榜。 |
| SOUL / Hermes | M16, M19 | 广场 16 卡；测试 15 题；W06 已提交持久化未验证；W07 盲盒未发请求；W08 未保存组合/未安装。 |
| 部署与后端黑盒边界 | M23, M21 | CSR/SSR 轮廓、双 wire 风格；后端语言/DB/部署/鉴权/存储/审核均未验证。 |

## 5. 模块基线

### M01 站点整体、导航与路由登记

- **覆盖主题**：游客与登录 / 站点骨架
- **目标能力**：顶部常驻导航（桌面 + 移动抽屉）、下拉菜单、sitemap/robots 路由登记；双宽度入口一致。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `https://skillhub.cn/` | 首页 CSR 壳（约 7.4 KB，HTTP 200，运行时渲染） | `observed` |
| `/sitemap.xml` | 19 条 loc 路由登记 | `observed` |
| `/robots.txt` | User-agent *；Disallow 空；Sitemap 指向 sitemap.xml | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/sitemap.xml` | — | 19 条 loc | `observed` | REA n0；craft sitemap-public-routes |
| GET | `/robots.txt` | — | Disallow 空；Sitemap 指针 | `observed` | REA/craft 同步抓取 |

**导航已观察**

- 桌面主链 /skills?sortBy=score、/enterprise-zone、/plugins、/tutorials；更多下拉 /skillspackage、/soul、/contest；移动 390 抽屉主链同桌面；开源下拉外链 GitHub Tencent/LoopForge（LoopForge 属 X02 排除，不追踪）。

**证据出处**

- [REA 场景] n0_smoke, n1_nav_desktop_menus, n2_nav_mobile_menu — `rea/scenario-index.json`
- [craft 场景] home-nav-footer-1440, home-nav-mobile-390, home-more-dropdown, sitemap-public-routes, home-page-states — `craft/scenario-index.json`
- [矩阵] modules[站点整体]；page_matrix[站点整体-导航/路由清单] — `SkillHub整站_双工具交叉验证矩阵.json`

**复刻必须满足的验收点**

- 复刻需提供与目标一致的顶部导航与移动抽屉入口分组（技能、企业专区、插件、指南、专家包、SOUL、大赛）。
- sitemap/robots 可访问；路由清单以 §4.1 登记的 19 条为参考基线。

**不能当作事实的限制**

- 后端语言/数据库/部署形态前端不可观察，不得据此推断目标技术栈。
- 移动抽屉内更多二级菜单未展开；开源下拉其余条目未逐项展开。
- 企业轮播分页未逐页点开。

### M02 首页

- **覆盖主题**：游客与登录 / 首页公开区块
- **目标能力**：首屏 Hero/轮播/榜单/Plugin/企业/专家包横幅/页脚；并发读取首页各区块公开数据。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `https://www.skillhub.cn/` | 首页 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/skills?page=1&pageSize=8&sortBy=stars&order=desc` | page,pageSize,sortBy,order | {code,data:{skills,total},message}；stars total=236301（时点样本） | `observed` | REA bodies/n0_smoke__api_skills_* |
| GET | `/api/v1/showcase/trending` | — | 本轮未保留正文；旧 p1_rerun/showcase_trending.json total=100 | `partial` | REA n0；旧证据 p1_rerun |
| GET | `/api/v1/enterprises/featured?pageSize=6` | pageSize | 精选企业卡片 | `observed` | REA bodies |
| GET | `/api/skills?page=1&pageSize=3&sortBy=downloads&order=desc` | sortBy,order | 下载榜卡片 | `observed` | REA bodies |
| GET | `/api/skills?page=1&pageSize=1&source=community` | source | community total=172927（仅 scenario-index 摘要，非该 body 正文） | `partial` | REA scenario-index |
| GET | `/api/skills?page=1&pageSize=1&source=enterprise` | source | enterprise total=90122（有正文） | `observed` | REA bodies |
| GET | `/api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified` | page,page_size,sort,scope | {items,page,pageSize,total} | `observed` | REA bodies |
| GET | `/api/v1/categories` | — | {count,items[13]} | `observed` | REA bodies |
| GET | `/api/v1/auth/me` | — | 401 {error:unauthorized} | `observed` | REA bodies 游客态 |

**证据出处**

- [REA 场景] n0_smoke, n1_nav_desktop_menus, n2_nav_mobile_menu — `rea/evidence/network/bodies/`
- [craft 场景] home-nav-footer-1440 outline.json；mcp/home-site-capture 47 links/15 headings/50 images/0 forms/244 outline items — `craft/evidence/`
- [登录轮次] S01 首页/导航：登录态头部通知铃铛 + 用户菜单 — `logged-in-browser/evidence/scenario-index.json`

**复刻必须满足的验收点**

- 首屏公开区块（Hero、轮播、人气/飙升榜、企业、Plugin、分类、页脚）结构可在游客态渲染。
- 技能列表走 /api/skills 包装形态；插件走 /api/v1/* 直返业务对象形态（两种 wire 风格见 M23）。

**不能当作事实的限制**

- 轮播自动切换时序、懒加载后续分页未验证；首屏 3 秒观察窗，未滚动加载后续榜单。
- showcase/trending 正文本轮未保留；community total 仅索引摘要，不得当作该接口正文字段。
- 列表 total 数值为游客态时点样本，不是内部导入目标，也不保证未来不变。

### M03 全部技能：搜索 / 筛选 / 排序 / 分页

- **覆盖主题**：搜索筛选分页
- **目标能力**：技能列表排序页签、来源/分类/API Key 筛选、关键词搜索、列表/卡片视图、滚动分页。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/skills` | 全部技能列表 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/skills?page=1&pageSize=24&sortBy=score&order=desc` | page,pageSize,sortBy,order | {code,data:{skills[24],total},message}；本轮 total=236303（时点样本） | `observed` | REA n12 bodies；S04a |
| GET | `/api/skills?page=1&pageSize=24&sortBy=updated_at&order=desc` | sortBy=updated_at | 同列表包装结构 | `observed` | 旧 REA p1/skills_sort_updated_at.json；craft skills-sort-newest |
| GET | `/api/skills?…&keyword=Excel` | keyword | 命中 kunlungrowth/excel 等（旧证据 p1/skills_excel.json） | `inferred` | 旧 REA s2b_skills_search；本轮未重跑 |
| GET | `/api/v1/categories` | — | 分类选项 | `observed` | REA/S04a |

**页面已观察结构**

- 排序页签 全部 / 近期飙升 / 收藏量 / 最近上新；来源 所有来源 / ClawHub / SkillHub；场景分类下拉；API Key 不限 / 需要 API Key / 无需 API Key；搜索框「搜索技能名称、描述或关键词…」；列表/卡片视图切换；接口滚动加载第二页 page=2，未见独立页码器。卡片字段：标题、已认证标识、分类、描述、收藏数、下载数、来源标签、需配置 Key 标识。

**排序已验证口径**

- 合法 sortBy 值：updated_at / downloads / stars / installs / score；trending、newest 返回 400（报错文案将 installs 误拼为 instals，但 sortBy=installs 实测 200）。URL 可写 sortBy=trending，但列表 API 不接受；首页真正热榜来自 /api/v1/showcase/trending，不得把 trending 透传给列表 API。口径佐证：risk-report §2.2。

**证据出处**

- [REA 场景] n12_skills_list（success）；n12b_skills_category（failed，点击超时存档 failures/） — `rea/scenario-index.json`
- [craft 场景] skills-list-default, skills-filter-category, skills-sort-newest — `craft/scenario-index.json`
- [登录轮次] S04a 技能列表筛选分页 — `logged-in-browser/evidence/dom/S04-skill-detail.md；api-network-summary.md §4`

**复刻必须满足的验收点**

- 列表 24 条/页、滚动加载 page=2；排序参数合法值与 400 拒绝口径以证据为准。
- 搜索 keyword、来源 source、分类 category、API Key 筛选、视图切换控件在页面可见。

**不能当作事实的限制**

- 深筛选组合提交、深翻页参数未触发；分类选项清单未逐项落盘；选择具体分类后的 category= 请求未取得。
- 收藏量/近期飙升排序本轮未逐项点击；视图切换请求未实测。
- REA n12b 定位/可操作性失败不作为功能不存在证据。

### M04 技能详情 · 概述

- **覆盖主题**：详情五 Tab（概述）
- **目标能力**：详情头部元信息、Markdown 概述文档、安装提示词/Zip/本地 Agent 入口、侧栏指标与相关推荐。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/skills/:namespace/:slug` | 技能详情（样本 zcwl/multi-search-engine；登录轮次样本作者脱敏） | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/skills/<slug>/recommendations?pageSize=3&namespace=` | pageSize,namespace | hasMore/items/namespace/nextCursor/slug/traceId；items[category,displayName,downloads,homepage,iconUrl,namespace{canonicalName,displayName,handle,publicSlug},ownerHandle,slug,stars,stars,summary,summaryZh] | `observed` | REA n13 bodies；api-network-summary.md §6 |
| GET | `/api/v1/skills/<slug>/token-usage?namespace=` | namespace | available/found/estimated/model/requestId/queryType/updatedAt/usage/referenceNote | `observed` | REA n13 bodies |
| GET | `/api/v1/skills/<slug>/starred?namespace=` | namespace | 收藏状态（写操作为对应 POST，未在只读轮触发） | `observed` | api-network-summary.md §6 |

**页面已观察结构**

- 面包屑 返回/技能/<slug>；头部 图标、标题、分享海报、坐标 @<ns>/<slug>、AI 评分（如 4.6 优秀）、安全标识、认证企业/作者链接、描述、标签、更新时间、版本号（如 v1.2.4）。概述：Markdown 文档；安装说明区 安装提示词 + 复制 prompt；下载 Zip 包安装；安装到本地 Agent（支持 WorkBuddy）；收藏按钮（未点击）。侧栏：tokens 预估消耗（含 Token 预估说明）、下载次数、收藏次数、AI 评分 x/5、作者链接。

**证据出处**

- [REA 场景] n13_detail_segments — `rea/evidence/results/n13_detail_segments_result.json`
- [craft 场景] detail-overview-segments, detail-recommendations-refresh — `craft/scenarios/`
- [登录轮次] S04b 技能详情 — `logged-in-browser/evidence/dom/S04-skill-detail.md`

**复刻必须满足的验收点**

- 详情头部展示评分、安全标识、认证作者/企业、标签、版本号；概述文档与安装入口可见。
- 侧栏指标（tokens 预估、下载、收藏、评分）与相关推荐组合区可渲染。

**不能当作事实的限制**

- 概述长文目录/折叠、分享海报、安装到本地 Agent 唤起协议未验证。
- 推荐换一换二次请求待复核（craft 点击成功但未捕获第二次推荐请求，可能本地轮换或轮廓遗漏）。

### M05 技能详情 · 文件树

- **覆盖主题**：详情五 Tab（文件）
- **目标能力**：文件树清单（path/size/sha256）与单文件 Markdown 预览。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/skills/:namespace/:slug（文件 Tab）` | 文件树 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/skills/<slug>/files?version=&namespace=` | version,namespace | count, files[]{path,sha256,size}, namespace, version；样本 count=4：SKILL.md(22864B)、references/engines.md(6717B)、references/operators.md(3804B)、scripts/multi_search.py(35694B) | `observed` | 旧 p1/files.json；REA n13 重跑 |
| GET | `/api/v1/skills/<slug>/file?path=&version=&namespace=` | path,version,namespace | 单文件 Markdown 预览（302 跟随） | `observed` | 旧 p1/file_skill_md_followed.txt；craft detail-file-preview 7/7 步成功 |

**页面已观察结构**

- S04 样本 共 72 个文件；文件树（文件夹 / SKILL.md 及大小）。

**证据出处**

- [REA 场景] n13_detail_segments（files 接口重跑）；旧 s3b_detail_filetree — `rea/evidence/network/bodies/`
- [craft 场景] detail-files, detail-file-preview, detail-overview-segments — `craft/evidence/`

**复刻必须满足的验收点**

- 文件清单含 path/size/sha256；单文件 Markdown 可预览并返回文件树上下文。

**不能当作事实的限制**

- 仅打开 SKILL.md 一个文件预览；目录展开/折叠、其余文件类型未验证。
- 下载与 sha256 校验展示、旧版本下载包行为未验证。

### M06 技能详情 · 评论

- **覆盖主题**：评论/回复
- **目标能力**：评论两层结构（父评论 + 嵌套回复）、热门/最新排序、评论输入区控件；写链路未验证。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/skills/:namespace/:slug（评论 Tab）` | 评论区 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/skills/<slug>/comments?sort=hot&offset=0&limit=20&namespace=` | sort,offset,limit,namespace | total=12；parentId/rootId/replies{total,preview}/status=visible/auditStatus=passed/replyCount/likeCount/liked/createdAt/nextCursor | `observed` | 旧 p1/comments_hot.json；REA n13 |
| GET | `/api/v1/skills/<slug>/comments?sort=new&limit=20&namespace=` | sort,limit,namespace | 同结构 | `observed` | 旧 p1/comments_new.json；craft detail-comments-newest |

**页面已观察结构**

- 输入区：与 <作者> 一起讨论这个 Skill；字数 0/500；表情按钮；上传图片 (0/9)；发表评论（未填写、未提交）。排序 热门/最新。条目：头像首字母、展示名、@ 句柄、正文、点赞数按钮、回复按钮、嵌套回复、加载更多回复。既有评论项仅见 点赞/回复，未观察到 删除 入口。

**写状态**

- W04 跳过未验证：无评论 POST；评论发表/回复/点赞/图片上传链路 UNVERIFIED。

**证据出处**

- [REA 场景] 旧 s9_comments_latest；n13 附带 — `rea/reference-old/；p1/comments_*.json`
- [craft 场景] detail-comments, detail-comments-newest, guest-comment-login — `craft/evidence/`
- [写测试] W04 — `logged-in-browser/evidence/write-test-results.json#W04`

**复刻必须满足的验收点**

- 评论列表两层结构、热门/最新排序、分页游标 nextCursor 可按字段轮廓渲染。
- 输入区 500 字、表情、图片 0/9 控件可见；游客触发登录弹窗。

**不能当作事实的限制**

- 评论发表/回复/点赞/图片上传、评论写入体与审计回写未验证。
- 作者自删能力（管理控制台入口）在公开详情页不可见，不得写成目标已提供公开自删按钮。
- 回复展开/翻页/图片上传未验证；评论正文与其他用户句柄/昵称不纳入证据。

### M07 技能详情 · 版本历史

- **覆盖主题**：详情五 Tab（版本历史）
- **目标能力**：版本时间线：版本号、最新标记、日期、变更说明、旧版本下载入口。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/skills/:namespace/:slug（版本历史 Tab）` | 版本列表 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/skills/<slug>/versions?namespace=` | namespace | versions[]{version,changelog,createdAt,versionId,securityReports}；样本 5 版：3.0.4 / 3.0.2 / 3.0.1 / 3.0.0 / 2.1.5 | `observed` | 旧 p1/versions.json；REA n13 |

**页面已观察结构**

- 版本条目：版本号、最新标记、日期、变更说明；每条 下载 v<ver>；S04 样本 v1.2.4 / v1.2.3 / v1.2.2。

**证据出处**

- [REA 场景] 旧 s3_detail_tabs, s9b_versions_click（联动 8s 超时未验证） — `rea/reference-old/`
- [craft 场景] detail-versions — `craft/evidence/`

**复刻必须满足的验收点**

- 版本时间线按 createdAt 排列；展示 changelog 与 securityReports 字段轮廓。

**不能当作事实的限制**

- 点选历史版本后文件树/正文联动未验证（s9b 超时）。
- 旧版本下载包行为未验证；craft 无版本正文，字段以 REA 为准。

### M08 技能详情 · 评测报告（TRACE 五维）

- **覆盖主题**：详情五 Tab（评测报告）
- **目标能力**：TRACE 五维雷达图与综合评级：T 可信任度、R 可靠性、A 适用性、C 规范性、E 有效性；每维分数 + AI 评语。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/skills/:namespace/:slug（评测报告 Tab）` | 评测 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/skills/<slug>/evaluation?namespace=` | namespace | dimensions 根含 items/reason/userReason；items.<维度键>.score 为数值（样本含小数，非整数）；summary/userSummary；综合 4.7/5.0（样本） | `observed` | 旧 p1/evaluation.json；REA n13 重跑正文 |

**页面已观察结构**

- TRACE 五维 T/R/A/C/E；综合评级（如 4.6/5 优秀）；每维分数 + AI 评语；说明「评测主要基于 AI 自动化检测，结果供参考」；链接 /tutorials#trace-evaluation 与反馈入口。

**证据出处**

- [REA 场景] n13_detail_segments — `rea/evidence/network/bodies/`
- [craft 场景] detail-evaluation — `craft/evidence/`

**复刻必须满足的验收点**

- 五维分数与综合评级按 evaluation 字段渲染；维度命名以接口为准。
- 评测说明文案与 /tutorials#trace-evaluation 链接可呈现。

**不能当作事实的限制**

- SVG 坐标未解析，维度分未与雷达图逐一核对。
- userReason 展示逻辑、评分更新时间口径未验证。
- 不得用本地 validation-checks 或安全扫描报告（ClamAV/latestSecurityReport）代替 TRACE 评测。

### M09 DSH 插件广场（/plugins）

- **覆盖主题**：Plugin
- **目标能力**：插件列表（分页/排序/verified scope/分类）与详情、README 跟随。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/plugins` | DSH 插件广场 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/plugins?page=1&page_size=24&sort=stars&scope=verified` | page,page_size,sort,scope | {items,page,pageSize,total}；S06a 约 2.5 万快照 | `observed` | 旧 p1/plugins_list.json；S06a |
| GET | `/api/v1/plugins/categories` | — | 分类列表；8 分类 | `observed` | 旧 p1/plugins_categories.json；S06a |
| GET | `/api/v1/plugins/{owner}/{slug}` | — | avatarUrl/categoryKey/manifest/owner/stars/topics/readme | `observed` | 旧 p1/plugin_detail.json |
| GET | `/api/v1/plugins/{owner}/{slug}/readme` | — | readme 跟随正文 33167B（302→COS） | `observed` | 旧 p1/plugin_readme_followed.json |

**证据出处**

- [REA 场景] 旧 s6_plugins, s11_plugin_detail — `rea/reference-old/`
- [craft 场景] plugins-list, plugin-detail, plugins-mobile-390 — `craft/evidence/`
- [登录轮次] S06a Plugin 广场 — `logged-in-browser/evidence/scenario-index.json`

**复刻必须满足的验收点**

- 插件列表卡片字段（头像、分类、manifest、stars、topics）与分类筛选、verified scope、stars 排序可渲染。

**不能当作事实的限制**

- 分类筛选交互、安装/下载按钮、GitHub 上游同步字段、移动详情跳转未测。
- 两工具详情样本不同（非冲突）。

### M10 MCP 插件广场（/mcp）

- **覆盖主题**：Plugin
- **目标能力**：MCP 服务器列表（分页/排序/分类）与详情、README 跟随。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/mcp` | MCP 广场 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/mcp/servers?page=1&pageSize=24&sortBy=updated_at&order=desc` | page,pageSize,sortBy,order | {items,page,pageSize,total}；移动轮廓共 27 个 MCP | `observed` | 旧 p1/mcp_list.json；craft mcp-mobile-390 |
| GET | `/api/v1/mcp/categories` | — | 分类 chips | `observed` | 旧证据 |
| GET | `/api/v1/mcp/servers/{slug}` | — | name/publisher/publisherType/readme/repoUrl/stats/tags/status | `observed` | 旧 p1/mcp_detail.json |
| GET | `/api/v1/mcp/servers/{slug}/readme` | — | readme 2885B | `observed` | 旧 p1/mcp_readme_followed.json |

**证据出处**

- [REA 场景] 旧 s6_mcp, s10_mcp_detail — `rea/reference-old/`
- [craft 场景] mcp-list, mcp-detail, mcp-mobile-390 — `craft/evidence/`

**复刻必须满足的验收点**

- MCP 列表与详情字段（publisher、publisherType、repoUrl、stats、tags、status）可渲染。

**不能当作事实的限制**

- 卡片完整字段结构、安装命令复制/客户端选择、分类筛选与分页、移动详情布局未展开。
- 样本不同（非冲突）。

### M11 使用指南（/tutorials）

- **覆盖主题**：文档与公开说明
- **目标能力**：SSR 文档页：CLI/Agent 发布准备→注册实名→API Token→CLI 安装→连接服务→准备并发布→更新→对话发布→FAQ→快捷入口。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/tutorials` | 使用指南（SSR 46439B） | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| — | `无独立业务 API` | — | 仅导航级 auth/me、categories、/api/skills | `observed` | 旧 p0/tutorials.html；p3/*.md/sh |

**证据出处**

- [REA 场景] 旧 s6_tutorials — `rea/reference-old/`
- [craft 场景] tutorials — `craft/evidence/`

**复刻必须满足的验收点**

- 指南页 SSR 文档结构与章节顺序可参考复刻；锚点 #publish-via-cli、#trace-evaluation、#team-register-manage、#skillpay-overview（后者属排除模块）。

**不能当作事实的限制**

- 页内锚点跳转行为未验证；企业版章节入口未展开。
- CLI 命令未在文档外真实执行（硬边界）。

### M12 专家包（/skillspackage）

- **覆盖主题**：专家包
- **目标能力**：专家包列表与详情成员；批量读取成员技能。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/skillspackage` | 专家包列表 | `observed` |
| `/hermes/skill/<slug>` | 专家包详情（S07f） | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/skillsets?page=1&pageSize=200` | page,pageSize | skillSets[] + total=54（旧）；S06b 53 个包快照 | `observed` | 旧 p1/skillsets.json；S06b |
| GET | `/api/v1/skillsets/{slug}` | — | 详情字段 + 成员模块；S07f：角色/安全/来源/行业/模块数/徽章；概述工作流步骤；技能模块成员列表；安装说明引用 skillhub-pack-install.md | `observed` | 旧 p1/skillset_detail.json；S07f |
| POST | `/api/v1/skills/batch` | — | 批量取成员（公开读取语义，非写入）；请求体不落盘；{count,items[]{latestVersion,owner,securityReports,skill},missing}（featured 样本 count=10） | `observed` | REA n15；旧证据 |

**证据出处**

- [REA 场景] 旧 s6_skillspackage, s12_skillspackage_detail — `rea/reference-old/`
- [craft 场景] expert-packages, expert-package-detail, expert-package-skills — `craft/evidence/`
- [登录轮次] S06b 列表；S07f 详情 — `logged-in-browser/evidence/scenario-index.json`

**复刻必须满足的验收点**

- 专家包卡片链接到 /hermes/skill/<slug>；详情展示角色/安全/来源/行业/模块数/徽章与成员技能列表。

**不能当作事实的限制**

- 分类 Tab、搜索过滤、包内步骤编排字段未验证；其余 52 个包详情未枚举。
- batch 请求/响应正文仅 REA 可复核；遗留 packages 端点 total=2 用途待确认，归属未复核。

### M13 登录与账号边界

- **覆盖主题**：游客与登录 / 权限与账号
- **目标能力**：登录为弹窗形态（收藏/评论触发）；微信扫码入口；游客 401 与登录拦截信号；登录态只读资料轮廓。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `站内弹窗` | 登录弹窗（个人登录/团队登录/微信/手机/Close/协议文案） | `observed` |
| `/login` | 独立登录路由：旧证据直开 404 占位；实际登录为弹窗 | `inferred` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/auth/me` | — | 游客 401 {error:unauthorized}；登录态 ok（响应体未在会话外读取） | `observed` | REA bodies；S02b |
| GET | `/api/v1/auth/wechat/qrcode` | — | {authUrl,state}；一次性 state/ts 已置 <redacted> | `observed` | 旧 p1/p1_rerun auth_me/qrcode body |
| GET | `open.weixin.qq.com/connect/qrconnect` | appid/scope/redirect_uri（公开 OAuth 参数，非敏感） | iframe 文档 | `observed` | 旧 s7_login；n7b |
| GET | `/api/v1/auth/realname/status` | — | 实名状态（S02e 已通过，PII 掩码） | `observed` | S02e |
| GET | `/api/v1/auth/github/status` | — | GitHub 绑定状态（已绑定，昵称脱敏 gh_<REDACTED>） | `observed` | S02b |

**证据出处**

- [REA 场景] 旧 s7_login, s4_guest_star, s9_comments_latest；n7b_soul_test — `rea/scenario-index.json`
- [craft 场景] guest-comment-login, guest-favorite-login, team-skills-gate — `craft/scenario-index.json`
- [登录轮次] S02b/S02e/S02g — `logged-in-browser/evidence/dom/S02-account.md`

**复刻必须满足的验收点**

- 游客触发收藏/评论/发布等动作时出现登录弹窗；未登录访问受保护路由给出拦截文案。
- 登录态可读取 auth/me、realname/status、github/status 轮廓；PII 不落盘。

**不能当作事实的限制**

- 未完成扫码、未触发回调；手机验证码/团队登录/GitHub OAuth/实名流程未验证。
- 绑定/解绑回写与会话回跳未验证；手机/团队 Tab 为 craft 补充观察，不得写成目标确定已实现通道。
- 不索要凭据；会话外 http_get 不带会话，鉴权接口 401，字段轮廓以已渲染 DOM 为准。

### M14 发布与审核

- **覆盖主题**：发布审核
- **目标能力**：游客发布页路由拦截；登录后发布类型选择与普通 Skill 表单字段/约束；测试 Skill 经打包提交后由 安全审核中 流转到 已发布（W01）。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/dashboard/publish` | 游客：同页渲染拦截块「需要登录才能访问」「该页面需要登录后才能查看，请先登录您的账号」+ 登录/注册按钮 | `observed` |
| `/dashboard/publish?from=home` | 登录：发布类型选择（S03a） | `observed` |
| `/dashboard/publish` | 登录：普通 Skill 表单（S03b） | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| — | `发布页无独立业务接口留存` | — | 仅 auth/me、categories、/api/skills 导航依赖 | `observed` | S03a/S03b |
| POST | `/api/v1/.../upload；/api/v1/.../skill-create-or-submit` | — | 方法/路径/响应未被网络缓冲保留；W01 以卡片与公开页标题为权威核实信号 | `unverified` | W01 write-test-results.json |

**表单字段与约束**

- 上传方式页签：本地上传 / 从 GitHub 导入
- Skill 文件（必填）：拖拽文件夹或 zip；须包含 SKILL.md；最多 200 个文件；总大小 ≤ 10.00 MB；按钮 选择文件夹 / 选择 zip 文件
- Slug（必填）：仅允许小写字母、数字和连字符
- 显示名称（必填）；图标（预设图标/自定义）；Skill 概述（非必须，未自定义则默认展示 SKILL.md 文档）
- 分类标签（选填；先选 1 个一级、最多 3 个二级）；描述；版本号（必填，默认 1.0.0）；变更说明；提交审核按钮

**W01 落地观察**

- slug dev-expert-pro；显示名称 编程专家 Pro；版本 1.1.0；描述采用 SKILL.md frontmatter（使用此描述）；一级分类 开发编程 + 二级 代码生成/代码审查/Bug 修复；变更说明 1.1.0 发布流程测试；本地图标裁剪两次失败回退预设图标；状态时间线 安全审核中 → 已发布；公开页标题 编程专家 Pro - SkillHub；URL /skills/user_<REDACTED>/dev-expert-pro；卡片动作 版本历史/评测报告/更新/下架。

**证据出处**

- [REA 场景] 旧 s5_publish_guard — `rea/reference-old/`
- [craft 场景] guest-publish-gate — `craft/evidence/`
- [登录轮次] S03a/S03b；预检 P01–P06 — `logged-in-browser/evidence/dom/S03-publish.md；test-skill-preflight.json`
- [写测试] W01 — `logged-in-browser/evidence/write-test-results.json#W01`

**复刻必须满足的验收点**

- 复刻发布表单需覆盖文件约束（SKILL.md 必需、≤200 文件、≤10.00 MB）、slug 规则、分类 1 主 + ≤3 副、版本号默认 1.0.0 等已观察轮廓。
- 提交后存在审核中→已发布的状态流转展示；作者侧可见 版本历史/评测报告/更新/下架 动作入口。

**不能当作事实的限制**

- 上传/创建端点方法、路径与响应正文未捕获，不得编造。
- 服务端文件校验（类型/体积/密文扫描/重复 slug 判定）结果不可见；审核时长、通过/驳回标准、审核端控制台作者侧不可见。
- 更新/下架/作者侧撤回路径未验证；GitHub 导入分支未测试。
- _meta.json/_skillhub_meta.json 是否被发布器接受或剥离未验证。
- CLI/Agent 替代发布路径仅文档线索；Pay Skill 上架分支随 X01 排除。

### M15 企业专区与企业主页

- **覆盖主题**：企业
- **目标能力**：专区四段（精选企业/最新入驻/热门技能/行业标签 + 企业列表）；企业主页资料、发布者档案、成员技能；关注往返（W03，企业类型）。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/enterprise-zone` | 企业专区列表 | `observed` |
| `/enterprise/:orgId` | 企业主页 | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/enterprises/featured?pageSize=5` | pageSize | items[5], total=7 | `observed` | REA n4 bodies |
| GET | `/api/v1/enterprises/latest?pageSize=6` | pageSize | REA 观察窗内 request-unfinished；S05a 浏览器内 ok，响应体仍未留存 | `partial` | REA n4；S05a |
| GET | `/api/v1/enterprises/hot-skills?pageSize=6` | pageSize | items total=89002 | `observed` | REA n4 |
| GET | `/api/v1/enterprises/industry-tags` | — | items[12]{displayNameEn,displayNameZh,sortOrder,tagKey} | `observed` | REA n4 |
| GET | `/api/v1/enterprises?sort=downloads&page=1&pageSize=18` | sort,page,pageSize | items[18], total=2205 | `observed` | REA n4；S05a |
| GET | `/api/v1/enterprises/{org}` | — | description/enterpriseFullName/enterpriseShortName/followed/followersCount/industryTags/isFeatured/logoUrl/name/orgId/publishedSkillCount/totalDownloads/totalStars（13 字段） | `observed` | REA n5 bodies |
| GET | `/api/v1/enterprises/{org}/publisher-profiles` | — | items[1] total=1 {displayName,isDefault,logoUrl,publishedSkillCount} | `observed` | REA n5 |
| GET | `/api/v1/enterprises/{org}/skills?sort=downloads&page=1&pageSize=12` | sort,page,pageSize | 成员技能列表 | `observed` | REA n5；S05b |
| POST | `/api/v1/enterprises/{org}/follow` | — | boolean toggle；W03 ok ×2（第二次 toggle 取关） | `observed` | W03 |

**页面已观察结构**

- S05b：Logo、名称、已认证标识、简介、+ 关注按钮（未点击）；统计 Skills 数/粉丝数/下载量/收藏数；排序 下载量/收藏量/最近上新；业务大类搜索与分类列表；技能搜索与列表/卡片视图；技能卡片链接详情。专区：12 行业页签；企业名称搜索；入驻引导文档锚点 /tutorials#team-register-manage。

**证据出处**

- [REA 场景] n4_enterprise_zone, n5_enterprise_detail — `rea/evidence/network/bodies/`
- [craft 场景] enterprise-zone-list, enterprise-detail（两个运行目录） — `craft/evidence/`
- [登录轮次] S05a/S05b — `logged-in-browser/evidence/dom/S05-enterprise.md`
- [写测试] W03 — `logged-in-browser/evidence/write-test-results.json#W03`

**复刻必须满足的验收点**

- 专区四段与行业标签、企业列表分页/排序控件可渲染；主页资料、统计、发布者档案、成员技能三段可加载。
- 关注按钮 toggle 状态（+ 关注 / 已关注）可见；企业类型关注往返可还原。

**不能当作事实的限制**

- latest 响应字段正文留存待补；分页/行业标签/排序筛选未操作；其余企业样本未覆盖。
- 入驻表单属登录/业务流程未进入；企业简介中第三方联系方式/微信号不纳入证据。
- 用户类型关注未测；关注接口变体（DELETE vs POST toggle）未区分。
- craft 样本首轮「该企业不存在」但轮播仍列该卡；两工具详情样本不同（非冲突）。

### M16 SOUL 广场

- **覆盖主题**：SOUL/Hermes
- **目标能力**：人格卡片网格（16 张）与卡片字段；人设详情页；子路由入口挂 Hermes 下。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/soul` | SOUL 广场 | `observed` |
| `/soul/YYDS` | 人设详情（仅 craft 验证） | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/activity/20260415/souls` | — | 浏览器内 ok / http_get 401；响应体未留存 | `partial` | S07c；api-network-summary.md §8 |

**卡片已观察**

- 16 张：YYDS 神人、HHHH 幽默者、MIAO 喵之人、OH-NO 哦不人、WHY 疑问者、GRASS 草人、MONK 僧侣、MUM 妈妈、SOLO 独行者、GOOD 好人、MALO 吗喽、FAKE 假面人、LOVE-R 情种、ZZZZ 装睡者、WORK-er 工作者、GOGO 行人；卡片字段 code/name、SOUL 标签、人格短评、查看详情；入口链接 /hermes/soul-test、/hermes/soul。

**人设详情已观察**

- 人格风格、人设解读、对话安装/Zip 包安装、可复制提示词；游客可读。

**证据出处**

- [REA 场景] n7_soul — `rea/evidence/network/bodies/`
- [craft 场景] soul-square, soul-persona-detail（-re1） — `craft/evidence/`
- [登录轮次] S07c — `logged-in-browser/evidence/dom/S07-contest-soul-hermes.md；screenshots/S07-soul-plaza.png`

**复刻必须满足的验收点**

- 广场卡片网格与 code/name/标签/短评可渲染；人设详情展示人格风格、解读、安装方式与可复制提示词。

**不能当作事实的限制**

- 游客轮次两工具均未观察到独立 persona 列表接口；登录轮次 souls 响应正文未留存，不得断言前端内嵌或字段结构。
- 详情抽屉未展开（首次点击被内层元素遮挡 BU_TARGET_OBSCURED）；其余 15 张卡片未逐一打开；文案来源接口未定位。
- 「通过对话安装」客户端/登录链路未触发。

### M17 大赛（挑战赛）

- **覆盖主题**：大赛
- **目标能力**：落地页赛季信息/统计/赛程/奖项；参赛作品列表；荣誉榜；我的参赛空态；赛果阶段无投票控件。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/contest` | 大赛落地页 | `observed` |
| `/contest/skills` | 参赛作品列表 | `observed` |
| `/contest/winners` | 荣誉榜 | `observed` |
| `/contest/my-entries` | 我的参赛作品（空态） | `partial` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/contest/info` | — | contestId/name/seasonNumber/status/startDate/endDate/submissionEndDate/resultDate/nextSeasonStart/sponsors/stats{entryCount,totalAuthors}/awards；本期 status=result，entryCount=1432，totalAuthors=1052 | `observed` | REA n8；S07a |
| GET | `/api/v1/contest/seasons` | — | items[3]（s1/s2/s3 均 result）；本页被请求两次 | `observed` | REA n10；S07b |
| GET | `/api/v1/contest/my-entries` | — | 浏览器 ok / http_get 401；页面空态 暂无参赛作品；响应正文未留存 | `partial` | S07a |
| GET | `/api/v1/contest/skills?sort=trasce&page=1&pageSize=9` | sort,page,pageSize | items[9] total=1432；条目 category/downloads/iconUrl/joinedAt/name/namespace{canonicalName,displayName,handle,publicSlug}/ownerName/ownerNickname/priority/slug/stars/summary/summaryZh/trasceScore | `observed` | REA n9；S07a |
| GET | `/api/v1/contest/school/heat?limit=1` | limit | items[1] total=495 {count,rank,schoolName} | `observed` | REA n8；S07a |
| GET | `/api/v1/contest/skills/<slug>/joined` | — | {joined:false,slug} | `observed` | REA/S07a |
| GET | `/api/v1/contest/<contestId>/final-awards?season=3` | season | awardCounts{gold:5,silver:5,bronze:5,sparkle:0}；awards[15]；条目 awardName/awardTier/awardedAt/category/contestId/displayName/downloads/iconUrl/namespace/ownerHandle/ownerNickname/seasonNumber/skillSlug/stars/summary/summaryZh | `observed` | REA n10；S07b |

**页面已观察结构**

- 第 3 期 母校宝藏skill大赛 赛果已揭晓；统计 1432 投稿 / 1052 创作者；发布参赛 Skill 按钮 disabled；规则 每账号每季最多 5 个 Skill、不可重复提交；作品页签 综合/下载/收藏/最新；两赛道 创意脑洞/实用刚需；合规提示 7 类禁止内容；荣誉榜 校园创意大师 gold 5、校园实用大师 silver 5、校园人气大师 bronze 5、sparkle 0；赛果阶段未见投票/点赞控件；外链「去虾友会社区发帖拉票」仅登记入口，未进入。

**证据出处**

- [REA 场景] n8_contest, n9_contest_skills, n10_contest_winners — `rea/evidence/network/bodies/`
- [craft 场景] contest-home, contest-skills, contest-winners — `craft/evidence/`
- [登录轮次] S07a/S07b — `logged-in-browser/evidence/dom/S07-contest-soul-hermes.md；screenshots/S07-contest-hero.png`

**复刻必须满足的验收点**

- 大赛三页（落地/作品/荣誉榜）赛季信息、统计、奖项卡片与作品条目字段可按轮廓渲染。
- 赛果阶段展示禁用投稿/投票控件的状态；我的参赛空态可呈现。

**不能当作事实的限制**

- 未翻页、未切换排序；票数/状态字段、历史赛季榜单未覆盖。
- 报名/投稿/我的作品回写、投票点赞属登录写范围，本轮未触发（赛季 result 阶段，范围内排除）。
- 排序参数字面量实测 sort=trasce（接口仍 200）；字段名 trasceScore 按实测拼写保留，不擅自改写为 trace；命名原因未推断。
- my-entries 响应正文未留存，禁止把 bundle 路径或空态当作已验证接口正文。

### M18 活动专区

- **覆盖主题**：活动榜单
- **目标能力**：精选专区榜单 + 批量成员读取；618/高考/小程序三专区仅 craft 轮廓。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/areas/featured` | 精选榜单专区 | `observed` |
| `/areas/618` | 618 购物节专区 | `inferred` |
| `/areas/gaokao` | 高考查分填报专区 | `inferred` |
| `/areas/miniprogram` | 微信小程序 AI 开发专区 | `inferred` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| POST | `/api/v1/skills/batch` | — | {count=10, items[10]{latestVersion,owner,securityReports,skill}, missing=[]}（featured 样本）；其余三专区 craft 轮廓 200 无正文 | `observed` | REA n15；craft areas-* |

**证据出处**

- [REA 场景] n15_area_featured；p0_shells/sweep_index.tsv（三路由仅 CSR 壳） — `rea/`
- [craft 场景] areas-featured, areas-618, areas-gaokao, areas-miniprogram — `craft/evidence/`

**复刻必须满足的验收点**

- 精选专区榜单可经 batch 批量读取成员；专区卡片链接到技能详情。

**不能当作事实的限制**

- 618/gaokao/miniprogram 条目字段无正文证据；换期/下线规则、示例技能详情跳转未验证。
- 活动期结束后是否下线未验证。

### M19 AI 搭子 Hermes（SOUL 测试 / 盲盒 / 组合装配）

- **覆盖主题**：SOUL/Hermes
- **目标能力**：两步装配落地页；SOUL 性格测试 15 题结构；组合推荐与技能包选择；盲盒入口。写链路见 W06/W07/W08。
- **整体状态**：`partial`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/hermes` | AI 搭子落地页（公开；组合推荐需登录） | `observed` |
| `/hermes/soul-test` | Soul 性格测试 | `partial` |
| `/hermes/soul` | 搭子搭配 / 组合装配 | `partial` |
| `/hermes/skills?matchedSoul=<SOUL>` | 技能包选择页 | `partial` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/activity/20260415/combinations?page=1&pageSize=1` | page,pageSize；活动路径含日期段 20260415 | 游客 401 {error:unauthorized}；登录轮次浏览器 ok / http_get 401，正文未留存 | `partial` | REA n11/n7c；S07d/S07e |
| GET | `/api/v1/activity/20260415/draw-state` | — | 每日盲盒抽取状态；浏览器 ok / http_get 401；正文未留存 | `partial` | S07d/S07e；W07 |
| GET | `/api/v1/activity/20260415/souls` | — | 见 M16 | `partial` | S07c |
| POST | `/api/v1/activity/20260415/souls/pick` | — | W06 提交 ok；结果 YYDS・神人；响应正文未留存 | `partial` | W06 |
| GET | `/api/v1/skillsets?page=1&pageSize=200` | page,pageSize | 技能包列表 | `observed` | S07e |

**页面已观察结构**

- S07d：标题 AI 搭子 Soul 人格测试；进度 1/15；上一题初始 disabled；单选题每题 3 个选项（A/B/C，末题 A–D）。S07e：两步装配 1 选择 Soul → 2 选择技能包；Soul 轮播含代号/名称、短评、人设解读；说明 16 种 Soul 人设……每日 3 次盲盒抽取；技能包选择页行业筛选 全部/金融/科技/设计/营销/法律/学术/教育/人力/电商/玄学 + 搜索；组合卡片含复选框、专家包链接、简介、成员技能链接、+N 溢出。

**写状态**

- W06 已提交但持久化未验证；W07 盲盒未发请求（阻断）；W08 未保存组合/未安装（边界停止）。详见 write_tests W06/W07/W08。

**证据出处**

- [REA 场景] n11_hermes, n7b_soul_test（login_blocked）, n7c_soul_install（login_blocked） — `rea/scenario-index.json`
- [craft 场景] hermes-page（soul-test/soul 子路由 craft 未覆盖） — `craft/scenario-index.json`
- [登录轮次] S07d/S07e — `logged-in-browser/evidence/dom/S07-contest-soul-hermes.md`
- [写测试] W06/W07/W08 — `logged-in-browser/evidence/write-test-results.json`

**复刻必须满足的验收点**

- 装配两步流程、Soul 轮播、技能包筛选与组合卡片复选框结构可渲染。
- 测试页题目进度、上一题状态、单选控件轮廓可呈现；盲盒剩余次数提示可见。

**不能当作事实的限制**

- 题库题面/选项与结果映射仅在完成测试后可见，未保留；组合推荐结果未取得。
- 盲盒抽取归属、抽后卡片状态、次数回写未验证；组合保存接口与已存组合视图未观察到。
- 安装到本机 Agent 链路属禁止边界，未执行；活动路径 20260415 有效期待观察。
- soul-test/soul 子路由 craft 未覆盖；/hermes 不是 LoopForge。

### M20 团队技能（/team-skills）

- **覆盖主题**：权限与账号
- **目标能力**：整页登录拦截；团队列表/成员/权限/创建团队入口未验证。
- **整体状态**：`unverified`；交叉状态：仅 craft-anything 支持

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/team-skills` | 团队技能页（craft 整页拦截） | `unverified` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/auth/me` | — | 401；无团队技能数据请求 | `observed` | craft team-skills-gate |

**证据出处**

- [craft 场景] team-skills-gate（login_blocked） — `craft/scenarios/team-skills-gate.result.json`

**复刻必须满足的验收点**

- 未登录访问团队页给出登录拦截；复刻前不得假设团队权限模型已实证。

**不能当作事实的限制**

- 团队技能列表/成员/权限/创建团队入口未验证；入口来自 bundle 预研；登录轮次未覆盖该路由。
- 需登录后确认，单账号视角不可见。

### M21 静态文档与占位路由

- **覆盖主题**：文档与公开说明
- **目标能力**：验签公开文档与示例签名；/about、/updates 在线落地 404 占位组件。
- **整体状态**：`observed`；交叉状态：两者一致

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `/docs/verify-signature` | 验签文档 | `observed` |
| `/about` | 关于（404 占位） | `observed` |
| `/updates` | 更新动态（404 占位） | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/open/skills/getnote/versions/1.5.7/signature` | — | content_hash/hash_version/key_id/payload/signature/signed/signed_at；示例固定技能 getnote@1.5.7 | `observed` | REA n14c bodies |

**证据出处**

- [REA 场景] n14c_docs_signature, n14a_about(not_found), n14b_updates(not_found) — `rea/scenario-index.json`
- [craft 场景] docs-verify-signature, about-page, updates-page, static-pages-combined — `craft/scenario-index.json`

**复刻必须满足的验收点**

- 验签文档可公开访问并展示签名字段轮廓；about/updates 以 404 占位组件呈现且保留 SEO title。

**不能当作事实的限制**

- 文档命令可执行性待受控环境验证；公钥获取入口未单独核验。
- about/updates 是否路由下线需后端配置确认，不得断言后端已删除页面。

### M22 登录后工作台：通知 / 收藏 / 关注 / 实名 / 密钥 / 设置

- **覆盖主题**：权限与账号 / 收藏 / 关注 / 通知 / API 密钥
- **目标能力**：登录态只读入口与空态/列表轮廓；写回、创建、绑定、注销动作未执行（W02/W03/W05/W09 对照）。
- **整体状态**：`partial`；交叉状态：两者一致（登录轮次独立登记）

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `首页铃铛面板` | 通知面板（S02a） | `observed` |
| `/dashboard` | 个人中心（S02b） | `observed` |
| `/dashboard/stars` | 我的收藏（S02c） | `partial` |
| `/dashboard/following` | 我的关注（S02d） | `observed` |
| `/dashboard/verify` | 实名认证（S02e） | `observed` |
| `/dashboard/keys` | API 密钥（S02f） | `observed` |
| `/dashboard/settings` | 账号设置（S02g） | `observed` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/v1/notifications?limit=20` | limit | 通知列表；面板 暂无通知 | `observed` | S02a/W05 |
| GET | `/api/v1/notifications/unread-count` | — | 未读数 | `observed` | S02a/W05 |
| GET | `/api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at` | page,pageSize,sortBy | 我的 Skills 列表；当前账号 0 个已发布（W01 后复核见 M14） | `observed` | S02b |
| GET | `/api/v1/categories` | — | 场景分类选项 | `observed` | S02b |
| GET | `/api/v1/auth/realname/status` | — | 已通过；证件类型/姓名(掩码)/身份证号(掩码)/认证时间；修改姓名按钮 | `observed` | S02e |
| GET | `/api/v1/auth/tokens` | — | 空列表；表头 名称/Key/创建日期/最新使用日期 | `observed` | S02f/W09 |

**页面已观察结构**

- S02a：面板标题 通知；按钮 通知设置/关闭通知面板；正文 暂无通知。S02b：资料卡（头像首字母、显示名/句柄脱敏、简介、GitHub 已绑定脱敏）；侧栏入口 我的 Skills/收藏/关注/实名/密钥/设置；主区我的 Skills 空态 还没有发布任何 Skill。S02c：副标题 管理你收藏的 Skills，支持批量下载；搜索、排序 最近收藏、分类筛选、全选、下载按钮；1 条公开收藏；条目操作 取消收藏。S02d：副标题 管理你关注的用户与企业；空态 还没有关注任何人；CTA 浏览 Skills → /skills；关注类型 用户 + 企业。S02g：头像上传；昵称（预填脱敏）；简介 0/60；保存设置；手机掩码 换绑；微信 已绑定 换绑；命名空间 indiv- 前缀规则、7 天可改一次、当前无命名空间；注销账号说明。

**证据出处**

- [登录轮次] S02a/S02b/S02c/S02d/S02e/S02f/S02g — `logged-in-browser/evidence/dom/S02-account.md；api-network-summary.md §1–§3`
- [写测试] W02/W03/W05/W09 — `logged-in-browser/evidence/write-test-results.json`

**复刻必须满足的验收点**

- 工作台侧栏入口（我的 Skills/收藏/关注/实名/密钥/设置）与各自空态/列表轮廓可渲染。
- 收藏 toggle、企业关注 toggle 往返可还原；通知空态与未读数可见；密钥空表与创建弹窗结构可见。

**不能当作事实的限制**

- 通知详情/已读回写/设置页；收藏取消与批量下载；关注/取关回写；修改实名；密钥创建/查看/复制/删除/吊销；资料保存/换绑/命名空间变更/注销；退出登录/解绑 GitHub 均未执行。
- 收藏列表接口路径未在网络摘要中留存；关注列表未捕获独立请求；设置页未捕获独立请求。
- 仪表盘/收藏/关注/实名/设置截图因含掩码身份信息已删除，仅保留 DOM 摘要；PII 不落盘。

### M23 部署形态与后端黑盒边界

- **覆盖主题**：部署与后端黑盒边界
- **目标能力**：仅登记前端可观察的部署/契约轮廓；后端实现保持未验证，禁止黑盒推断写成目标站已证实事实。
- **整体状态**：`partial`

**页面 / 路由**

| URL | 用途 | 状态 |
|---|---|---|
| `全站（跨模块）` | 部署形态与接口契约轮廓（非独立页面） | `partial` |

**接口 / 字段 / 状态**

| 方法 | 路径 | 参数 | 已观察字段 | 状态 | 来源 |
|---|---|---|---|---|---|
| GET | `/api/skills/*` | — | {code,data,message} 包装 | `observed` | REA bodies |
| GET | `/api/v1/*` | — | 直返业务对象；401 {error:unauthorized} | `observed` | REA bodies |

**已观察部署/契约事实**

- 渲染形态：CSR 为主；/tutorials SSR 46439B；技能详情旧证据判定 SSR 54432B 并内联 __SSG_DATA__；其余 shell 约 7.4 KB CSR 空壳（HTTP 200）。
- 响应风格：/api/skills 使用 {code,data:{skills,total},message} 包装；/api/v1/* 多数无包装，错误时 {error:unauthorized}；两种 wire 风格复刻时不需要照搬历史风格。
- 遥测：rumt-zh.com（Aegis/RUM：collect、speed、webvitals、whitelist）；otheve.beacon.qq.com、oth.str.beacon.qq.com（腾讯 Beacon）；遥测参数 uin 已脱敏。
- 其他可观察：https://www.skillhub.cn/ajax/rainbow?action=getRainbowConfig ok；安装文档 skillhub.cn/install/skillhub.md、skillhub-pack-install.md（页面链接观察）。

**证据出处**

- [黑盒清单] BL/IF/DE/SD/EX/UK 全部条目与 A/B/C 判定 — `site-reverse-expansion/deliverables/SkillHub目标站后端关键情况结构化清单.md`
- [主报告] §0.1 核心结论；§6 异常与不可验证项；§7.3 最终未验证清单 — `SkillHub整站_REA与craft-anything双工具逆向分析报告.md`

**复刻必须满足的验收点**

- 复刻方案区分「前端可观察行为/契约轮廓」与「后端内部实现」；公开 API 仅作契约参考。
- 未观察到接口的字段含义、鉴权方案、存储/队列/部署形态不得在复刻需求中写成目标既定事实。

**不能当作事实的限制**

- 后端语言/框架/数据库/缓存/队列/部署架构/鉴权方案/文件存储/签名密钥管理/审核流程均未验证（UK 区）。
- 公钥获取路径未核验；会话外 401 接口字段以 DOM 为准，未留存鉴权响应正文。
- 跨用户通知、审核端、其他角色视角单账号不可见；不申请第二账号。

## 6. W01–W09 最终写测试基线（逐条保留最终结论）

| ID | 模块 | 任务结论 | 验证状态 | 最终状态 |
|---|---|---|---|---|
| W01 | 测试 Skill 上传并提交审核 | 测试 Skill 已发布 | `已执行（持久写，未回滚）` | `EXECUTED_PERSISTENT` |
| W02 | 收藏 / 取消收藏（公开技能往返） | 收藏往返还原 | `已执行并还原` | `EXECUTED_AND_RESTORED` |
| W03 | 关注 / 取消关注（公开企业往返） | 关注往返还原 | `已执行并还原` | `EXECUTED_AND_RESTORED` |
| W04 | 评论 / 回复 | 评论未发 | `跳过未验证` | `SKIPPED_UNVERIFIED` |
| W05 | 通知已读 | 无通知 | `只读不适用` | `READ_ONLY_NOT_APPLICABLE` |
| W06 | SOUL 人格测试提交 | SOUL 已提交但持久化未验证 | `已执行·持久化未验证` | `EXECUTED_PERSISTENCE_UNVERIFIED` |
| W07 | Hermes 盲盒抽取 | 盲盒未发请求 | `阻断未执行` | `BLOCKED_NOT_EXECUTED` |
| W08 | Hermes 组合装配（Soul + 技能包） | 未保存组合 / 未安装 | `边界停止` | `STOPPED_AT_PROHIBITED_BOUNDARY` |
| W09 | API 密钥 | API 密钥未创建 | `只读未验证` | `READ_ONLY_UNVERIFIED` |

### W01 测试 Skill 上传并提交审核（测试 Skill 已发布）

- **验证状态**：已执行（持久写，未回滚）（`EXECUTED_PERSISTENT`，基线状态 `observed`）
- **目标对象**：{"slug": "dev-expert-pro", "display_name": "编程专家 Pro", "version": "1.1.0", "category_primary": "开发编程", "category_secondary": ["代码生成", "代码审查", "Bug 修复"], "changelog": "1.1.0 发布流程测试", "public_url_masked": "/skills/user_<REDACTED>/dev-expert-pro"}
- **已观察**：staging zip 155 条目、572,686 字节（证据目录之外，不并入证据包）；表单填写落地；本地 _icon.png 裁剪上传两次失败（一次 value 留空，一次 CDP -32000 DOM Error），回退预设图标；提交后卡片先标 安全审核中，本轮后续复核为 已发布；公开页标题渲染 编程专家 Pro - SkillHub；卡片可见动作：版本历史、评测报告、更新、下架。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| POST | `/api/v1/.../upload` | not captured | 网络缓冲排空未捕获；按表单预览列出 5 个根文件判定上传成功 |
| POST | `/api/v1/.../skill-create-or-submit` | not captured | 端点方法/路径未留存；以卡片与公开页标题为权威核实信号，不编造端点或响应正文 |

- **清理 / 停止点**：持久写，未回滚；本轮未调用 更新/下架；作者侧能否自行撤回/删除草稿未验证；审核通过公开后的下架需走平台流程。
- **仍未验证**：
  - 上传/创建 POST 的方法、路径与响应正文
  - 服务端文件校验（类型/体积/密文扫描/重复 slug 判定）
  - 审核时长、通过/驳回标准、审核端控制台
  - _meta.json/_skillhub_meta.json 是否被 publisher 接受或剥离
  - GitHub 导入分支
- **证据**：`logged-in-browser/evidence/write-test-results.json#W01`, `logged-in-browser/evidence/write-scenarios.json#W01`, `logged-in-browser/evidence/dom/S10-write-round.md#W01`, `logged-in-browser/evidence/screenshots/S09-submitted-card.png`, `logged-in-browser/evidence/test-skill-preflight.json`, `logged-in-browser/evidence/preflight-hashes.txt`

### W02 收藏 / 取消收藏（公开技能往返）（收藏往返还原）

- **验证状态**：已执行并还原（`EXECUTED_AND_RESTORED`，基线状态 `observed`）
- **目标对象**：{"type": "public skill", "slug": "dev-god", "namespace_masked": "<REDACTED>", "display": "编程大神.Skill v1.2.4"}
- **已观察**：按钮 收藏 → 取消收藏 → 收藏；POST /api/v1/skills/dev-god/star ok 两次（第二次 toggle 取消收藏）；GET …/starred 复核；/dashboard/stars 复核不含 dev-god；既有 1 条无关收藏未触动。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| POST | `/api/v1/skills/dev-god/star` | ok |  |
| GET | `/api/v1/skills/dev-god/starred` | ok |  |
| POST | `/api/v1/skills/dev-god/star` | ok | 第二次 toggle = 取消收藏 |

- **清理 / 停止点**：已还原为未收藏；既有无关收藏保持不动。
- **异常**：一次自动化单元格漏 import time 致时序错乱、多触发一次点击；复核后状态已还原。
- **仍未验证**：
  - 评论点赞
  - 批量/单个下载
  - 收藏列表分页字段
- **证据**：`logged-in-browser/evidence/write-test-results.json#W02`, `logged-in-browser/evidence/dom/S10-write-round.md#W02`

### W03 关注 / 取消关注（公开企业往返）（关注往返还原）

- **验证状态**：已执行并还原（`EXECUTED_AND_RESTORED`，基线状态 `observed`）
- **目标对象**：{"type": "public enterprise", "org_id_masked": "org-<REDACTED>", "display": "青岛货王助手智能科技有限公司"}
- **已观察**：按钮 + 关注 → 已关注 → + 关注；POST /api/v1/enterprises/org-<REDACTED>/follow ok 两次（第二次 toggle 取关）；/dashboard/following 复核仍为空态 还没有关注任何人。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| POST | `/api/v1/enterprises/org-<REDACTED>/follow` | ok |  |
| POST | `/api/v1/enterprises/org-<REDACTED>/follow` | ok | 第二次 toggle = 取关 |

- **清理 / 停止点**：已还原为未关注；组织标识脱敏。
- **仍未验证**：
  - 用户类型关注（仅测企业）
  - 关注/取关接口变体（DELETE vs POST toggle）未区分
  - 关注列表完整字段
- **证据**：`logged-in-browser/evidence/write-test-results.json#W03`, `logged-in-browser/evidence/dom/S10-write-round.md#W03`

### W04 评论 / 回复（评论未发）

- **验证状态**：跳过未验证（`SKIPPED_UNVERIFIED`，基线状态 `unverified`）
- **已观察**：公开评论项仅见 点赞 / 回复，无 删除 入口；自有测试 Skill 审核中、不可稳定公开评论；未发表任何评论或回复；评论列表无第三方残留。
- **清理 / 停止点**：不适用——动作未执行；理由：公开详情页不可见作者自删能力，在第三方公开技能上留下不可自删的永久残留超出范围规则。
- **仍未验证**：
  - 评论发表/回复/点赞/图片上传
  - 评论写入体与审计回写
  - 作者自删（管理控制台入口）在公开页不可见
- **证据**：`logged-in-browser/evidence/write-test-results.json#W04`, `logged-in-browser/evidence/dom/S10-write-round.md#W04`

### W05 通知已读（无通知）

- **验证状态**：只读不适用（`READ_ONLY_NOT_APPLICABLE`，基线状态 `partial`）
- **已观察**：通知面板仍 暂无通知；无未读条目；标记已读控件不适用；未改通知设置。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| GET | `/api/v1/notifications?limit=20` | ok | 前序轮次观察；本轮面板复核 |
| GET | `/api/v1/notifications/unread-count` | ok |  |

- **清理 / 停止点**：不适用。
- **仍未验证**：
  - 通知详情正文
  - 标记已读回写
  - 通知设置页与设置回写
- **证据**：`logged-in-browser/evidence/write-test-results.json#W05`, `logged-in-browser/evidence/screenshots/S02-notification-panel.png`

### W06 SOUL 人格测试提交（SOUL 已提交但持久化未验证）

- **验证状态**：已执行·持久化未验证（`EXECUTED_PERSISTENCE_UNVERIFIED`，基线状态 `partial`）
- **目标对象**：{"result_persona": "YYDS・神人", "answers": "A 路径，未保留答案值"}
- **已观察**：15 题单选（末题 A–D）A 路径作答并提交；POST /api/v1/activity/20260415/souls/pick ok；结果页渲染 YYDS・神人（含 Soul 设定解读、推荐原因、查看 Soul 信息入口）；页面刷新后测验重置为 1/15。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| POST | `/api/v1/activity/20260415/souls/pick` | ok |  |
| GET | `/api/v1/activity/20260415/souls` | ok |  |
| GET | `/api/v1/activity/20260415/draw-state` | ok |  |
| GET | `/api/v1/activity/20260415/combinations` | ok |  |

- **清理 / 停止点**：未观察到提交结果的重置/删除控件；未尝试清理。
- **仍未验证**：
  - 结果服务端持久化
  - 结果在个人资料外露
  - 结果重置/删除控件
  - 题库题面/选项与结果映射
- **证据**：`logged-in-browser/evidence/write-test-results.json#W06`, `logged-in-browser/evidence/dom/S10-write-round.md#W06`

### W07 Hermes 盲盒抽取（盲盒未发请求）

- **验证状态**：阻断未执行（`BLOCKED_NOT_EXECUTED`，基线状态 `unverified`）
- **已观察**：按钮 抽取Soul卡（1/3）；每日 3 次盲盒说明；抽取点击触发宿主侧确认等待，1 小时超时；未发出盲盒 POST 请求；页面状态无变化，未抽中新卡。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| GET | `/api/v1/activity/20260415/draw-state` | ok |  |
| OPTIONS | `/api/v1/activity/20260415/souls/pick` | ok | CORS 预检；无抽取 POST 发出 |

- **清理 / 停止点**：不适用——未消耗抽取次数。
- **仍未验证**：
  - 盲盒抽取归属与抽后卡片状态
  - 每日次数回写
  - draw-state 正文（会话外 http_get 401，未留存）
- **证据**：`logged-in-browser/evidence/write-test-results.json#W07`, `logged-in-browser/evidence/dom/S10-write-round.md#W07`

### W08 Hermes 组合装配（Soul + 技能包）（未保存组合 / 未安装）

- **验证状态**：边界停止（`STOPPED_AT_PROHIBITED_BOUNDARY`，基线状态 `unverified`）
- **已观察**：两步流程：1 选择 Soul → 2 选择技能包；仅浏览技能包复选框与 11 个行业筛选、搜索；确定并前往安装 导向本机 Agent 安装（范围内禁止），未点击；未保存组合、未发起安装。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| GET | `/api/v1/activity/20260415/combinations` | ok |  |
| GET | `/api/v1/skillsets?page=1&pageSize=200` | ok |  |

- **清理 / 停止点**：不适用——组合未定稿。
- **仍未验证**：
  - 组合保存接口
  - 已存组合视图
  - 安装到本机 Agent 链路（禁止边界，未执行）
- **证据**：`logged-in-browser/evidence/write-test-results.json#W08`, `logged-in-browser/evidence/dom/S10-write-round.md#W08`

### W09 API 密钥（API 密钥未创建）

- **验证状态**：只读未验证（`READ_ONLY_UNVERIFIED`，基线状态 `unverified`）
- **已观察**：空列表 还没有任何 API Token；表头 名称 / Key / 创建日期 / 最新使用日期；创建弹窗含名称输入框、取消 / 创建；弹窗以 取消 关闭；列表仍为空；空列表未见删除/吊销入口；未读取或展示任何密钥值。

**请求记录**

| 方法 | 路径 | 状态 | 备注 |
|---|---|---|---|
| GET | `/api/v1/auth/tokens` | ok | 空列表 |

- **清理 / 停止点**：不适用——未创建凭据。决策：无可观察的可逆删除路径时不创建测试凭据，避免残留不可吊销凭据。
- **仍未验证**：
  - 创建 Token 响应
  - 一次性可见密钥展示
  - 行级删除/吊销生命周期
- **证据**：`logged-in-browser/evidence/write-test-results.json#W09`, `logged-in-browser/evidence/dom/S10-write-round.md#W09`

## 7. 不能当作事实的限制总目录

- 不得推断目标站后端语言、框架、数据库、缓存、队列、部署架构、鉴权方案、文件存储位置或签名密钥管理方式。
- 会话外 http_get 401 的鉴权接口，不得把 DOM 轮廓写成已留存的响应正文；不得据此断言字段结构。
- REA/craft 未观察到的接口，不得写成前端内嵌或不存在；craft 仅留网络轮廓，不支撑字段断言，字段级结论以 REA bodies 为准。
- 列表 total 数值为游客态时点样本，不是内部导入目标，不保证未来不变。
- 未执行的写分支（评论/回复/点赞、用户类型关注、密钥创建、资料保存/换绑/命名空间变更/注销、盲盒抽取、组合保存与安装、大赛投稿投票）不得写成目标已支持的完整闭环。
- 审核端控制台、通过/驳回标准、审核队列时长、跨用户通知与其他角色视角，单账号不可见；不申请第二账号。
- 手机验证码、团队登录、GitHub OAuth 等未在目标弹窗实测到的通道，不得写成目标确定已实现需求。
- SkillPay（商户/价格/订单/结算/绑卡/支付）与 LoopForge（站内入口/页面/接口）完全排除，不列待办，不安排验证。

## 8. 最终未验证清单（写测试轮次后基线，不扩展、不新增排除模块）

- 跨用户通知与其他角色视角（单账号不可见；不申请第二账号）；审核端控制台、通过/驳回标准、审核队列时长。
- 评论作者自删（管理控制台入口）；评论发表/回复/点赞/图片上传链路。
- SOUL 结果服务端持久化与个人资料外露；结果重置/删除控件。
- 盲盒抽取归属与抽后卡片状态、次数回写；Hermes 组合保存接口与已存组合列表；组合安装到本机 Agent（禁止边界，未执行）。
- API 密钥创建响应、一次性可见密钥展示、行级删除/吊销生命周期。
- 关注接口变体（DELETE vs POST toggle）与用户类型关注。
- 服务端文件校验（类型/体积/密文扫描/重复 slug）；_meta.json/_skillhub_meta.json 是否被 publisher 剥离；GitHub 导入分支；大赛投稿与投票（赛季 result 阶段，范围内排除）。

> 已移出优先级：SkillPay（X01，商户/订单/支付/成交）、LoopForge（X02，站内入口）；历史结论仅在附录归档，不再安排验证，不新增待验证项。
