# AI-HUB-PORTAL 复刻 SkillHub 保留模块

## 代码实证版差距审计、数据与接口迁移、分阶段验收及风险修订报告

版本：v2.0（代码实证修订版）  
日期：2026-11-23  
前端对象：`D:\workspace\AI-HUB-PORTAL`  
后端对象：`D:\workspace\AI-HUB-PLATFORM\apps\api` 及其 workspace 依赖  
目标站：`https://www.skillhub.cn/`  
比较工具：`morluto/rea` 与 `storytold/craft-anything`

> 本报告替代初版条件式改造方案。目标站调研全程仅做游客态公开只读观察；未登录、未收藏、未评论、未发布、未支付，未修改任何外部数据，未绕过鉴权。报告中的“已实现”仅用于本地快照中存在的代码能力，不代表已完成构建、数据库联通或真实端到端验收。

## 修订记录与失效口径清理

本版删除或替换以下旧表述，不再让其进入实施主线：

| 旧口径 | 本版处理 |
|---|---|
| “工作区没有源码，只能条件式评估” | 废止。前端 210 文件、后端 437 文件及 contracts 18 文件均来自用户 Windows 本机快照，已形成文件级审计。 |
| “第二个仓库地址待确认/可能是替代仓库” | 废止。正式对象就是 `https://github.com/storytold/craft-anything`。 |
| “craft-anything 未运行，网站复核全部未验证” | 部分更新。Aily 沙箱旧失败保留为历史证据；云主机已运行官方 v0.6.1 Linux 发布包，最终 18/18 个 walkthrough 全部步骤成功，并完成首页双宽度捕获与 3 个状态捕获。 |
| 将企业专区、SkillPay、SOUL 广场、大赛、LoopForge 或其他未列入模块纳入建设和数据迁移 | 删除。仅记录共享账号、导航隐藏、忽略字段、去除请求等最小依赖。 |
| 以“完整商业闭环”为目标 | 删除。目标仅为用户限定的保留模块及其必要支撑。 |
| 把公开镜像审计当成本地源码审计 | 废止。公开镜像结论和 URL 不作为本报告证据。 |
| 把“近期飙升”直接映射为目标 API 的 `sortBy=trending` | 修正。目标列表 API 不接受 trending；首页热榜使用 `/api/v1/showcase/trending`。 |
| 游客 `auth/me` 返回空用户对象 | 修正为 HTTP 401 `{"error":"unauthorized"}`；页面壳内联空 `G_user_info` 是另一层事实。 |
| `/login` 是独立登录页 | 修正。目标站 `/login` 为站内 404，登录通过弹窗触发。 |
| 评论排序为 `hot|latest` 或需要无限嵌套 | 修正为 `hot|new`，目标结构为两层评论加回复预览。 |
| 用安全扫描或应用 validation-checks 代替 SkillHub 评测报告 | 禁止。目标是 TRACE 五维评测，三者必须分别建模。 |

## 执行摘要

**推荐在不另起后端、不整体重写前端的前提下实施复刻。** 前端快照显示，Vite 6、React 19、React Router、TanStack Query、Zustand、RHF/Zod 与 Tailwind 已形成真实的 CSR SPA；路由、同源 API 客户端、Cookie 会话、写请求 CSRF/nonce/timestamp、登录弹窗、文件树和发布向导均有代码基础。后端 `apps/api` 是 NestJS 10 动态模块，共享包已有 Kysely、PostgreSQL、对象存储、ClamAV、Ed25519、RFC 7807、RBAC、发布状态机、Outbox 与版本快照。前端 13 个纳入项的代码基础分级为 6 项可直接复用、4 项需扩展、3 项需新增、0 项需重构；后端 19 项能力为 12 项可直接复用、3 项需扩展、4 项需新增、0 项需重构。这些计数描述现有代码基础，不等于已经达到 SkillHub 目标口径。

目标差距集中在技能文件级管理、技能/插件/MCP 版本历史、TRACE 五维评测、DSH 专属元数据与 README 展示、专家包搜索分页及管理端、指南内容管理、登录提供方差异，以及详情页和教程页的 SSR/SEO。现有通用资源列表/详情、MCP 数据映射、评论两层结构、应用发布状态机和应用版本快照都可复用，但不能把“有通用详情页”写成“版本历史和评测已完成”，也不能把“有应用 validation-checks”写成“已有 SkillHub TRACE 评测”。

证据链已经按“仓库静态实证 → 能力映射 → REA 实际网站校验 → craft-anything 实际运行与独立网站复核”闭合。REA 6.10.1 实际运行 21 个浏览器场景；craft-anything 0.6.1 官方发布包在云主机真实运行，最终 18 个 walkthrough 全部步骤成功，另有首页 1440/390 双宽度整页捕获和 3 个页面状态捕获。两工具共同确认详情五 Tab、文件预览、评论、版本、TRACE、插件/MCP/专家包、游客登录弹窗与发布拦截等公开行为。

当前仍不能宣称项目已经可交付上线：本轮未在完整本机源码上安装依赖、构建、运行测试、连接数据库或完成真实前后端浏览器端到端验收；目标站登录后回跳、真实评论/收藏写入、发布提交与审核、短信/微信/OAuth 回调也未验证。这些事项被列为 P0/P3 的强制验收闸门，而不是用静态代码或目标站公开观察替代。

## 1. 范围、证据链与判定口径

### 1.1 保留范围与矩阵计数

保留范围为：首页、全部技能、技能详情、文件树、评论、版本历史、评测报告、DSH 插件、MCP 插件、使用指南、专家包、登录、发布。用户口径称“12 个模块”；为让技能详情与文件树分别接受代码审计和验收，本报告的矩阵将二者单列，因此出现 **13 行模块记录**，不是扩大范围。

企业专区、SkillPay、SOUL 广场、大赛、LoopForge 及其他未列入模块均排除。允许的最小依赖仅包括：

- 从导航、首页、详情和教程中去除排除模块入口及专属请求；
- 分类数据中的 `pay-skill` 忽略展示，`isServiceized` 等字段不进入内部模型；
- 详情页不请求大赛状态，删除后其余五 Tab 和侧栏独立可用；
- 登录只保留个人账号所需能力，企业/团队体系不进入建设主线。

范围基线来源：`https://ucn8uzyc4neg.feishu.cn/file/Frh3b6uaooAujuxcEmPccCltnNc`。其中已被后续实证修正的内容以本报告第 2 章为准。

### 1.2 三层证据不得混用

| 证据层 | 本报告实际材料 | 能支持的结论 | 不能支持的结论 |
|---|---|---|---|
| 本地源码静态实证 | 前端 210 文件；后端 437+18 文件 | 技术栈、路由、调用链、数据模型、接口契约、缺口与复用分级 | 构建成功、测试通过、数据库可用、真实端到端已完成 |
| 工具真实运行 | REA 6.10.1；craft-anything 0.6.1 官方发布包、doctor/CLI/MCP | 工具版本、运行环境、命令、能力面、失败与修复 | 仅凭工具启动就宣称目标站已验证 |
| 使用工具完成网站验证 | REA 21 场景；craft 18/18 最终 walkthrough + 首页 capture/states | 公开页面行为、DOM/无障碍树、请求路径与状态、截图、游客拦截 | 登录后行为、真实写入、发布审核、未执行场景 |

REA 代码分析：`https://ucn8uzyc4neg.feishu.cn/file/NQavbpITyonwhhxyYGQceK78n5d`。  
craft-anything 正式代码分析：`https://ucn8uzyc4neg.feishu.cn/file/UNqXb5IaeoRQ0xxGt87cCWLbncg`。

### 1.3 源码快照及取材边界

前端有效快照：`https://aka.doubaocdn.com/s/l9aTNMXbcx`，210 文件；后端主快照：`https://aka.doubaocdn.com/s/iV2c23fO46`，437 文件；contracts 补充快照：`https://aka.doubaocdn.com/s/q9oPciLAQh`，18 文件。路径分别映射到用户给出的 Windows 前端和 `AI-HUB-PLATFORM` 根目录。

快照排除了依赖、构建产物、`.git`、真实环境文件，并未包含全部图片和部署配置。因此，快照中出现的图片、`deploy/nginx.conf`、`.openai/hosting.json`、根 `tsconfig.base.json` 等取材缺口，只能说明“不能仅凭快照完成构建复核”，不能推断用户完整项目缺文件或存在代码缺陷。本报告不沿用“快照不可构建，所以原项目不可构建”的错误推论。

前端完整审计：`https://ucn8uzyc4neg.feishu.cn/file/QDtkbl2yGolMNhxKH7hcLUSWnwb`。  
后端完整审计：`https://ucn8uzyc4neg.feishu.cn/file/LMZGbgRvNotQSUx6Ax6chpcUnSg`。

### 1.4 两套分级口径

- **可直接复用**：现有实现只需配置、接线或数据替换，不需要新增目标业务能力。
- **需扩展**：已有可用基础，但需补字段、交互、端点或管理路径。
- **需新增**：目标所需实质能力在对应侧不存在，需新建 UI、契约、服务或数据投影。
- **需重构**：现有结构阻碍目标契约，无法通过扩展承接。

“代码基础分级”沿用前后端审计，用于衡量现有资产；“目标口径综合分级”同时考虑目标站实证差距，用于安排实施。两者不同并不矛盾。例如，前端通用文件树可直接复用，但后端技能文件级管理需新增，所以文件树达到目标口径的综合分级仍为需新增。

## 2. 目标站保留范围的双工具顺序实证

### 2.1 执行顺序和运行环境

顺序固定为 **先 REA，后 craft-anything**。REA 使用正式 npm 包 `rea-agents@6.10.1`，在独立 Node 22.23.4 与 Chromium 141 下运行，没有执行 setup 修改全局环境。21 个 `capture-browser-scenario` 场景均实际执行；其中一个历史版本文本点击步骤失败并保留为未验证，未被算作成功交互。完整命令、11 条失败命令及修正、场景 Evidence ID 见原顺序实证报告与证据包：

- 报告：`https://ucn8uzyc4neg.feishu.cn/file/APMHbBaamoyb1yxktq3caZYSn1d`
- REA 证据包：`https://ucn8uzyc4neg.feishu.cn/file/YPicb4NgMot1MDxlAawcPjjjnob`

craft-anything 随后在云主机使用官方 Linux 资产运行：

- 资产：`https://github.com/storytold/craft-anything/releases/download/v0.6.1/craft-anything-0.6.1-linux-x86_64.tar.gz`
- SHA-256：`83ec0730c9117f399122b315c63ed4c3a8d31ac55bddd74cb8b33cd2f76ef704`，本地下载校验一致；
- CLI：`craft-anything-cli 0.6.1`；浏览器 `Chrome/146.0.7680.31`；
- 最终 18/18 个 walkthrough 的每个脚本步骤均为 `status=ok`，成功判定不依赖进程退出码；
- 首页在一个持续 MCP 会话内完成 open → capture → states，避免 CLI 每条命令独立浏览器导致 `no website is open`；
- 证据包：`https://ucn8uzyc4neg.feishu.cn/file/B8ImbS3wxodO2hx2r0McxN8Gnrg`，144 个文件，含最终证据、失败记录、截图、复现脚本和 SHA-256 清单。

craft 的失败过程同样保留：静态检查器要求 `{script: ...}` 包装；DOM 读取需要 Deep mode；详情控件实际角色为 button 而非 tab；文件树需要等待渲染并使用完整 accessible name `SKILL.md 22.3 KB`。这些失败不计入 18 个最终成功场景，也没有被改写成普通浏览器结果。

### 2.2 目标站已实证的架构与契约

| 校验项 | 实证结论 |
|---|---|
| CSR/SSR | 首页、技能列表、插件、MCP、专家包、发布页为约 7.4 KB 的 CSR 壳；技能详情约 54 KB、使用指南约 46 KB，含服务端注入内容。 |
| 响应风格 | `/api/skills` 使用 `{code,data}` 包装；`/api/v1/*` 直接返回业务对象。内部复刻不需要复制这两种历史风格。 |
| 技能排序 | 合法值为 `updated_at/downloads/stars/installs/score`；`trending/newest` 返回 400。报错文案将 installs 误拼为 instals，但 `sortBy=installs` 实测为 200。 |
| 近期飙升 | URL 可写 `sortBy=trending`，但列表 API 不接受该值；首页真正热榜来自 `/api/v1/showcase/trending`。REA 隔离场景未观察到新 `/api/skills`，craft 记录到普通无 sortBy 的 `/api/skills` 和 showcase 请求。两工具共同否定的只是把 trending 透传给列表 API。 |
| 详情五 Tab | 概述、文件、评论、版本历史、评测报告均有公开页面和对应 API；craft 对文件、评论、版本、评测分别完成独立场景。 |
| 文件 | files 清单含 path/size/sha256；单文件 Markdown 可预览并返回文件树。craft `detail-file-preview` 为 7/7 步成功，Evidence `ev_baa0db37a21ec6fcd2d8464ee8c4d82f6b1190d34f46beed2b0af661a902c90c`。 |
| 评论 | 默认 `sort=hot&offset=0&limit=20`，最新为 `sort=new`；两层结构和 replies preview，状态含 visible/passed。 |
| 版本 | 实测样本有 5 个版本及 changelog、安全报告与下载入口。历史版本文本点击在 REA 中未验证，不把该失败扩展成“版本历史不可用”。 |
| 评测 | TRACE：Trust、Reliability、Adaptability、Convention、Effectiveness；样本总分 4.7，维度含 items.score/reason/userReason。 |
| DSH/MCP | DSH 使用通用 plugin 列表、详情与 README；MCP 有 servers 列表、详情、README 和配置示例。 |
| 专家包 | `/api/v1/skillsets` total=54；预研中的 `expert-packages`/`total=2` 口径未获本轮实证。详情通过 `/api/v1/skills/batch` 批量读取成员技能。 |
| 登录 | `/login` 非有效页面；游客点收藏或发表评论弹出微信扫码登录，未产生收藏/评论写请求。游客 `auth/me` 为 401。 |
| 发布 | 游客直开 `/dashboard/publish` 不发生 URL 跳转，同页显示登录要求，且无发布业务接口调用。 |

### 2.3 craft-anything 独立复核索引

| 范围 | craft 最终场景与证据 |
|---|---|
| 首页 | `home`：`ev_d137db84c6f732bab1055004ea7eef6d9bbfd4cc330c3d841d5ef8e70e3fee4e`；首页 capture：`ev_134bca17bf7690c76733ab73a067313c0ab5f3cd1842468f1f5ab26e1c6b4eaa`；states：`ev_04f512894ee8f2b8d6ab910c99d15f1323534b37a81c549aa3af0021324b035d` |
| 全部技能 | `skills-trending`：`ev_00f02b09ca88e8564087e15d0c63b985d9f3af163f03ec175d2eb648f512746c` |
| 文件树 | `detail-files`：`ev_80fcfb0298fb07f7de41c82e33bbab5f813a5f7fa232961649b83cf6c7ca8c00`；预览/返回见 2.2 |
| 评论 | `detail-comments`：`ev_ff196e39cae0908f78601bfbf87de9452f4aff069f252276e5375997711a785b`；游客评论登录：`ev_d18c53fc20b62b6351808c998b5c6c87e011a7b4878840cbf222301fbe57da92` |
| 版本历史 | `detail-versions`：`ev_0f2354abb8b6f3848c28b1b26cc244fa142be25b075284745bfbfbe8178c2f5c` |
| 评测报告 | `detail-evaluation`：`ev_27e338922e5a27bdbce9ac47a2ebfaf9c737cef6735d4590c51400078a81acae` |
| DSH 插件 | 列表 `ev_406cf89394aee3d29dcf902904c5a88b742d457c93308f4eb15970725cb2c05d`；详情 `ev_df93d0919563d62959b150697e327e203e2910f86669dfd7dc066a053c248234` |
| MCP 插件 | 列表 `ev_4042042d027850567826d30d27ed57bfb18431374e10db46811304e6e8fbcfb8`；详情 `ev_7e6312a41a8644e92a2053ab86f1d5c4e486ba026bf51c1b5cb0e62e40321790` |
| 使用指南 | `ev_e68af49601311f85709078b832a7f5c5835ece6f898e8cf2e5c99ed4d67e5442` |
| 专家包 | 列表 `ev_df21c3da79d0b9a0952615aa01288cad7bf9e8179980af9db6ea5dd61320fe5a`；详情 `ev_994dd976b4f60527f1258b8ec3ed37b44ad40e19ebd71227c6d9ddda3013dbc7`；技能模块 `ev_10a30977c6ab2bca9f1be578b7cf700ef4f3b95edb26981145ba96b2eb93eba4` |
| 登录 | 游客收藏 `ev_2e0bed82262e9b237bff077b4f20522501ad31c0ab5f3eccba8778fa62dcfd77`；游客评论见本表评论行 |
| 发布 | `ev_541745bb5f45ef2dfbcabfcd940fa966669e75512f4bd383ae314acea667e914` |

craft 默认只保留网络轮廓，不保留完整响应正文。因此，完整 API 字段仍以 REA `p1/` 与 `p1_rerun/` 为准，craft 用作独立行为、路径、状态和截图复核。

## 3. 现有前后端能力与复用决策

### 3.1 前端具备可扩展的真实工程基础

前端真实栈为 Vite 6.4.3、React 19.2、React Router 6.30、TanStack Query 5、Zustand 5、React Hook Form、Zod 4 和 Tailwind 4，TypeScript 开启 strict。`createBrowserRouter`、页面懒加载、统一 `apiFetch`、React Query queryKey 单点、Zustand 展示偏好与发布草稿、URL 列表状态源均有实现。

API 客户端以同源 `/internal/portal/*`、`/internal/identity/*` 为主，写方法附带 CSRF token、request nonce 和 timestamp；错误使用 Problem Details 映射。登录采用 HttpOnly Cookie、RSA-OAEP 包装 AES-GCM 的密码信封、钉钉 handoff 和安全 returnTo 校验。上述证据见 `src/apis/common.ts:135-180`、`src/apis/auth.ts:26-78`、`src/apis/session.ts:23-38`。

13 个纳入项的代码基础分级为：

| 分级 | 模块 |
|---|---|
| 可直接复用 6 | 首页、全部技能、技能详情、文件树查看、使用指南、登录 |
| 需扩展 4 | 评论、MCP 插件、专家包、发布 |
| 需新增 3 | 版本历史、评测报告、DSH 专属能力 |
| 需重构 0 | 无 |

另有 SSR/SEO 需新增。通用 `ResourceListView`、`ResourceDetailView`、`ResourceCodeViewer` 能承接扩展，不需要因新增版本或评测而推翻组件体系。需要注意：这些分级只说明前端基础，并不代表后端数据已具备，也不代表与 SkillHub 目标完全一致。

### 3.2 `apps/api` 应作为唯一后端扩展基座

后端为 NestJS 10.4 + Kysely 0.28 + PostgreSQL，包含 58 个迁移；对象存储支持 Disk/Garage，上传管线含 ClamAV 和 Ed25519；身份层有 Cookie 会话、RBAC、登录限流、加密信封和钉钉 SSO；应用发布具有事务、审核队列、版本快照、回滚和 Outbox。contracts 18 文件已补齐审计，56 个权限码、ProblemDetails、分页、登录信封、上传 kind 等与实现逐项核对。

19 项后端能力分级为 **12 项可直接复用、3 项需扩展、4 项需新增、0 项需重构**。主要新增项是技能文件级管理、技能/插件/MCP 版本历史开放端点、专家包写路径、指南内容管理。DSH 没有独立资源代码，按通用 plugin 扩展即可。

复用决策的边界如下：

- 不新建第二套 NestJS 服务，不在前端直接连接目标站 API，不复制目标站数据库。
- 新增能力沿用现有 controller/service/repository/tokens、contracts、迁移和上传管线。
- 应用版本快照与审核状态机作为实现模式复用；技能、插件、MCP 仍需自己的历史读取投影，不能直接拿应用端点冒充。
- `portal_skill_files` 表已建但零读写代码，因此“有表”不等于“文件管理已实现”。
- 现有应用 validation-checks 是上传/版本校验，不是 SkillHub TRACE 评测；安全扫描又是另一概念。

### 3.3 必须先小修的契约问题

1. `LOGIN_RATE_LIMITED` 在服务端存在，但未进入 contracts 的登录错误码集合，应补齐。
2. 服务端部分错误码仍用字符串字面量，需逐步改用 contracts 常量或统一 domain-error 登记。
3. `CatalogQuery.sort/page/pageSize` 的契约必填性与 DTO/控制器默认值宽严不齐，需明确 wire 默认值。
4. `PageResult{items,page,pageSize,total}` 与互动 `PaginatedResult{items,total}` 两种分页形状并存；portal 列表 page/pageSize 还有 string 类型，适配层必须统一转换，不能把不一致扩散到新页面。
5. 前端 `portalSortByParam` 现有 downloads→score、updatedAt→latest 映射是内部历史契约，不应与 SkillHub 的 downloads/stars/updated_at/installs/score 枚举混写；需在适配层建立显式映射表和契约测试。

本章区分代码基础分级与目标口径综合分级。每行均保留目标实证、前后端文件证据、差距、复用动作、验收断言和未验证项；CRAFT 交叉复核不改变分级。

## 4.1. 分级口径（两套分级必须分开读）

### 4.1.1 代码基础分级（现有代码底子本身）

只评估现有快照代码的真实程度与可复用底子，不向 SkillHub 目标口径看齐：

- **可直接复用**：仅需部署/接线配置即可上线使用。
- **需扩展**：有可用基础，缺字段、子交互或接口。
- **需新增**：无实质实现，需从零建设。
- **需重构**：现有组织方式阻碍目标契约，需结构性调整。

### 4.1.2 达到 SkillHub 目标口径的综合分级

以实证报告中 skillhub.cn 的游客态实测基线为目标，评估「现有代码 + apps/api 复用改造后，能否达到目标口径」。综合分级独立给出，**不以代码基础分级代替，也不为凑审计计数抹掉目标缺口**。同一模块可能「代码基础可直接复用」但「综合分级需扩展」（例如底座真实、缺目标要求的字段或通道）。

### 4.1.3 全局未验证前提（适用于所有模块）

- 前端全部真实 HTTP 调用本轮均为「API 联通未验证」：未执行真实后端浏览器端到端验收（FE-审计 §7.5，`src/apis/API-INTEGRATION-REPORT.md:103,129`）。
- 后端未连接数据库、测试未执行（BE-审计 §六）；apps/web、apps/worker、infra/、scripts/、根 `tsconfig.base.json` 不在两级快照内（BE-审计 §一、§六）。
- 前端快照缺 4 个构建必需文件（2 个 logo、`deploy/nginx.conf`、`.openai/hosting.json`），不能从快照直接构建，属取材缺口而非代码缺陷（FE-审计 §1）。
- CRAFT 复核边界：craft-anything 0.6.1 官方预编译包已在云主机真实运行（18/18 walkthrough 成功），但其网络正文默认只保留轮廓，Cookie/认证头被丢弃、声明秘密脱敏；**craft 仅复核页面行为、请求路径、HTTP 状态与公开交互，不验证完整 API 响应体字段**，响应体字段以 REA 证据包 `p1/`、`p1_rerun/` 为准（CRAFT README §1）。早期沙箱因 Rust 工具链与网络受限未能运行的旧结论已被本次云主机运行结果替代，旧失败证据仍保留在原 REA 证据包中，不作为现行结论引用。
- 两类工具共同硬边界：未登录、未收藏、未评论、未发布、未支付；登录后回跳、真实写回、发布提交与审核链路均未验证（CRAFT README §1；实证 §4）。


## 4.2. 横切基线与关键修正（逐模块引用的共同事实）

### 4.2.1 渲染模式（CSR / SSR）

- CSR 空壳：首页 `/`、全部技能 `/skills`、插件 `/plugins`、MCP `/mcp`、专家包 `/skillspackage`、发布 `/dashboard/publish`；壳字节 7000–7600，含 `<div id="app">`、`G_captchaAppId="2021704706"`，不含业务正文（实证 §2-1/2/4/5/7/9、§5-A1）。
- SSR 注入：技能详情 `/skills/:owner/:slug`（54432B HTML，动态 `<title>`/description，内联 `window.__SSG_DATA__`，实证 §2-3）；使用指南 `/tutorials`（46439B 内容型 SSR 页，实证 §2-6、§3.6）。
- 现有前端为纯 SPA：`createBrowserRouter`、无预渲染产物、无 og:*/robots/canonical/sitemap（FE-审计 §4.7，`src/router/index.tsx:16`、`index.html:4-12`）。即前端现状全部为 CSR 底子，SSR 能力对目标口径是缺口。

### 4.2.2 API 响应包装（两种 wire 风格，不可混淆）

- `/api/skills` 返回 `{code,data:{skills,total}}`，`code!==0` 抛错（实证 §3.1，bundle `fetchSkillsPage`）。
- `/api/v1/*` 无包装，直接返回裸业务对象；错误形如 `{"error":"unauthorized"}`（实证 §3.1、§3.5）。
- 现有后端：业务端点在 `/internal/*`，成功为裸 JSON DTO、错误为 RFC 7807 Problem Details；存在两种分页形状——列表 `PageResult{items,page,pageSize,total}` 与互动 `PaginatedResult{items,total}`；portal 列表 `page/pageSize` 为 string 类型（BE-审计 §二、§3.2-3/4、§七）。路径前缀与包装风格由网关/前端适配层对齐，不在模块内另起后端。

### 4.2.3 排序与「近期飙升」

- `sortBy` 合法枚举（以 400 报错原文为准）：`updated_at` / `downloads` / `stars` / `installs` / `score`；`sortBy=trending`、`sortBy=newest` 返回 HTTP 400（实证 §3.2-1；`installs` 实测 200、`data.total=234887`，报错文案把 `installs` 误拼为 `instals`）。
- 「近期飙升」Tab（REA + CRAFT 交叉复核）：URL 可带 `trending`（bundle URL 层枚举），但 `mapSortOption` 中 trending 落入 default→`score`，与首屏查询键相同。REA 两个隔离场景在观察窗内未观察到新的 `/api/skills` 请求、列表不变（实证 §3.2-2/3）；CRAFT `skills-trending` 场景记录到普通 `/api/skills?page=1&pageSize=24` 与 `/api/v1/showcase/trending`，同样**没有** `sortBy=trending` 的列表请求（CRAFT 索引 `ev_00f02b09…`）。两工具观察粒度与时序不同，此处不将其差异写成矛盾。
- 共同稳健结论：URL 的 `trending` 不是合法 `/api/skills` 排序值，**复刻时不得把 trending 直接透传给列表 API**；首页真正热榜由 `GET /api/v1/showcase/trending` 提供（REA 实测 200，total:100）。首页「查看更多」链接指向 `/skills?sortBy=trending`（落回 score 列表）（实证 §2-1、§3.2-3、§5-F1）。

### 4.2.4 评论口径

- 排序合法值为 `hot` | `new`（不是 `hot|latest`）：`/comments?sort=hot&offset=0&limit=20`（默认）、`sort=new&limit=20` 均 200（实证 §2-3.2、§3.3）。
- 结构：两层（主评论 + 回复）+ 回复预览 `replies{total,preview}`；字段含 `parentId`、`rootId`、`status:"visible"`、`auditStatus:"passed"`、`total`、`nextCursor`（实证 §2-3.2、§3.3）。本矩阵不要求更深楼层。

### 4.2.5 评测口径（TRACE 五维，不可冒充）

- 评测为 TRACE 体系五维：Trust（信任）/ Reliability（可靠性）/ Adaptability（适用性）/ Convention（规范性）/ Effectiveness（有效性）；接口 dimensions 五键 `{trust, reliability, adaptability, convention, effectiveness}`，每维 `items{score,reason,userReason}`（score 1–5 整数），另有 `summary`/`userSummary`；页面为 recharts 雷达图 + 综合分（实测 4.7 优秀）（实证 §2-3.4、§3.4）。
- 安全扫描 / 应用 `validation-checks` 属另一概念，**不能冒充评测报告**（FE-审计 §5.7；BE-审计 §4.5）。

### 4.2.6 游客拦截口径

- `/login` 不是有效路由：直开返回站内 404「?page not found」，无表单、无 iframe；实际登录形态为站内弹窗（实证 §2-8、§3.5）。
- 游客 `GET /api/v1/auth/me` → HTTP 401 `{"error":"unauthorized"}`，不是空对象（实证 §2-8、§3.5）。
- 游客收藏、发表评论：点触发登录弹窗，实测网络记录中无任何 POST/PUT/DELETE 写请求（实证 §3.1、§5-E1/E2）。
- 游客直开 `/dashboard/publish`：URL 不跳转，同页渲染拦截块「需要登录才能访问 / 该页面需要登录后才能查看，请先登录您的账号」+ 登录按钮；无发布业务接口请求（实证 §2-9、§5-E3）。

### 4.2.7 专家包口径

- 列表 `GET /api/v1/skillsets?page=1&pageSize=200`（一次拉全量），页内条目去重计数 54，接口 `total:54`；详情 `/api/v1/skillsets/{slug}` + `/api/skills/batch` 批量取成员技能（实证 §2-7、§3.1、§5-D3）。**不是** `expert-packages`、不是 total=2。

### 4.2.8 DSH 口径

- DSH 不新建独立资源类型：复用通用 plugin 资源，补专属字段、README 渲染与筛选维度（BE-审计 §4.2「DSH 按 plugin 资源映射」；FE-审计 §5.8、P1-6）。

### 4.2.9 版本历史口径

- 前端现状只有「当前版本卡 + 根级文件平铺」，无历史版本序列、无时间线、无版本列表 API（FE-审计 §5.6）。
- 后端：应用维度版本快照/diff 真实存在；技能/插件/MCP 等 portal 自有资源仅 `current_version_id`，历史端点需新增；应用版本快照只能作为实现模式参考，不能直接充当 portal 资源历史（BE-审计 §4.4）。

### 4.2.10 其他已实证缺口

- MCP：`tools[]` 类型与 API 映射齐备，但页面零消费；`connectionType`/`healthStatus` 已映射未展示（FE-审计 §5.9）。
- 专家包：列表缺搜索、排序、分页（FE-审计 §5.11）。
- 发布：缺审核工作台 UI（5 个审核/生命周期 API 零消费）、缺非 App 类型资产上传、缺单会话回读（FE-审计 §5.13）。
- 登录通道：现有前端弹窗与会话机制可复用；现有后端通道为密码信封 + 钉钉 SSO；目标站实测可见微信扫码。微信/短信/GitHub 等通道是否一比一，属提供方差异与新增工作，**不得称现有钉钉登录等于目标通道**（FE-审计 §4.4、§5.12；BE-审计 §4.1；实证 §2-8、§3.5）。

---


## 4.3. 逐模块矩阵

### 4.3.1 首页

**目标站已实证基线**

- CSR 壳 7429B，运行时渲染 Hero / 企业轮播 / 专家包 / 页脚（实证 §2-1，`p0/home.html`、`s1_home_cta_result.json`）。
- CTA：「浏览全部技能」→ `/skills?sortBy=score`；「查看更多」→ `/skills?sortBy=trending`（实证 §2-1、§5-F1）。
- 首屏并发请求集：`/api/skills?page=1&pageSize=8&sortBy=stars`、`/api/v1/showcase/trending`、`/api/v1/enterprises/featured?pageSize=6`、`/api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified`、`/api/v1/categories`、`/api/v1/auth/me`（实证 §2-1）。其中 `enterprises/featured` 属排除的企业专区，本矩阵不纳入对齐要求。
- CRAFT 复核：walkthrough `home`（`ev_d137db84c6f732bab1055004ea7eef6d9bbfd4cc330c3d841d5ef8e70e3fee4e`，1/1 步，75 条轮廓请求，含 `/api/v1/showcase/trending`、verified plugins、categories、`auth/me`）；首页 MCP 会话 open `ev_0e1056eaa47964349eb43ba40874a9c654ba9e2c672d413a58eb63fe78fffd11`（`auth/me` 401，标题「SkillHub - 专为中国用户优化的 AI Skills 社区」）、capture `ev_134bca17bf7690c76733ab73a067313c0ab5f3cd1842468f1f5ab26e1c6b4eaa`（1440/390 两宽度整页截图与 DOM 轮廓）、states `ev_04f512894ee8f2b8d6ab910c99d15f1323534b37a81c549aa3af0021324b035d`（3/3 控件状态，「人气热榜」tab selected）。复核范围为页面渲染与请求轮廓，未解析响应体。

**前端现有实现（代码基础分级：可直接复用）**

- 路由：`src/router/index.tsx:12`（HomePage lazy）、`:25`（index → HomePage）。
- 页面：`src/pages/home/HomePage.tsx:48`（HomePage）、`:185` HeroSection、`:245` MarqueeBand、`:386` AccordionSection、`:428` AppStack、`:513` CtaBand。
- 数据：`HomePage.tsx:49` `useHomeQuery()`；`src/hooks/common.ts:16-19`；`src/apis/common.ts:311` `getHome()` → `GET /internal/portal/home`，`allowAnonymousRetry: true`（`:316`），fixtures 分支 `:312`。
- 静态文案：`src/apis/home-content.ts:26/:28/:43/:49`；动画含 `prefers-reduced-motion` 降级（`HomePage.tsx:71-72`）与 ScrollTrigger 刷新时序（`:145-148`）。
- 类型：`HomePayload`（`src/apis/common.ts:296-309`：apps/skills/plugins/mcps/departments/skillPackages/updates）。
- 证据出处：FE-审计 §5.1。

**后端现有实现（代码基础分级：可直接复用）**

- `GET /internal/portal/home`（`portal.controller.ts:56`）→ `PortalService.home`（`portal.service.ts:74-100`）并行聚合；含受众隔离与缓存策略（BE-审计 §4.2、§五「首页聚合」行）。
- 现有聚合段对应 HomePayload 七组；实证基线中的 trending 专区段、verified plugins 段、categories 段在后端 home 聚合中的对应关系需在联调时逐项核对。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 首页 CSR 定位与现有 SPA 一致，渲染模式不构成缺口。
- 缺口 1：目标首页「真正热榜」来自 `/api/v1/showcase/trending`（total:100），现有 home 聚合未见等价 trending 段；需补该聚合数据。
- 缺口 2：目标首页 plugins 段带 `scope=verified` 与分类依赖，现有插件投影的审核/校验口径需对齐。
- 缺口 3：CTA 链接口径——「查看更多」指向 `/skills?sortBy=trending`（URL 层允许、列表落回 score）；该链接行为属目标现状，前端需按此口径保留，不擅自改成新排序请求（见 3.2）。
- 企业轮播/`enterprises/featured` 属排除模块，不计入本模块差距。

**复用 apps/api 的改造动作**

- 复用 `PortalService.home` 并行聚合模式，在响应内补 trending 段（可内联 home 响应，或新增 `showcase/trending` 读端点，不另起后端命名空间）。
- 复用现有 plugins 列表投影补 `scope=verified` 过滤；分类段复用现有 categories 查询。
- 前端复用 `getHome()` + `home-content.ts` 文案层，仅调整聚合段消费与 CTA href。

**可执行验收断言**

- GET `/` 返回 CSR 壳（7000–7600B、含 `<div id="app">` 与 `G_captchaAppId`），不含业务正文（实证 §5-A1）。
- 首页并发请求含 trending 端点（`/api/v1/showcase/trending` 或其内部等价聚合）。
- DOM 中断言「浏览全部技能」href === `/skills?sortBy=score`、「查看更多」href === `/skills?sortBy=trending`（实证 §5-F1）。
- 游客态 `auth/me` 401 不阻断首页渲染。

**未验证项**

- 登录后首页个性化内容（硬边界：未登录）。
- home 聚合 count 双查询的性能与缓存表现（BE-审计 §八-P2-3 列为压测项）。
- CRAFT 仅复核首页渲染与请求轮廓，未解析聚合响应体字段；响应体以 REA `p1/` 证据为准。

---

### 4.3.2 全部技能

**目标站已实证基线**

- CSR；默认 `/skills?sortBy=score`（实证 §2-2）。
- 排序 Tab 为普通 button（`dt-eid="skills-sort-tab"`，`dt-remark="sort=score|trending|stars|updated_at"`），非 ARIA tab；「收藏量」实发 `sortBy=stars&order=desc`，「最近上新」实发 `sortBy=updated_at&order=desc`（实证 §2-2、§1-F10、§5-B4/B7）。
- 搜索：填 Excel + Enter → `/skills?keyword=Excel&sortBy=score`，结果命中 `kunlungrowth/excel`（实证 §2-2、§5-B6）。
- `sortBy` 合法五值：`updated_at/downloads/stars/installs/score`；`trending`/`newest` 400（实证 §3.2-1）。
- 「近期飙升」的稳健口径是不得把 `trending` 透传为列表排序值。REA 隔离观察窗未捕获新列表请求；CRAFT 另记录普通列表请求与 `/api/v1/showcase/trending`，两者均无 `sortBy=trending`（见 2.3）。
- CRAFT 复核：walkthrough `skills-trending`（`ev_00f02b09ca88e8564087e15d0c63b985d9f3af163f03ec175d2eb648f512746c`，3/3 步）：从 `/skills?sortBy=score` 点击进入 `/skills?sortBy=trending`；轮廓请求为普通 `/api/skills?page=1&pageSize=24`、`/api/skills?page=1&pageSize=24&sortBy=score&order=desc` 与 `/api/v1/showcase/trending`，无 `sortBy=trending` 列表请求。仅复核路径与请求轮廓，未解析列表响应体。

**前端现有实现（代码基础分级：可直接复用）**

- 路由：`src/router/skills.tsx:10` `path: "skills"`。
- 页面：`src/pages/skills/SkillsPage.tsx:7-13`（`useListUrlState`、`useSkillsQuery`、展示偏好，标题「全部技能」）。
- 组件：`src/components/common/ResourceListView.tsx:35` 泛型列表；排序 ToggleGroup `:75-90`；搜索 `:92-99`；分类 Select `:108-128`；网格/列表 `:128-145`；分页 `:189-197`（仅 total > pageSize 出现）。
- 状态：URL 唯一状态源 `src/hooks/common.ts:33-44`（非 page 变更重置 page=1，`:39`；`replace: true`，`:41`）；Zod 归一化 `src/schemas/common.ts:15-39`。
- API：`src/hooks/skills.ts:10` → `src/apis/skills.ts:26-29` `listSkills` → `fetchResourceList("/internal/portal/skills", query, mapSkillSummary)`（`src/apis/common.ts:272`，匿名重试 `:285`）。
- 类型：`SkillSummary`（`src/types/skills.ts:3-7`，含 trigger/environments）；映射 `src/apis/skills.ts:5-13`。
- 排序参数单点映射：`portalSortByParam`（`src/apis/common.ts:262-266`，现有 downloads→score、updatedAt→latest 映射）。
- 证据出处：FE-审计 §5.2。

**后端现有实现（代码基础分级：可直接复用）**

- portal 列表：`GET /internal/portal/skills`（`portal.controller.ts:86`）→ `listNativeRows`（`portal.repository.ts:956-977`，查 `portal_skills`）；plugins/mcps 同构复用 nativeConfig 映射（`portal.repository.ts:128-147`）。
- catalog 域：`GET /internal/catalog`（`catalog.controller.ts:73`）→ pg_trgm 相似度 + 拼音/首字母搜索（`catalog.repository.ts:129-176`）、分类/标签/类型过滤、排序、分页（`count` 与 `items` 同条件，`:234-249`）。
- 注意：catalog 排序枚举为 4 值 `recommended/latest/popular/rating`（`catalog.dto.ts:278-279`；`contracts:catalog.ts:75`），与目标五值 `sortBy` 不同集。
- 证据出处：BE-审计 §4.2、§4.7、§五「全部技能/技能详情列表」行。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 列表/搜索/分页/URL 状态底座真实可复用。
- 缺口 1：排序枚举需对齐目标五值 `updated_at/downloads/stars/installs/score`；现有 `portalSortByParam` 的 downloads→score、updatedAt→latest 遮蔽映射需按目标口径收敛（FE-审计 §7.5-5 亦登记 score/downloads/rating 非稳定契约）。
- 缺口 2：`installs`、`downloads` 字段投影在现有 portal 行模型中是否齐备需联调核对；目标 `installs` 有基线总量（234887，允许增长）。
- 缺口 3：搜索参数名/口径需对齐目标 `keyword`；现有 catalog 模糊搜索能力可复用。
- 缺口 4：「近期飙升」Tab 应保持 URL=trending 但不透传该排序值；首页热榜使用 showcase。若产品决定改为真实列表排序，必须新增合法枚举并同步修改前后端，不得把 CRAFT 的普通列表请求误写为 trending 排序请求。
- 两种分页形状与 page 为 string 的适配（BE-审计 §3.2-4）由前端适配层处理。

**复用 apps/api 的改造动作**

- 复用 portal skills 列表与 catalog 搜索/过滤/分页链路；在现有列表端点补五值排序枚举与 installs/downloads/stars/score/updated_at 字段投影。
- 搜索复用 catalog pg_trgm/拼音能力，参数出口对齐 `keyword`。
- 不新建列表服务、不新建表族。

**可执行验收断言**

- `GET /api/skills?page=1&pageSize=24&sortBy=score&order=desc` → `code===0` 且 `data.skills.length>0`、`data.total>0`（实证 §5-B1）。
- `sortBy=trending`、`sortBy=newest` → HTTP 400 且 message 含「sortBy 不支持」（实证 §5-B2）。
- 五值 `updated_at/downloads/stars/installs/score` 全部 HTTP 200（`installs` total 基线 234887，允许增长）（实证 §5-B3）。
- 点「收藏量」发出 `sortBy=stars&order=desc`；点「最近上新」发出 `sortBy=updated_at&order=desc`（实证 §5-B4）。
- 点「近期飙升」：URL 变为 `sortBy=trending`，且不得出现 `sortBy=trending` 的 `/api/skills` 请求；允许出现普通列表请求与 `/api/v1/showcase/trending`。若改为真实排序，则同步断言新合法枚举与结果变化（REA §5-B5 + CRAFT `skills-trending`）。
- 搜索 Excel：URL 含 `keyword=Excel` 并发出对应请求，首屏结果 >0（实证 §5-B6）。
- 定位器用 `[dt-remark='sort=trending']`，不用 `role=tab`（实证 §5-B7、§1-F10）。

**未验证项**

- `installs`/`downloads` 在现有后端的数据齐备性。
- 搜索召回率与拼音/首字母命中在目标词表下的表现。
- 前端 E2E 与真实后端联调均未执行（FE-审计 §7.5/§7.6）。

---

### 4.3.3 技能详情

**目标站已实证基线**

- SSR 注入：54432B HTML，动态 `<title>多引擎搜索 - SkillHub</title>` 与动态 description，内联 `window.__SSG_DATA__`（含 `skillDetail/rawSkillDetail/latestVersion/securityReports`）（实证 §2-3）。
- 首屏并发：`/api/v1/skills/{slug}/files?version=3.0.4&namespace=zcwl`、`/evaluation`、`/token-usage`、`/recommendations`、`/open/skills/{slug}/versions/3.0.4/signature`（实证 §2-3）。
- 五个 Tab：overview / files / comments / versions / evaluation（实证 §2-3）。
- CRAFT 复核：walkthrough `detail-files`（`ev_80fcfb0298fb07f7de41c82e33bbab5f813a5f7fa232961649b83cf6c7ca8c00`，3/3 步）打开 `/skills/zcwl/multi-search-engine` 并切到文件 Tab；轮廓请求含 files、evaluation、recommendations、token-usage、signature 段。仅复核页面与请求轮廓，SSR 注入字节数与响应体字段以 REA `p0/detail.html`、`p1/` 为准。

**前端现有实现（代码基础分级：可直接复用）**

- 路由：`src/router/skills.tsx:11` `skills/:userId/:skillSlug`。
- 页面：`src/pages/skills/SkillDetailPage.tsx:10-24`（useParams、`useSkillQuery`、pending/error/notFound、落入 `ResourceDetailView`）。
- 组件：`src/components/common/ResourceDetailView.tsx:41`（508 行）；面包屑 `:73-85`；头部 `:86-128`；Tabs `:130-138`；DetailPanel `:144-162`；DetailSidebar `:164-200`。
- Tab 集合：`buildTabs(hasFiles)` `:36-39`；无文件时 5 项 `resourceTabs`（`src/apis/static-data.ts:211-217`：概述/版本与文件/安装与使用/评论/安全报告），有文件时在 index 2 后插入 code。
- Tab 防越权：`:44-46` URL tab 仅在属于当前集合时生效，否则回落 overview。
- API：`src/hooks/skills.ts:11` → `src/apis/skills.ts:31-36` `getSkill` → `GET /internal/portal/skills/:userId/:slug`（匿名重试 `:33`），`installCommand` 取自 metadata（`:35`）。
- 类型：`SkillDetail`（`src/types/skills.ts:9-12`）、`ResourceDetail`（`src/types/common.ts:78-86`）；类型收窄 `src/utils/resource-detail.ts:14-28`。
- 证据出处：FE-审计 §5.3。

**后端现有实现（代码基础分级：可直接复用）**

- `GET /skills/:ownerEmployeeId/:slug`（`portal.controller.ts:97`）→ `findNative`（`portal.repository.ts:998-1018`）。
- skill/plugin/mcp 为「资源壳」模型：版本仅落 `*_versions` 一条（`saveVersion`，`repository:379-405`）。
- 证据出处：BE-审计 §4.2。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 统一详情视图与类型收窄底座可复用。
- 缺口 1（渲染模式）：目标详情为 SSR（动态 title/description + `__SSG_DATA__`），现有前端为纯 CSR SPA，需补预渲染或服务端渲染注入（FE-审计 §4.7 登记为未实现）。
- 缺口 2（并发数据段）：目标首屏并发 files/evaluation/token-usage/recommendations/signature；现有详情出口仅承载基础资源壳，evaluation、recommendations、token-usage、签名段需补（evaluation 见 3.7，文件树见 3.4）。
- 缺口 3（概念区分）：现有 `securityReports`/安全报告与目标 `evaluation` 评测是两套概念，不可互相替代。
- 详情 Tab 集合需按目标五 Tab 对齐（overview/files/comments/versions/evaluation）。

**复用 apps/api 的改造动作**

- 复用 `findNative` 详情契约与 metadata 白名单收窄（`src/apis/common.ts:230-243` 模式）。
- 在详情出口聚合 evaluation/recommendations 段；files、versions、signature 按对应模块端点补齐。
- SSR/预渲染在现有 Vite SPA 基座上扩展，不重写详情组件分层。

**可执行验收断言**

- GET `/skills/:owner/:slug` HTML ≥50000B，`<title>` 含技能名，且含 `window.__SSG_DATA__.skillDetail`（实证 §5-A2）。
- 切 Tab 必发对应请求（files/comments/versions/evaluation，见各模块断言）。
- 缺版本/安全报告时显示「未知」，不伪造成功（FE-审计 tests/portal.test.tsx:926 既有断言口径）。

**未验证项**

- SSR 方案选型（构建期预渲染 vs 请求时 SSR）与部署承载。
- signature、token-usage、recommendations 端点在现有后端的对应实现。
- 详情页 SEO/分享卡片（og:*）未实现（FE-审计 §4.7）。

---

### 4.3.4 文件树

**目标站已实证基线**

- 切 tab=files：`GET /api/v1/skills/{slug}/files?version=3.0.4&namespace=zcwl`；`count:4`：`SKILL.md`（22864B）、`references/engines.md`（6717B）、`references/operators.md`（3804B）、`scripts/multi_search.py`（35694B）；默认版本 v3.0.4（实证 §2-3.1，`p1/files.json`）。
- 读正文：`GET .../file?path=SKILL.md&version=3.0.4`，正文渲染进 `markdown-body`（实证 §2-3.1，`p1/file_skill_md_followed.txt`）。
- CRAFT 复核：`detail-files`（`ev_80fcfb0298fb07f7de41c82e33bbab5f813a5f7fa232961649b83cf6c7ca8c00`）页面出现 4 个文件及树节点；`detail-file-preview`（`ev_baa0db37a21ec6fcd2d8464ee8c4d82f6b1190d34f46beed2b0af661a902c90c`，7/7 步）打开 `SKILL.md 22.3 KB` 预览并返回文件树。文件正文内容以 REA 响应体为准，CRAFT 仅复核预览/返回交互与请求轮廓。

**前端现有实现（代码基础分级：可直接复用）**

- 入口：detail.files 非空时出现 code tab（`ResourceDetailView.tsx:37-38`）；面板 `:151` `detail.files ? <ResourceCodeViewer files={detail.files} /> : null`。
- 组件：`src/components/common/ResourceCodeViewer.tsx:118-136`（react-arborist `Tree<ResourceFileNode>`，`height=430` `:121`、`rowHeight=34` `:122`）、`FileTreeNode` `:249`。
- 高亮：PrismLight `:13`；`registerLanguages()` `:41`，组件内 `useMemo(registerLanguages, [])` `:189`。
- 复制：`navigator.clipboard.writeText` `:196`；非安全上下文回退 `document.execCommand("copy")` `:198-205`。
- 依赖隔离：`src/components/common/index.ts:12-15` 故意不 barrel 导出，避免 216 kB 查看器依赖进首屏。
- 类型：`ResourceFileNode`（`src/types/common.ts:88-97`，`children?` 递归）。
- 证据出处：FE-审计 §5.4。

**后端现有实现（代码基础分级：需新增）**

- `portal_skill_files` 表已建（迁移 0053:33-43），但全仓库零读写代码（BE-审计 §4.2）。
- 应用详情 metadata 投影仅扁平列表（path=文件名，仅 scan passed），无目录层级（`portal.repository.ts:1349-1372`；BE-审计 §4.4）。
- 结论：技能文件级管理（列表/读/目录层级/版本维度）在后端无实现代码。

**达到 SkillHub 目标口径的综合差距（综合分级：需新增）**

- 前端树组件、语法高亮、剪贴板降级可复用。
- 缺口 1：后端文件列表端点（按 version 返回目录树结构，含 references/、scripts/ 两级路径）不存在。
- 缺口 2：单文件正文读取端点（path + version）不存在。
- 缺口 3：文件与版本维度绑定（`files?version=`）在现有资源壳模型中未落地。
- 扁平 metadata 文件投影不能直接充当目录树。

**复用 apps/api 的改造动作**

- 复用既有 unified-upload kind 策略与 storage 双驱动管线（`packages/server/src/application/storage.port.ts:1-19`）、应用 metadata files 投影模式。
- 在 portal 域新增 files list/get 端点，复用 controller/service/repository/tokens 既有分层；`portal_skill_files` 表已备，不新建表族。
- 前端复用 `ResourceCodeViewer`，补 files 数据接入与版本维度参数。

**可执行验收断言**

- files 接口 `count>=1`（基线 4）；路径含至少两级目录（`references/`、`scripts/`）（实证 §5-C1）。
- file 接口按 `path` + `version` 返回正文且非空（实证 §5-C1）。
- 文件树节点可展开/折叠，代码块高亮与复制可用；无文件时 code tab 不出现。

**未验证项**

- 大文件/二进制文件处理策略。
- 文件访问权限与受众隔离在文件级的生效情况。
- 历史版本文件联动（与 3.6 版本历史点选联动一起未验证，实证 §4）。

---

### 4.3.5 评论

**目标站已实证基线**

- 切 tab=comments：`GET /api/v1/skills/{slug}/comments?sort=hot&offset=0&limit=20`；点「最新」→ `sort=new&limit=20`（实证 §2-3.2、§3.3）。
- 结构：`total:12`，字段 `parentId/rootId/replies{total,preview}/status:visible/auditStatus:passed`，`nextCursor` 存在；两层 + 回复预览（实证 §3.3）。
- 游客空发评论：点「发表评论」弹微信扫码登录，无评论创建请求（实证 §2-3.2、§5-E2）。
- CRAFT 复核：`detail-comments`（`ev_ff196e39cae0908f78601bfbf87de9452f4aff069f252276e5375997711a785b`，3/3 步）捕获 `comments?sort=hot&offset=0&limit=20&namespace=zcwl`，页面有热门/最新/发表评论；`guest-comment-login`（`ev_d18c53fc20b62b6351808c998b5c6c87e011a7b4878840cbf222301fbe57da92`，4/4 步）点「发表评论」仅触发 `GET /api/v1/auth/wechat/qrcode` 与微信 qrconnect，无评论写请求。CRAFT 本轮只复核到 `hot` 排序轮廓；`new` 排序与回复预览字段以 REA `p1/comments_hot.json` 等响应体为准。

**前端现有实现（代码基础分级：需扩展）**

- 组件：`ResourceDetailView.tsx:430-494` Comments；输入区 `:308` CommentComposer；`COMMENT_MAX_LENGTH=4000` `:296`。
- 交互：`:432-433` `useResourceComments`/`useCreateComment`；`:434` `useRequireLogin()`；`:441` 提交前 `requireLogin(...)`；`:463` `startReply` 需登录。
- 层级：`:489` `<CommentList comments={query.data} onReply={startReply} />`；`ResourceComment.replies`（`src/types/common.ts:99-106`）——replies 内不再嵌套（FE-审计 §5.5 结论）。
- 锚点：`:457-461` `#comment-` 平滑滚动，等列表渲染完成。
- API 读：`src/apis/common.ts:382-385` `listResourceComments` → `GET /internal/portal/{type}/{id}/comments`（匿名重试 `:384`）。
- API 写：`:387-389` `createResourceComment` → POST，body `{body, parentCommentId}`。
- 树组装：`:366-380` `mapResourceCommentTree`（按 parentCommentId 反查挂载，根级 parentCommentId==null）。
- 缓存：`src/hooks/common.ts:51-59` `useCreateComment` 成功后 invalidate comments 与 dashboard commentsRoot。
- 证据出处：FE-审计 §5.5。

**后端现有实现（代码基础分级：可直接复用；portal 评论需扩展）**

- 应用评论：`/internal/applications/:id/interactions/comments` 等（`interaction.controller.ts:60-309`），分页 `PaginationQueryDto`（page/pageSize ≤200，`pagination.dto.ts:8-25`）；响应 `PaginatedResult{items,total}`，契约与 `contracts:interaction.ts` 对齐（BE-审计 §4.3、§3.1）。
- 完整 CRUD + 举报 + 隐藏 + 匿名（BE-审计 §五「应用评论/互动」行）。
- Portal 资源评论：`portal.controller.ts:320-332`，`portal.service.ts:463` 直接 `repository.listComments`，返回全量列表、无分页（BE-审计 §4.3）。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 评论树组件、登录续做、字数上限、锚点定位底座可复用。
- 缺口 1：排序段——目标 `hot|new` 二档开关；现有前端未见排序切换 UI，后端 portal 评论查询未见 sort 参数。
- 缺口 2：回复预览 `replies{total,preview}` 与 `rootId/parentId`、`status/auditStatus` 字段投影需补齐。
- 缺口 3：portal 评论需分页/游标（`offset/limit` 或既有 page/pageSize），现状全量返回。
- 目标口径为两层 + 预览，**不要求更深楼层**；现有两层结构与目标一致，不向三层以上扩展。
- 点赞/更深楼层在实证中未观察到目标证据，列为未验证，不擅自加入。

**复用 apps/api 的改造动作**

- 复用 interaction 域评论 CRUD、举报/隐藏/匿名能力；portal 评论端点补 `sort(hot|new)`、分页游标、rootId/parentId/reply preview/status 投影。
- 不新建评论域；前端复用 `mapResourceCommentTree` 与 CommentList，补排序切换与预览渲染。

**可执行验收断言**

- `sort=hot&offset=0&limit=20` 200；点「最新」`sort=new&limit=20` 200；sort 仅接受 `hot|new`（实证 §5-C2）。
- 响应含 `parentId/rootId/replies{total,preview}/status/auditStatus`；两层结构，预览不展开更深楼层。
- 游客点「发表评论」→ 出现登录弹窗，全程无 POST/PUT/DELETE 评论请求（实证 §5-E2）。
- 提交后评论树刷新并定位到新评论锚点。

**未验证项**

- 点赞、举报在目标站的公开表现（实证未覆盖）。
- 评论写入后的通知回写与审计记录（硬边界：未写）。

---

### 4.3.6 版本历史

**目标站已实证基线**

- 切 tab=versions：`GET /api/v1/skills/{slug}/versions?namespace=zcwl`；页面渲染 5 个时间线节点，changelog 全文可读（v3.0.4 / v3.0.2 / v3.0.1 - MIT license, 分类: knowledge-management）；接口返回 3.0.4/3.0.2/3.0.1/3.0.0/2.1.5（实证 §2-3.3，`p1/versions.json`）。
- 点选历史版本的交互未验证：`div:text-is('v3.0.2')` 定位超时，时间线节点非可点击文本（实证 §1.2-s9b、§4）。
- CRAFT 复核：`detail-versions`（`ev_0f2354abb8b6f3848c28b1b26cc244fa142be25b075284745bfbfbe8178c2f5c`，3/3 步）捕获 `versions?namespace=zcwl`，页面出现 v3.0.4 与下载入口；版本清单响应体以 REA `p1/versions.json` 为准。CRAFT 场景同样未覆盖点选历史版本联动。

**前端现有实现（代码基础分级：需新增）**

- Tab 名为「版本与文件」（`src/apis/static-data.ts:213`），非「版本历史」。
- 实际内容：单张当前版本卡（`ResourceDetailView.tsx:225-236`：`detail.version` 显示 v{n} 或「版本未知」，副标题「当前稳定版 · {日期}」，右侧 StatusBadge）+ 根级文件平铺列表（`:237-248`）+ 一行资产说明（`:252`）。
- 全仓无 versionHistory 实现；`src/apis/skills.ts/source.ts/apps.ts/common.ts` 未发现任何 `GET .../versions` 调用（FE-审计 §5.6）。
- 参考材料：`docs/design-references/skillhub-cn/captured/skill-detail.md:57`（仅参考，非实现）。

**后端现有实现（代码基础分级：应用维度可直接复用；技能/插件/MCP 维度需新增）**

- 应用维度：`GET /applications/:id/versions`（`application.controller.ts:743`）→ `listVersions`（`repository:888`）+ snapshot（`:763`）+ diff（`:787`），基于 `application_version_snapshots`（`submitDraft` 事务内写入，`application.service.ts:378`）（BE-审计 §4.4）。
- Portal 自有资源：仅 `current_version_id`，无版本历史/diff 端点；技能/插件/MCP 历史端点需新增（BE-审计 §4.4、§五「技能版本历史/diff」行）。
- 应用版本快照只能作为实现模式参考，不能直接充当 portal 资源历史。

**达到 SkillHub 目标口径的综合差距（综合分级：需新增）**

- 前端：无版本时间线组件、无版本列表 API 接入、无 changelog 展示；现有当前版本卡可保留并作为时间线末端节点。
- 后端：技能/插件/MCP 均缺版本历史读端点与 changelog 字段；应用快照表结构不可直接套用。
- 版本间 diff、回滚、点选版本联动文件树，目标站未实证为可用交互，列为未验证。

**复用 apps/api 的改造动作**

- 复用应用版本快照/diff 的实现模式（事务内写版本记录、版本详情投影），在 portal 资源版本表上新增 `GET /portal/{type}/{id}/versions` 与版本详情/changelog 端点。
- 前端新增时间线面板（节点 + changelog），保留当前版本卡；`resourceTabs` 保留 versions 项但面板由「当前版本+文件平铺」改为时间线并存。

**可执行验收断言**

- `GET .../versions` 200，`versions.length>=1`（基线 5：3.0.4/3.0.2/3.0.1/3.0.0/2.1.5）（实证 §5-C3）。
- DOM 时间线圆点计数 === `versions.length`（实证 §5-C3）。
- 每个节点版本号与 changelog 全文可读。
- 无历史版本数据时显示空态，不伪造版本序列。

**未验证项**

- 点选历史版本后文件树/正文是否联动（实证 §4）。
- 版本 diff、回滚在目标站的口径。
- 插件/MCP 版本历史与技能是否同构（后端仅应用维度有实现可参照）。

---

### 4.3.7 评测报告

**目标站已实证基线**

- 切 tab=evaluation：渲染 recharts 雷达图（polar-angle-axis tick 含 A 适用性 / C 规范性 等）；文案「TRACE 评测体系」五维：Trust 信任 / Reliability 可靠性 / Adaptability 适用性 / Convention 规范性 / Effectiveness 有效性；综合 4.7 优秀 (AI 评分)（实证 §2-3.4）。
- 接口 `/api/v1/skills/{slug}/evaluation`：dimensions 五键 `{adaptability,convention,effectiveness,reliability,trust}`，每维 `items{score,reason,userReason}` + `summary/userSummary`（实证 §3.4）。
- CRAFT 复核：`detail-evaluation`（`ev_27e338922e5a27bdbce9ac47a2ebfaf9c737cef6735d4590c51400078a81acae`，3/3 步）捕获 evaluation 接口，页面出现 TRACE、Trust、Reliability、4.7 文案；五维分值与理由字段以 REA `p1/evaluation.json` 响应体为准，CRAFT 未解析图形坐标与逐维分数。

**前端现有实现（代码基础分级：需新增）**

- `src/` 内「评测 / evaluation / report（评测语义）」无命中；resourceTabs 仅 5 项（`static-data.ts:211-217`）；DetailPanel switch 仅 6 分支（`ResourceDetailView.tsx:144-162`），无 evaluation/report 分支；`src/types/` 无评测 interface；无评测 API（FE-审计 §5.7）。
- 唯一痕迹：参考抓取 `skill-detail.md:59` 的「评测报告」按钮（仅参考材料）。
- 易混淆项：security tab 与 `AppDetail.latestSecurityReport`（`src/types/apps.ts:13`）是安全扫描，与评测不同概念，不可混同（FE-审计 §5.7）。

**后端现有实现（代码基础分级：需扩展）**

- 现有读端点：`GET /internal/applications/versions/:versionId/validation-checks`（`application.controller.ts:428-442`）→ `listValidationChecks`（`service:516`，含 actor 可读性断言；`repository:1178`）；校验项在版本事务内由已验证 upload 派生落库（幂等 upsert），未签名制品落 warning 进人工确认（`application.service.ts:527-540` 注释）（BE-审计 §4.5）。
- 该端点属应用校验/安全口径，**不是 TRACE 五维评测**；评测任务执行/报告生成链路需新增（BE-审计 §五「评测报告」行：读端点已有，若需评测任务执行/报告生成则需新增）。

**达到 SkillHub 目标口径的综合差距（综合分级：需新增）**

- 评测模型、五维契约、雷达图面板、evaluation 端点均不存在。
- 严禁以安全扫描结果或应用 `validation-checks` 冒充 TRACE 评测报告；两者可在详情页分区并存，但字段与面板不可互换。
- 综合分、AI/用户口径区分（`summary`/`userSummary`、`reason`/`userReason`）需在契约中落位。

**复用 apps/api 的改造动作**

- 复用 portal 资源 detail 契约与 capabilities 投影模式，新增 portal 资源 evaluation 读端点；五维键 `trust/reliability/adaptability/convention/effectiveness`，items `{score,reason,userReason}`、summary/userSummary。
- 前端在 `resourceTabs` 增加 evaluation 项、DetailPanel 加 case、新增 EvaluationPanel（雷达图 + 五维明细 + 空态）。
- 评测分数的生成/任务执行链路是否纳入本期后端范围，列为未验证；不在本矩阵臆造执行管线。

**可执行验收断言**

- `GET .../evaluation` 200；`Object.keys(dimensions)` 恰为 `{trust,reliability,adaptability,convention,effectiveness}`；每维 items 非空且 score ∈ [1,5]（实证 §5-C4）。
- DOM 含 recharts 雷达节点（`recharts-polar-angle-axis-tick` 节点数 ≥5）（实证 §5-C4）。
- 无评测数据时展示空态，不伪造分数（对齐 FE-审计 §5.7 既有「缺字段不伪造」测试口径）。
- 安全报告面板与评测面板分别取数，不互相顶替。

**未验证项**

- 评测分数来源（AI 生成 / 用户反馈）与评测任务执行链路。
- 雷达图 SVG 坐标与每维分数的逐一对齐（实证 §4）。
- 插件/MCP/专家包是否有同口径评测（实证仅覆盖技能详情）。

---

### 4.3.8 DSH 插件

**目标站已实证基线**

- `/plugins` CSR（壳 7432B）；列表 `GET /api/v1/plugins?page=1&page_size=24&sort=stars&scope=verified` + `/api/v1/plugins/categories`（实证 §2-4）。
- 详情 `GET /api/v1/plugins/{owner}/{slug}` + `/readme`（readme 302→COS，跟随正文 33167B）；首页/详情出现 DSH 标识（实证 §2-4，`p1/plugin_readme_followed.json`）。
- CRAFT 复核：`plugins-list`（`ev_406cf89394aee3d29dcf902904c5a88b742d457c93308f4eb15970725cb2c05d`，1/1 步）发出 `plugins?page=1&page_size=24&sort=stars&scope=verified` 与 `plugins/categories`；`plugin-detail`（`ev_df93d0919563d62959b150697e327e203e2910f86669dfd7dc066a053c248234`，1/1 步）打开 `/plugins/dsh-market/dsh-market` 并请求详情与 `/readme`。readme 正文以 REA 响应体为准，CRAFT 仅复核请求轮廓与页面渲染。

**前端现有实现（代码基础分级：需新增（DSH 专项）；通用插件底座可直接复用）**

- `src/` 内 DSH / dsh / harness / DeepSeek 无命中（FE-审计 §5.8）。
- 通用插件模型仅 `repositoryUrl`、`syncStatus`（`src/types/source.ts:3-13`）；映射 `src/apis/source.ts:17-18`，白名单三态 `synced|...`。
- 详情页未渲染 repositoryUrl/syncStatus：Install 只消费 `installCommand`（`ResourceDetailView.tsx:259-265`），repositoryUrl/syncStatus 仅出现在发布表单（`src/pages/dashboard/PublishPage.tsx:47,124,479-482`）。
- 参考材料：`docs/design-references/skillhub-cn/captured/plugin-detail.md:39,49,96`（仅参考）。

**后端现有实现（代码基础分级：需扩展）**

- 无 "DSH" 字样代码（grep 0 命中）；DSH 按 plugin 资源映射；plugins 复用 nativeConfig 映射（`portal.repository.ts:128-147`）（BE-审计 §4.2）。
- plugin 资源壳可用，但无 DSH 专属语义/文件能力（BE-审计 §五「DSH 插件（映射为 plugin）」行）。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 不新建 DSH 独立资源类型。
- 缺口 1：plugin metadata 补 DSH 专属字段（如 runtime/runtimes 含 `dsh`、DSH 兼容性标识）及 schema 校验。
- 缺口 2：列表补 DSH/runtime/scope 筛选维度；详情页渲染 DSH 标识、repositoryUrl、syncStatus。
- 缺口 3：README 渲染链路（目标 readme 302→COS 取正文）需前端跟进；现有插件详情未见 readme 段。

**复用 apps/api 的改造动作**

- 复用通用 plugin 资源壳与 nativeConfig 映射；metadata jsonb 扩展专属字段（BE-审计 §八-P2-1 建议：metadata jsonb 加 schema 校验或独立 kind，但不新建表族）。
- 列表端点补 runtime/scope 筛选；详情出口补 readme 正文投影。
- 前端复用插件列表/详情底座，补标识与 readme 区块。

**可执行验收断言**

- GET `/plugins` 发出 plugins 列表请求（含 `scope=verified` 口径）与 categories 请求（实证 §5-D1）。
- 详情发出 plugin 详情 + readme 请求，readme 正文非空（实证 §5-D1）。
- DSH 标识在列表卡片与详情页可见；按 runtime=dsh 筛选可命中对应条目。

**未验证项**

- DSH 标识的具体字段语义与取值清单（目标站 bundle/页面细节未逐条提取）。
- DSH 插件安装命令与通用插件是否有差异。

---

### 4.3.9 MCP 插件

**目标站已实证基线**

- `/mcp` CSR；列表 `GET /api/v1/mcp/servers?page=1&pageSize=24&sortBy=updated_at&order=desc` + `/api/v1/mcp/categories`；详情 `GET /api/v1/mcp/servers/{slug}` + `/readme`（2885B）；页面含 npx 安装命令（实证 §2-5）。
- CRAFT 复核：`mcp-list`（`ev_4042042d027850567826d30d27ed57bfb18431374e10db46811304e6e8fbcfb8`，1/1 步）发出 mcp servers 列表与 categories；`mcp-detail`（`ev_7e6312a41a8644e92a2053ab86f1d5c4e486ba026bf51c1b5cb0e62e40321790`，1/1 步）打开 `/mcp/mcp-server-tapd`，请求详情与 `/readme`，页面含配置说明。tools 清单与连接状态字段以 REA 响应体为准，CRAFT 仅复核轮廓。

**前端现有实现（代码基础分级：需扩展）**

- 路由：`src/router/source.tsx:12` `mcp`、`:13` `mcp/:mcpSlug`。
- 列表页：`src/pages/source/McpsPage.tsx`（24 行，与技能列表同构，走 ResourceListView）。
- 详情页：`src/pages/source/McpDetailPage.tsx:10-24`（useParams、`useMcpQuery`、落入 ResourceDetailView）。
- API：`src/apis/source.ts:46-49` `listMcps` → `GET /internal/portal/mcps`；`:51-63` `getMcp` → `GET /internal/portal/mcps/:slug`（匿名重试 `:53`）。
- 类型：`McpSummary`（`src/types/source.ts:15-19`：connectionType 三态、healthStatus 三态）；`McpDetail`（`:21-26`：`tools[]`、`configTemplate`、`authentication`）。
- 收窄：`source.ts:21-25` connectionType/healthStatus 白名单；`:55` tools 逐项 `isMcpToolInfo` 守卫（`:9-13`）；`:62` authentication 缺省「未声明」。
- 安装区：`ResourceDetailView.tsx:259-275` installSnippet 链式取值，MCP 落 configTemplate（`:262`），`:275` 代码块；`:286-290` authentication。
- 缺口：`McpDetail.tools` 未在任何页面渲染（grep `.tools` 无命中）；connectionType/healthStatus 也未在详情页展示（FE-审计 §5.9、§7.4）。

**后端现有实现（代码基础分级：可直接复用）**

- MCP 有原生 `portal_mcps`/`portal_mcp_versions` 表 + 完整 CRUD + 审核流（transition，`repository:414-436`）（BE-审计 §4.2、§五「MCP 插件」行）。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 后端 CRUD/审核流底座可复用。
- 缺口 1：前端 tools 清单已映射未渲染，需补工具清单区块。
- 缺口 2：connectionType/healthStatus 已映射未展示，需补侧栏/详情展示。
- 缺口 3：readme 段与 npx 安装命令口径需对齐目标。
- 可选：列表按 connectionType 筛选（目标基线未实证该筛选，列为增强项）。

**复用 apps/api 的改造动作**

- 复用 `portal_mcps` CRUD 与审核流；详情出口补 readme 与 tools 完整投影（tools schema 参数按需保留）。
- 前端在 Install 区或新增 tools 区块渲染工具清单，侧栏展示 connectionType/healthStatus。

**可执行验收断言**

- GET `/mcp` 发出 mcp servers 列表（`sortBy=updated_at&order=desc` 口径）与 categories 请求（实证 §5-D2）。
- 详情发出 servers/{slug} + readme 请求（实证 §5-D2）。
- 详情页 tools 清单可见（工具名/描述）；connectionType、healthStatus 有展示位；安装命令代码块渲染。

**未验证项**

- MCP 连接状态实时性与健康检查口径。
- tools 参数 schema/输入输出展示在目标站的深度。

---

### 4.3.10 使用指南

**目标站已实证基线**

- `/tutorials` SSR 46439B；页面无独立业务 API（仅全局 `/auth/me`、`/categories`、`/api/skills` 导航依赖）（实证 §2-6、§3.6）。
- 标题结构：通过 CLI 和 Agent 发布 Skill / 你需要准备什么 / 什么时候该用 CLI？/ 第一步：注册账号 + 实名认证 / 第二步：创建 API Token / 第三步：安装 SkillHub CLI / 第四步：让 CLI 连上服务 / 第五步：准备 Skill 并发布 / 更新 Skill / 通过与 Agent 自然对话发布 Skill / 常见问题 / 快捷入口（实证 §2-6）。
- 未观察到 `#anchor` 形式页内锚点链接（`href="/tutorials#…"` 命中 0）（实证 §3.6、§4）。
- CRAFT 复核：`tutorials`（`ev_e68af49601311f85709078b832a7f5c5835ece6f898e8cf2e5c99ed4d67e5442`，1/1 步）打开 `/tutorials`，仅见导航级 `auth/me`、`categories`、`/api/skills` 请求，无独立文档业务请求，与 REA 一致。

**前端现有实现（代码基础分级：可直接复用）**

- 路由：`src/router/docs.tsx:9` tutorials、`:10` about、`:11` updates。
- 页面：`src/pages/docs/TutorialsPage.tsx:2`（2 行，`<ContentPageView slug="tutorials" />`）；AboutPage/UpdatesPage 同构。
- 组件：`src/pages/docs/ContentPageView.tsx:28-42` Header、`:44-67` TableOfContents、`:69-103` 主组件。
- 数据：`src/hooks/docs.ts:9` → `src/apis/docs.ts:5-9` `getContentPage` → `GET /internal/portal/docs/:slug`（匿名重试 `:8`），bodyMarkdown → markdown（`:9`）。
- 渲染：`src/components/common/MarkdownContent.tsx:26-27` remarkGfm + rehypeSanitize（XSS 清洗，tests/portal.test.tsx:961 锁死）。
- 目录：`docsNavigation`（`src/apis/static-data.ts:134`）为站点级静态导航，TableOfContents 渲染它（`:54-65`），不是页面内标题目录。
- 折叠态：`src/store/docs.ts:3-4`（tocOpen 布尔）。
- 类型：`ContentPage`（`src/types/docs.ts:1-7`）、`ContentPageDto`（`:10-17`）。
- 证据出处：FE-审计 §5.10。

**后端现有实现（代码基础分级：可直接复用（读链路）；内容管理需新增）**

- `GET /internal/portal/docs/:pageKey`（`portal.controller.ts:420`），白名单 `tutorials|about|updates` 硬编码（`controller:423-427`），内容来自 `portal_content_pages`（迁移 0054 种子）；无内容管理写端点（BE-审计 §4.2、§五「使用指南内容管理」行）。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- Markdown 渲染、安全清洗、站点导航底座可复用。
- 缺口 1：目标指南为 SSR 内容页，现有前端为 CSR SPA，需补 SSR/预渲染。
- 缺口 2：页面内标题级 TOC / 锚点跳转；现状 TOC 是站点导航而非文档目录（FE-审计 §5.10、§10-P2-2）。
- 缺口 3：pageKey 白名单硬编码，新增指南页需扩展白名单或改可配置。
- 内容管理写端点属后台能力，不在本读者侧模块口径内登记为缺口。

**复用 apps/api 的改造动作**

- 复用 `portal_content_pages` 读端点与 Markdown 出口；SSR/预渲染在现有基座扩展；正文标题提取生成页内锚点。
- pageKey 白名单改为配置化，不另起文档服务。

**可执行验收断言**

- GET `/tutorials` ≥40000B 且含标题「通过 CLI 和 Agent 发布 Skill」（实证 §5-A3）。
- 渲染正文经 sanitize，无注入 HTML（既有 Markdown 清洗断言口径）。
- 页内标题结构与目标基线一致；锚点行为按最终口径实现（实证未观察到 #anchor，不预先断言必须有）。

**未验证项**

- 页内锚点跳转行为（实证 §4）。
- 指南多语言、版本化与草稿发布流程。

---

### 4.3.11 专家包

**目标站已实证基线**

- `/skillspackage` CSR；列表 `GET /api/v1/skillsets?page=1&pageSize=200`（一次拉全量），页内渲染 54 条目（`/skillspackage/{slug}` 链接去重计数=54），接口 `total:54`（实证 §2-7、§5-D3）。
- 详情 `/skillspackage/tech-test-automation`：`GET /api/v1/skillsets/{slug}` + `/api/skills/batch`（批量取成员技能）（实证 §2-7）。
- 口径纠正：接口为 `skillsets`，**不是** `expert-packages`；total=54，**不是** total=2。
- CRAFT 复核：`expert-packages`（`ev_df21c3da79d0b9a0952615aa01288cad7bf9e8179980af9db6ea5dd61320fe5a`，1/1 步）发出 `skillsets?page=1&pageSize=200`；`expert-package-detail`（`ev_994dd976b4f60527f1258b8ec3ed37b44ad40e19ebd71227c6d9ddda3013dbc7`，1/1 步）打开 `/skillspackage/tech-test-automation`；`expert-package-skills`（`ev_10a30977c6ab2bca9f1be578b7cf700ef4f3b95edb26981145ba96b2eb93eba4`，3/3 步）切换「技能模块」Tab，实测 `POST /api/v1/skills/batch`——该 POST 仅用于公开批量读取成员技能，**不是发布或业务写入**。包列表条目数与成员技能字段以 REA `p1/skillsets.json` 响应体为准。

**前端现有实现（代码基础分级：需扩展）**

- 路由：`src/router/skills.tsx:12` skillpackage、`:13` `skillpackage/:packageSlug`。
- 列表页：`src/pages/skills/SkillPackagesPage.tsx:16-31`（`useSkillPackagesQuery`、pending/error、三列网格、每卡 Link → `/skillpackage/{slug}`、色调轮转 `skillPackageTones` `static-data.ts:184`）。
- 详情页：`src/pages/skills/SkillPackageDetailPage.tsx:9-35`（`{skillCount} 个 Skill · 按推荐顺序执行`、有序步骤链，序号 `padStart(2,"0")` `:34`，ArrowDown 连接符）。
- API：`src/apis/skills.ts:38-41` `listSkillPackages` → `GET /internal/portal/skill-packages`；`:43-57` `getSkillPackage` → `/skill-packages/:packageSlug`，skills[] 逐个映射 href `/skills/{owner}/{slug}`（`:54`）。
- 类型：`SkillPackageSummary`（`src/types/skills.ts:14-23`）、`SkillPackageItem`（`:25-32`）。
- 缺口：列表无搜索框、无排序、无分页（`ExpandableSearch|Input` 计数 0）；文案为「技能包」，目标站称「专家包」（FE-审计 §5.11）。
- 参考材料：`skillpackage.md:30`（共 58 个专家包为参考抓取口径，实测以 total=54 为准）、`:57`（搜索专家包）。

**后端现有实现（代码基础分级：需扩展）**

- `GET /skill-packages`（`portal.controller.ts:391`）只读列表 + 详情（`:397`），无写端点（BE-审计 §4.2、§五「专家包管理端」行）。
- 现有列表是否支持 `q/page/pageSize` 参数需联调核对；成员技能批量取数端点未见对应。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 列表/详情/有序步骤链底座可复用。
- 缺口 1：列表缺搜索、排序、分页控件（FE-审计 §5.11）。
- 缺口 2：成员技能需批量取数（目标 `/api/skills/batch`），现有详情逐条映射 href 的模式需对齐批量接口。
- 缺口 3：命名对齐「专家包」；列表一次拉全量（pageSize=200）的模式可保留，但需具备分页能力兜底。
- 专家包创建/编辑/上架写路径属管理端，不在本读者侧模块登记。

**复用 apps/api 的改造动作**

- 复用 skill-packages 读端点，补 `q/page/pageSize` 与成员批量投影；不新建 expert-packages 资源类型。
- 前端复用 `useListUrlState` + `ExpandableSearch` 既有列表模式（FE-审计 §10-P1-5）。

**可执行验收断言**

- GET `/skillspackage` 发出 skillsets 列表请求，`total>=54`，页内 `/skillspackage/{slug}` 链接去重数 === total（实证 §5-D3）。
- 详情发出 skillsets/{slug} + 成员批量请求；成员技能链接可跳转对应技能详情（实证 §5-D3）。
- 列表搜索框输入关键词后触发查询；分页/排序控件可用（按最终实现口径）。

**未验证项**

- 专家包写路径（创建/编辑/上架）与触发器口径（BE-审计 §八-P1-3）。
- 成员顺序、推荐口径与包内技能版本锁定策略。

---

### 4.3.12 登录

**目标站已实证基线**

- 独立路由 `/login` 不存在：直开返回站内 404「?page not found 你访问的页面已不存在或已下线～返回首页」，无表单、无 iframe（实证 §2-8、§3.5）。
- 登录形态为站内弹窗：点收藏/发表评论触发 `GET /api/v1/auth/wechat/qrcode` + `open.weixin.qq.com/connect/qrconnect?appid=wx15f09c62e99e2b64&scope=snsapi_login&redirect_uri=/api/v1/auth/wechat/login/callback`，弹窗内嵌 wechat-qrcode iframe（300×400），文案「扫码默认已阅读并同意…」（实证 §2-8）。
- 游客 `GET /api/v1/auth/me` → HTTP 401 `{"error":"unauthorized"}`（实证 §3.5、§5-E4）。
- 其他方式（手机号/验证码、GitHub 等）未观察到；弹窗内仅见微信扫码（实证 §4）。
- CRAFT 复核：`guest-favorite-login`（`ev_2e0bed82262e9b237bff077b4f20522501ad31c0ab5f3eccba8778fa62dcfd77`，3/3 步）点收藏、`guest-comment-login`（`ev_d18c53fc20b62b6351808c998b5c6c87e011a7b4878840cbf222301fbe57da92`，4/4 步）点发表评论，均只触发 `GET /api/v1/auth/wechat/qrcode` 与微信 qrconnect，无收藏/评论写请求；首页 open 会话 `ev_0e1056eaa47…` 记录 `auth/me` 401。CRAFT 全程私密未登录配置，未覆盖回调后会话建立。

**前端现有实现（代码基础分级：可直接复用）**

- 入口：无独立页面，`/login` → `<Navigate replace to="/" />`（`src/router/index.tsx:21`，注释 `:20`「门户不再提供独立登录页」）；根级全局挂载 `<LoginDialog />`（`src/App.tsx:6`）。
- 组件：`src/components/auth/LoginDialog.tsx`（333 行）：`:157` 依 methods 条件渲染钉钉；`:187-190` store + mutation；`:208-215` dingtalk=complete 自动开窗 + `isSafeReturnTo`；`:227` finishLogin；`:244` 一次性 handoff；`:278-282` 成功/失败与限流分支；`:287` beginDingTalk。
- 状态：`src/store/auth.ts:19-23`（request 含 returnTo/onSuccess/dingTalkComplete，`:4-11`）。
- API：`src/apis/auth.ts:15-19` options、`:21-24` challenge、`:26-42` 信封、`:44-62` password、`:64-67` dingtalk start、`:70-72` callback path、`:75-78` complete。
- 钩子：`src/hooks/auth.ts:11-13` useLoginOptionsQuery（staleTime 5 分钟）、`:15-31` useLoginMutation、`:33-43` useRequireLogin。
- 会话恢复：`src/apis/session.ts:23-38`；监听 `src/main.tsx:15,17`。
- 安全边界：密码信封 AES-GCM-256 + RSA-OAEP wrapKey，不含明文密码（`auth.ts:26-42`；tests/portal.test.tsx:220 锁死）；`isSafeReturnTo` 防开放重定向（`src/utils/routes.ts:4-6`）；401 双语义（`src/apis/common.ts:150-165`）；限流文案 `LoginDialog.tsx:282`。
- 证据出处：FE-审计 §4.4、§5.12。

**后端现有实现（代码基础分级：可直接复用）**

- `POST /internal/identity/login/password`（`identity.controller.ts:782`）、`/login/challenge`（JWK+nonce，`:841`）、`/login/dingtalk/*`（`:852-913`）、`/actor`（`:752`）、`/logout`（`:762`）；会话校验含撤销/过期/active 检查（`identity.service.ts:1325-1343`）；停用角色权限收敛（`:1376-1380`）；账号级登录限流（`:1481-1490`）；加密信封与 SSO 类型经 `contracts:login.ts` 核对（BE-审计 §4.1、§3.1）。
- 注意：`LOGIN_RATE_LIMITED` 未入契约常量（BE-审计 §3.2-2）；现有通道为密码 + 钉钉 SSO，无微信/短信/GitHub 通道实现。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 弹窗形态、会话恢复、加密信封、限流、防开放重定向、登录后续做机制可一比一复用。
- 缺口 1（提供方差异）：目标实测通道为微信扫码；现有后端为钉钉 SSO + 密码信封。微信扫码 OAuth/qrcode 端点、回调换会话属新增工作；短信验证码、GitHub OAuth 是否为目标所需，实证未覆盖，必须标为待确认的提供方差异。**不得把现有钉钉登录表述为已等价目标通道。**
- 缺口 2：`/login` 404 口径与现有「重定向回首页」策略表现不同，需按目标口径对齐为 404/不提供独立登录页（弹窗为唯一形态）。
- 缺口 3：游客 `auth/me` 401 语义现有前端已按匿名优先处理（`getCurrentActor` `announceUnauthorized:false`，`common.ts:177-180`），后端 actor 401 行为需与目标 `{"error":"unauthorized"}` 口径核对。

**复用 apps/api 的改造动作**

- 复用 identity 会话/加密信封/限流/RBAC/审计全套；新增通道适配层（微信扫码 qrcode + callback；短信、GitHub 视目标口径评估），不替换现有密码/钉钉链路。
- 前端复用 LoginDialog 与 useRequireLogin，按通道清单条件渲染；保持游客 401 不弹窗、写操作拦截后登录续做。

**可执行验收断言**

- 游客 `GET /api/v1/auth/me` → 401 且 body 为 `{"error":"unauthorized"}`（实证 §5-E4）。
- `/login` 为 404 态（body 含「page not found」）；若改造新增独立登录页，此断言同步更新（实证 §5-E5）。
- 游客点收藏/发表评论 → 出现登录弹窗，发出 qrcode 请求，全程无对应写请求（实证 §5-E1/E2）。
- 密码登录请求体不含明文密码；SSO 跳转仅走服务端下发 redirectUrl；handoff 一次性完成（既有测试口径）。

**未验证项**

- 微信回调后的会话建立与 redirect_uri 回跳（硬边界：未登录，实证 §4）。
- 短信/GitHub 通道是否在目标范围内。
- 登录后权限码/角色与目标用户体系的映射。

---

### 4.3.13 发布

**目标站已实证基线**

- 游客直开 `/dashboard/publish`：URL 不跳转，同页渲染拦截块「需要登录才能访问 / 该页面需要登录后才能查看，请先登录您的账号」+ 登录按钮；页面无任何发布业务接口请求（仅 auth/me、categories、/api/skills 导航依赖）（实证 §2-9、§5-E3）。
- 发布提交与审核链路在游客硬边界下未验证（实证 §4）。
- CRAFT 复核：`guest-publish-gate`（`ev_541745bb5f45ef2dfbcabfcd940fa966669e75512f4bd383ae314acea667e914`，1/1 步）直开 `/dashboard/publish`，URL 不变，仅出现游客拦截，请求轮廓只有 `auth/me`、`categories`、`/api/skills` 导航依赖，无发布业务请求，与 REA 一致。

**前端现有实现（代码基础分级：需扩展）**

- 路由：`src/router/dashboard.tsx:19` `publish`，位于 AuthGuard 之后（`src/router/index.tsx:26`）。
- 页面：`src/pages/dashboard/PublishPage.tsx`（910 行，全仓最大页面）。
- 步骤：`publishStepLabels = ["选择类型","资源信息","上传资产","安全扫描","预览","提交审核"]`（`src/apis/static-data.ts:197`）；渲染 `PublishPage.tsx:363`。
- URL 入参：`:130-132` type 白名单 `["app","skill","plugin","mcp"]` + resourceId。
- 草稿：`buildApplicationDraft` `:68-105`（app 专属 faq[0]、deliveries[0] 固定 web、risk 全套）；`buildPublishDraft` `:106-127`（app 走 applicationDraft，其余走 metadata）；续编回读 `usePublishAppDraftQuery` + `:147` `requestedResourceId`。
- 资产上传（app 三段式）：`:239-258` `uploadFiles`（`createApplicationUpload :246` → `uploadApplicationContent :248` raw body → `completeApplicationUpload :249` → assetId 回填）；`:240` 无 resourceId 直接返回；`:259` `nextFromAssets`（app ≥1 截图才能下一步）。
- 脏数据保护：`:195` `useBeforeUnload`、`:196` `useBlocker`。
- 字段级错误：`:203-230` `ISSUE_FIELD_MAP` 把 `issues[].path` 映射回表单字段。
- 提交：`:272-286` → `usePublishMutation`（`src/hooks/dashboard.ts:39-56`）：createPublishDraft → updatePublishDraft → savePublishVersion(非 app) → submitPublishDraft；失败抛 `PublishFlowError` 携带 resourceId 复用草稿（`:41-49`）。
- 创建前置校验：`src/apis/dashboard.ts:126-129` app 无 applicationDraft 抛 `ApiError(400,"PORTAL_APP_DRAFT_REQUIRED")`；错误指引 `:286` 三档。
- 风险开关：`PublishPage.tsx:808`；app 专属 AppFields `:509`。
- 审核 UI 缺口：`approvePublish`（`dashboard.ts:220`）、`requestChangesPublish`（`:228`）、`publishLegacy`（`:236`）、`withdrawPublish`（`:242`）、`getApplicationUpload`（`:255`）在 src 内零调用方；`updatePublishDraft`（`:152`）有调用（`hooks/dashboard.ts:47`）。属契约先行的显式设计（`src/apis/API-INTEGRATION-REPORT.md:57-60`「✅ 契约已实现（无 UI 消费）」）。
- 证据出处：FE-审计 §5.13。

**后端现有实现（代码基础分级：可直接复用）**

- 发布流全套（`portal.controller.ts:154-306`）：app 委托 ApplicationService、native 资源走自有状态机；自审拦截（`portal.service.ts:245-252`）；受众隔离递归部门 CTE 且管理权限不豁免（`portal.repository.ts:275-277`）；metadata 出口脱敏（`:154-172`）（BE-审计 §4.2）。
- 应用生命周期：submitDraft 事务（草稿完整性 + sanitize + 快照 + 审核队列 + outbox，`application.service.ts:267-437`）、评审队列 CAS、review→publish 状态恢复（`:870-1224`）、withdraw/rollback/archive；统一上传 7 kind 策略（`upload-policy.ts:27-136`，与 contracts UploadKind 一致）；制品三段式上传 + ClamAV fail-closed + Ed25519 验签（BE-审计 §4.6、§五「应用发布全生命周期」行）。

**达到 SkillHub 目标口径的综合差距（综合分级：需扩展）**

- 发布主链路、三段式上传、字段级错误回填、脏数据保护底座可复用。
- 缺口 1（守卫表现）：目标为同页拦截块、不跳转；现有 AuthGuard 未登录渲染 LoginRequiredPanel（`guards.tsx:33-49`），需对齐「同页拦截 + 登录按钮」表现，而非跳独立登录页。
- 缺口 2（审核工作台 UI）：5 个审核/生命周期 API 已实现但无 UI 消费方；需新增审核工作台页面消费 approve/request-changes/withdraw/publish。
- 缺口 3（非 App 资产）：仅 app 有 upload 会话；skill/plugin/mcp 类型的资产上传链路缺。
- 缺口 4：`getApplicationUpload` 单会话回读（断点续传）未接入。
- 上传后资产清理 API 缺失（FE-审计 §7.5-阻断项），列为后端待补项。

**复用 apps/api 的改造动作**

- 复用 portal dashboard publish 端点族与应用生命周期/上传策略/验签扫描管线；不另起发布后端。
- 前端新增审核工作台路由页消费既有 5 个 API；为非 App 资源补资产上传会话；接入单会话回读。
- 守卫保留 AuthGuard 机制，拦截视图改为目标同页样式。

**可执行验收断言**

- 游客直开 `/dashboard/publish`：URL 保持 `/dashboard/publish`（不重定向），DOM 含「需要登录才能访问」与「请先登录您的账号」，且无发布业务接口请求（实证 §5-E3）。
- 登录后四类资源（app/skill/plugin/mcp）均可进入统一发布流程（既有 E2E 口径 tests/e2e/portal.spec.ts:57-63）。
- app 必须 ≥1 截图才能进入下一步；字段级错误回填到对应表单控件。
- 审核动作（通过/驳回/撤回/发布）经审核工作台发起，状态经后端状态机流转。

**未验证项**

- 发布提交与审核链路实际表现（硬边界：未发布，实证 §4）。
- 非 App 类型资产上传的目标字段与 kind 口径。
- 断点续传、资产清理在目标站的要求。

---


## 4.4 排除范围登记（不纳入分级）

| 排除项 | 快照内存在形态 | 证据 |
|-|-|-|
| 企业专区 | 前端 src 内无实现；`src/pages/apps/DepartmentZonePage.tsx` 是「部门中心」（/department-zone），与企业专区非同一概念；后端 `/api/v1/enterprises/featured` 仅在目标首页请求集中出现，本矩阵不对齐 | FE-审计 §9；实证 §2-1 |
| SkillPay | 前端 src 零命中，仅参考抓取文档；目标全局分类首项 pay-skill 仅登记 | FE-审计 §9；实证 §3.7 |
| SOUL | 前端 src 零命中，仅参考文档 | FE-审计 §9 |
| 大赛 | 前端 src 零命中；`/apps-hunt`「应用猎手」与部门中心均属排除范围 | FE-审计 §9 |
| LoopForge | 前端 src 零命中，仅参考文档 | FE-审计 §9 |
| 其他未列入 | apps 列表/详情（作为同组件旁证引用，不单列）、apps-hunt、department-zone、dashboard 个人中心/stars/comments/notifications/setting、system 404/错误页、about/updates 同组件文档页 | FE-审计 §9 |


## 4.5. 综合分级计数与计数口径

### 4.5.1 两套基础计数（仅作对照，不作为本矩阵结论）

- 前端审计代码基础计数（13 模块；FE-审计 §6.3）：可直接复用 6（首页、全部技能、技能详情、文件树、使用指南、登录）；需扩展 4（评论、MCP 插件、专家包、发布）；需新增 3（版本历史、评测报告、DSH 插件）；需重构 0。
- 后端审计代码基础计数（19 项能力；BE-审计 §五、§九）：可直接复用 12；需扩展 3；需新增 4；需重构 0。该计数为后端能力口径，与本矩阵 13 模块口径不同，不可直接套用。

### 4.5.2 本矩阵综合分级计数（达到 SkillHub 目标口径，13 模块）

| 综合分级 | 数量 | 模块 |
|-|-|-|
| 可直接复用 | 0 | — |
| 需扩展 | 10 | 首页、全部技能、技能详情、评论、DSH 插件、MCP 插件、使用指南、专家包、登录、发布 |
| 需新增 | 3 | 文件树、版本历史、评测报告 |
| 需重构 | 0 | — |

### 4.5.3 计数口径说明

1. 计数对象为第 3 节列出的 13 个保留模块，每个模块计一次；横切能力（路由、状态、API 客户端、鉴权、结构、环境变量、SSR/SEO）不单独计入模块计数。
2. 综合分级以实证报告中 skillhub.cn 游客态实测基线为目标；代码基础分级只描述现有快照代码底子，二者分别给出，不互相替代。CRAFT 18/18 复核仅交叉确认公开页面行为、请求路径与轮廓，不改变下表分级；完整响应体字段结论仍以 REA `p1/`、`p1_rerun/` 为准。
3. 判为「需扩展」而非「可直接复用」的典型理由：底座真实可复用，但存在目标要求的字段/通道/筛选/排序/渲染段缺口（如登录通道差异、MCP tools 未渲染、专家包缺搜索分页、发布审核 UI 缺）。
4. 判为「需新增」的典型理由：前端无组件/无类型/无 API 接入，或后端无对应读写代码（文件树后端零读写、版本历史后端 portal 资源无端点、评测 TRACE 五维前后端均无实现）。
5. 「需重构」为 0：现有分层（apis/hooks/store/components/pages）与四类资源共用组件可承接新增模块，不存在结构性阻碍（FE-审计 §6.3 结论）；但这不等于无缺口，缺口已按需扩展/需新增登记。
6. 排除模块不计入上表；未验证项不折算分级；本矩阵不写工作量与百分比。


目标公开 API 只作为契约参考，不成为生产运行时依赖。字段翻译集中在现有 portal 适配层与前端 `src/apis/*`，内部核心继续消费稳定 DTO。

## 5.1. 目标公开数据形态 → 内部实体与字段映射

### 5.1.1 映射总则

- 目标站公开 API 仅作为**契约参考与字段对照**，不作为内部数据来源（详见第 4 节）。
- 内部形态分三层：`contracts`（纯类型/常量）→ `server` 域服务（`portal / application / interaction / catalog / identity`）→ `database` 迁移表。
- 下列映射表中「内部实体/表」「内部契约/DTO」均以后端审计 v2 与迁移源码为准；目标侧字段以 REA `p1/`、`p1_rerun/` 的实测响应体为主，旧调研与参考抓取快照仅作辅助；CRAFT 只复核页面行为、路径与网络轮廓。

### 5.1.2 实体映射总表

#### 5.1.2.1 Skill（技能）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 技能卡片：名称、作者、slug、标签、简介、评分、下载量、图标、更新时间、来源 | `portal_skills`：`skill_id`、`owner_employee_id`、`skill_slug`、`name`、`summary`、`metadata jsonb`、`status`、`current_version_id`、`created_at`、`updated_at` | `PortalResourceItem`（`portal.types.ts:16-32`）；`PortalResourceItemDto`（前端 `src/types/common.ts`）；`SkillSummary` / `SkillDetail`（前端 `src/types/skills.ts:3-12`） | 目标 slug → `owner_employee_id + skill_slug` 复合定位；简介 → `summary`；图标/标签/trigger/environments/installCommand 等投影在 `metadata` jsonb；评分/下载量在内部无稳定对应列，`favoriteCount` 对应收藏数，**不得把收藏数冒充评分**（见 §3.3.6 与风险 R14） |
| 目标列表筛选：关键词、分类、来源、排序、分页 | `PortalListInput`：`query`、`ownerEmployeeId`、`status`、`sortBy`、`page`、`pageSize`（`portal.types.ts:7-14`） | `PortalListQueryDto`（`portal.dto.ts:29-60`） | 分类目录前端现为静态枚举，后端无分类读取接口；分类后端化列入 P2（前端审计 §5.2） |

证据：`packages/database/src/migrations/0053_portal_foundation.ts:6-19`；`packages/server/src/portal/portal.types.ts:16-32`；前端 `src/apis/skills.ts:5-13`。

#### 5.1.2.2 Version（版本）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 版本号、changelog、发布时间、状态、版本签名 | 技能：`portal_skill_versions`：`skill_version_id`、`skill_id`、`version`、`changelog`、`metadata`、`scan_status`、`created_by_employee_id`、`created_at`；插件/MCP 同构 `portal_plugin_versions` / `portal_mcp_versions` | `PortalVersionInput`（`portal.types.ts:66-70`）；应用侧 `ApplicationVersion`（`contracts/application.ts`：`artifactKey`、`artifactSha256`、`artifactSignature`、`scanStatus`） | 唯一约束 `(skill_id, version)` 等保证**版本不可变**（0053:29、69、96）；Portal 自有资源当前仅落一条当前版本，历史序列端点需新增（风险 R6）；应用版本另有 `application_version_snapshots` 快照与 diff 能力，Portal 资源不直接复用该快照表，先按自有版本表建模 |
| 目标 `GET /api/v1/open/skills/{slug}/versions/{v}/signature` | 应用制品签名由 Ed25519 signer/verifier 负责（`signature.ed25519.ts`） | `ArtifactVerificationResult`（`storage.port.ts:28-41`，含 `INVALID_SIGNATURE` 等结果） | Portal 资源版本签名链路需在 P2 对齐；签名验不过不得置为 passed |

证据：`0053_portal_foundation.ts:20-31,60-71,87-98`；`contracts/src/application.ts`；`packages/server/src/application/signature.ed25519.ts:8-37`；`storage.port.ts:16-41`。

#### 5.1.2.3 File（文件）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 文件树：路径、名称、类型、语言、大小、内容；单文件读取 | `portal_skill_files`：`skill_file_id`、`skill_version_id`、`name`、`storage_key`、`mime_type`、`size_bytes`、`sha256`、`scan_status`、`created_at` | 前端 `ResourceFileNode`（`src/types/common.ts:88-97`：`id/name/path/type/language/content/size/children`） | **表已建、零读写代码**（后端审计 §4.2）；当前文件树内容内嵌在详情 `metadata.files` 扁平列表，无目录层级、无单文件独立端点；文件级管理属需新增能力（P2）。存储走 `ObjectStoragePort`（Disk / Garage 双驱动） |
| 目标 `GET /api/v1/skills/{slug}/files`、`/file?path=` | 应用资产端点：`GET /applications/:id/assets`、`GET /portal/apps/:applicationId/assets/:assetId/content` | `PortalApplicationUpload`（前端 `src/types/dashboard.ts`） | 技能文件端点新增时复用统一上传 kind 策略与存储管线，不另建存储通道 |

证据：`0053:33-44`；`packages/server/src/application/storage.port.ts:1-13`；后端审计 §七端点清单。

#### 5.1.2.4 Comment（评论）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 主评论、回复、作者、正文、时间、楼层 | Portal 资源：`portal_resource_comments`：`comment_id`、`resource_type`、`resource_id`、`parent_comment_id`、`author_employee_id`、`body`、`hidden_at`、`created_at`、`updated_at` | `PortalCommentItem`（`portal.types.ts:72-93`）；`PortalCommentItemDto`（前端 `src/types/common.ts:39-50`）；`ResourceComment`（前端 `:99-106`） | **两层上限**：数据库触发器 `portal_validate_resource_comment_parent` 拒绝「回复的回复」（`PORTAL_REPLY_DEPTH_EXCEEDED`，0053:201-218）；目标站若存在更深楼层，本期不跟进无限嵌套（风险 R12） |
| 应用评论 / 评分 / 举报 | `application_comments`、评分表（interaction 域） | `CommentOutput` / `RatingOutput`（`contracts/interaction.ts`）；`CommentInput`：`parentCommentId`、`body`、`displayAnonymously?` | interaction 域响应形状为 `PaginatedResult<T>{items,total}`（无 page/pageSize）；`commentKind: "user" \| "official"`、`authorStatus` 为应用互动专用字段，Portal 资源评论不强行套用 |
| 目标 UGC 评论/评分 | 默认**不迁移**（见 §4.5） | — | 评论作者依赖内部 `employees` 身份；目标站用户标识不映射为内部员工 |

证据：`0053:165-177,201-218`；`contracts/src/interaction.ts`；`packages/server/src/interaction/interaction.dto.ts:275-287`；前端 `src/apis/common.ts:366-389`。

#### 5.1.2.5 TRACE Evaluation（评测报告）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 「评测报告 / AI 评分」：五维度（信任、可靠性、适用性、规范性、有效性）评分与理由 | **当前内部无对应表、无契约、无端点**；属需新建评测域模型 | 前端无评测 interface；`score?` 为可选未稳定字段 | 目标实测：`/api/v1/skills/{slug}/evaluation` 返回 `trust/reliability/adaptability/convention/effectiveness` 五维，每维含 `items{score,reason,userReason}`，并有 `summary/userSummary`（REA §3.4，`p1/evaluation.json`）。**不得用应用 `validation-checks`（版本自动校验点）或安全扫描报告代替 TRACE 评测**（风险 R7） |
| 目标 `GET /api/v1/skills/{slug}/evaluation` | 建议新增 `GET /internal/portal/{type}/{id}/evaluations`（前端审计 P1-2 建议） | 待新增：评测条目 `dimension / score / reason / evaluatedAt`，关联资源与版本 | 评测结果若由外部评测流程产出，导入时必须登记评测来源、版本与许可（§4）；无评测数据时前端展示空态，**不伪造分数**（前端审计 §5.7 测试要求） |

证据：前端审计 §5.7；后端审计 §4.5；`application.controller.ts:428`（validation-checks 仅为版本校验点）。

#### 5.1.2.6 Plugin（DSH 插件复用此模型）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 插件列表/详情：名称、作者、slug、仓库地址、同步状态、readme、安装命令 | `portal_plugins`：`plugin_id`、`owner_employee_id`、`plugin_slug`、`name`、`summary`、`metadata`、`status`、`current_version_id`、时间戳；`portal_plugin_versions` | `PluginSummary` / `PluginDetail`（前端 `src/types/source.ts:3-13`）；metadata 投影 `repositoryUrl` / `syncStatus` / `readme` / `installCommand` | **DSH 复用 plugin 资源类型**，不新建「DSH 专版」资源类型（与四类资源独立约束一致，前端审计 P1-6）；DSH 运行时标记以 metadata 字段（如 `runtimes` 含 `dsh`）表达；`repositoryUrl/syncStatus` 类型已映射但详情页未渲染，列入 P2 |

证据：`0053:46-72`；前端 `src/apis/source.ts:17-29`；前端审计 §5.8。

#### 5.1.2.7 MCP（MCP 插件）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| MCP 列表/详情：连接类型、健康状态、工具清单、配置模板、认证方式 | `portal_mcps`：`mcp_id`、`owner_employee_id`、`mcp_slug`（唯一，不带 owner）、`name`、`summary`、`metadata`、`status`、`current_version_id`；`portal_mcp_versions` | `McpSummary` / `McpDetail`（前端 `src/types/source.ts:15-26`）：`connectionType: stdio\|sse\|streamable_http`、`healthStatus: healthy\|degraded\|offline`、`tools[{name,description}]`、`configTemplate`、`authentication` | 详情路由不带 owner（`/mcp/:slug`）；`tools` 类型与映射齐备但页面零消费，列入 P2 展示；配置校验/工具详情独立端点当前不存在（后端能力未验证） |

证据：`0053:74-99`；前端 `src/apis/source.ts:31-63`；前端审计 §5.9。

#### 5.1.2.8 Skillset（专家包）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 专家包：名称、说明、技能数、成员技能有序清单、更新信息；列表搜索与总数 | `portal_skill_packages`：`skill_package_id`、`owner_employee_id`、`package_slug`、`name`、`summary`、`status`、时间戳；`portal_skill_package_items`：`skill_package_id`、`skill_id`、`sort_order` | `SkillPackageSummary/Detail` 与 DTO（前端 `src/types/skills.ts:14-50`） | 触发器约束：包内技能必须为 `published`（`PORTAL_SKILL_PACKAGE_REQUIRES_PUBLISHED_SKILL`，0053:220-230）；成员条目 href 用条目自身 owner 拼技能详情链接，避免跨员工 404（前端 `src/apis/skills.ts:44-57`）；列表搜索/排序/分页后端待确认参数 |
| 目标站专家包总数 | 不硬编码目标数字 | — | 任务口径：skillsets `total=54`；参考抓取快照 UI 显示「共 58 个专家包」（`captured/skillpackage.md:30,524`），属取材时点差异；内部总数以自身库查询为准（风险 R13） |

证据：`0053:101-117,220-230`；前端审计 §5.11。

#### 5.1.2.9 Guide（使用指南）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 指南/教程/更新日志：标题、摘要、Markdown 正文、更新时间 | `portal_content_pages`：`page_key`、`title`、`body_markdown`、`status`、`updated_by_employee_id`、`published_at`、`updated_at` | `ContentPage` / `ContentPageDto`（前端 `src/types/docs.ts:1-17`）；`pageKey` 白名单 `tutorials|about|updates` | 前端 Markdown 经 remark-gfm + rehype-sanitize 清洗（`MarkdownContent.tsx:26-27`）；无内容管理写端点、无多文章列表/搜索；页面内标题级 TOC 当前为站点导航冒充，列入 P2 扩展 |

证据：`0053:178-187`；`portal.controller.ts:420-427`；前端审计 §5.10。

#### 5.1.2.10 Actor / Session（账号与会话）

| 目标公开形态（参考） | 内部实体 / 表 | 内部契约 / DTO | 字段映射与备注 |
|---|---|---|---|
| 访客 / 登录用户身份 | `employees`：`employee_id`、`display_name`、`status`、`primary_department_id`、`password_hash` 等；`departments`、`department_memberships` | `ActorContext`（`contracts/identity.ts:194-204`）：`employeeId`、`displayName?`、`roleCodes`、`permissions?`、`departmentIds`、`primaryDepartmentId`、`sessionId` | `permissions?/displayName?` 契约可选以兼容旧夹具，但登录与 `/actor` 端点始终返回；前端可按必有字段消费（后端审计 §3.2-5） |
| 登录会话 | 会话表：`session_id`、`employee_id`、`expires_at`、`revoked_at`；库内只存 token 的 sha256 | `LoginSession`（`contracts/login.ts`）：`sessionId`、`employeeId`、`deviceLabel`、`expiresAt`、`revokedAt`；`LoginResponse{actor, session}` | 会话载体为 HttpOnly Cookie（`aihub_eid/aihub_sid`），兼容 `x-employee-id/x-session-id` 头；目标站登录提供方与内部不同，单列见 §3.5 与风险 R11 |
| 登录方式 | 配置驱动 | `LoginMethod = "password" \| "dingtalk_sso"`；`LoginOptions.methods` | 内部当前仅密码加密信封 + 钉钉 SSO 两类；目标站若有短信/其他 OAuth，不在本期默认接入 |

证据：`migrations/0002_identity_organization_authorization.ts:23-42,86-97`；`contracts/src/identity.ts:194-204`；`contracts/src/login.ts:1-70`；后端审计 §二、§4.1。

---


## 5.2. 接口迁移方案

### 5.2.1 总体原则

1. **适配层位于 `apps/api` / `packages/server` 既有域内**：目标站字段在 portal 适配层翻译为内部 DTO，内部核心（application / interaction / catalog / identity）不感知目标站形状。
2. **不复制目标站双响应风格到内部核心**：目标参考端点的包裹式响应信封（如 `{code, data, message}` 一类双形状）只作为外部对照；内部成功响应为**裸 JSON DTO**，错误统一 RFC 7807 Problem Details（后端审计 §二）。
3. **既有 `/internal` 契约优先**：能在现有端点加参数解决的，不新建端点；确需新增的端点挂在既有族（`/internal/portal/...`、`/internal/applications/...`）下，不引入新命名空间。
4. **前端映射层保持单点收敛**：DTO→页面模型映射集中在 `src/apis/*` 与 `mapPortalResource / mapPortalResourceDetail`，metadata 白名单收窄，不在组件里散列字段翻译（前端审计 §4.3）。

### 5.2.2 适配层组织模式（沿用既有后端分层）

- `portal.controller.ts`：HTTP 路由、DTO 校验、`@OptionalAuth` / `@CurrentActor`、ProblemDetails 错误透传。
- `portal.service.ts`：业务编排、匿名/授权边界、自审拦截、受众隔离调用。
- `portal.repository.ts`：Kysely 查询、计数与 items 同条件（防 total/items 不一致）、metadata 出口脱敏。
- `portal.types.ts` / `portal.dto.ts`：输入/输出形状与字符串查询参数解析。
- 新实体（如评测）按同模式新建 `evaluation` 域或挂在 portal 域下，决策在 P2 启动前以契约对照表固化。

### 5.2.3 必须修正的契约差异（迁移清单）

#### 5.2.3.1 两种分页形状并存，不得混用

| 形状 | 字段 | 适用域 | 证据 |
|---|---|---|---|
| `PageResult<T>` | `items`、`page`、`pageSize`、`total` | portal 列表、catalog 目录 | `contracts/pagination.ts:1-5`；`portal.types.ts:34-39`；`catalog.repository.ts:234-249` |
| `PaginatedResult<T>` | `items`、`total`（**无 page/pageSize**） | interaction 应用评论/评分 | `contracts/interaction.ts:56`；`interaction.dto.ts:275-287` |

迁移要求：前端列表页按所消费域选择对应类型；不得把 `PaginatedResult` 补成 page/pageSize，也不得把 portal 列表截断成 `{items,total}`。契约注释自证「已有数组接口继续保留原 wire shape」（`pagination.ts:1`）。

#### 5.2.3.2 Portal 列表 `page` / `pageSize` 为字符串

- `PortalListQueryDto` 与 `DashboardCommentsQueryDto` 中 `page?` / `pageSize?` 均为 `IsString()`（`portal.dto.ts:55-59,198-202`）。
- 解析经 `positiveInteger(value, fallback)`：非法/非安全整数回落默认值，`pageSize` 上限 100（`portal.dto.ts:213-214,227-229,251-255`）。
- 迁移要求：前端 queryString 序列化时传 number；后端适配层统一在此解析，service/repository 内部只消费 number；其余域（catalog/interaction）为 number 类型，不跟随 portal 字符串宽形状。

#### 5.2.3.3 错误模型：ProblemDetails 为准，遗留信封仅兼容

- 标准形状 `ProblemDetails`：`type`、`title`、`status`、`code`、`message?`、`detail?`、`traceId`、`details?`、`fieldErrors?`、`issues[]`（`contracts/problem-details.ts`）；全局过滤器输出 `application/problem+json`（`problem-details.filter.ts`）。
- 遗留形状 `ApiErrorResponse{code,message,traceId,details?,issues?}`（`contracts/errors.ts`）为历史兼容并存，**新端点不得再产出该形状**。
- 前端 `ApiError`（status/code/message/traceId/issues[]）归一 Problem Details，`issues[].path` 由 dotted string 归一为 `string[]`（前端 `src/apis/common.ts:57-66,75-95,125-128`）。
- 错误码字面量未走常量：服务端以字符串字面量比较（`identity.controller.ts:814`、`portal.controller.ts:451-468`），contracts 有常量但实现未消费；P0 安排收敛（后端审计 §3.2-1）。

#### 5.2.3.4 `LOGIN_RATE_LIMITED` 未入契约

- 抛出点：`identity.service.ts:1492`（账号级登录限流）；控制器映射 `identity.controller.ts:817-819`。
- 契约缺口：`LOGIN_ERROR_CODES` 6 码 + `DINGTALK_SSO_ERROR_CODES` 7 码中均无此项（`contracts/login.ts:84-112`），前端枚举处理会漏一档。
- 修正：P0 将 `LOGIN_RATE_LIMITED` 补入登录错误码常量；前端 `LoginDialog.tsx:278-282` 已对该码单独给限流文案，契约补齐后改为消费常量。

#### 5.2.3.5 排序映射对齐

| 前端查询值 | 前端映射（`portalSortByParam`，`src/apis/common.ts:262-266`） | 后端实际排序（`portal.repository.ts:200-205`） | 备注 |
|---|---|---|---|
| `updatedAt` | → `latest` | `updated_at desc` | 名称对齐 |
| `downloads` | → `score` | `favorite_count desc, updated_at desc` | 后端 `score` 实为收藏维度，**内部无下载量列**；`downloads` 字段非稳定契约（风险 R14） |
| `score` | 透传 `score` | 同上 | 同上 |
| （未映射） | — | `name` → `name asc` | 前端排序 ToggleGroup 需确认是否暴露名称排序 |
| catalog 域 | — | `CatalogSort: recommended\|latest\|popular\|rating`（`contracts/catalog.ts`） | 与 portal 排序枚举不同集，不得互译 |

#### 5.2.3.6 评分 / 下载 / 收藏字段不得混同

- 前端 `stars` 直接取 `favoriteCount`（`mapPortalResource`，`src/apis/common.ts:175`）；`score?` / `downloads?` 为可选投影，不属于稳定契约（前端审计 §5.2、§7.5）。
- 迁移要求：在后端 DTO 稳定前，前端保留可选字段与未知态展示；不得把收藏数渲染成「评分」，不得把目标站下载量写入内部列。

#### 5.2.3.7 契约必填性与 wire 宽形状

- `CatalogQuery.sort/page/pageSize` 契约必填（`contracts/catalog.ts:20-25`），而 `ListCatalogQueryDto` 可选、控制器兜底默认值（`catalog.controller.ts:119`）。按「契约严形状、wire 宽形状」记录：前端按契约生成 client 时需补默认值；P0 在契约注释或 DTO 上对齐（后端审计 §3.2-3）。

### 5.2.4 端点映射对照（目标参考 → 内部既有/待建）

> 目标侧端点以 REA 实测与 CRAFT 请求轮廓交叉确认，**不是本仓实现证据**；内部端点以后端审计 §七与代码为准。

| 目标参考端点（公开读） | 内部既有端点 | 状态 |
|---|---|---|
| `GET /api/skills`（分页/排序/关键词/分类/来源） | `GET /internal/portal/skills` | 既有；分类来源筛选待扩展 |
| `GET /api/v1/categories` | 无独立分类读端点；分类前端静态枚举 | 待 P2 后端化 |
| `GET /api/v1/skills/{slug}/evaluation` | 无 | 待新建（评测域，P2） |
| `GET /api/v1/skills/{slug}/files` | 详情 `metadata.files` 扁平投影；`portal_skill_files` 表无读写 | 待新建文件列表/内容端点（P2） |
| `GET /api/v1/skills/{slug}/file?path=` | 无单文件内容端点 | 待新建（P2） |
| `GET /api/v1/open/skills/{slug}/versions/{v}/signature` | 应用制品签名验签管线既有；Portal 版本签名待对齐 | 部分复用，Portal 侧 P2 |
| `GET /install/skillhub.md`、`GET /ai/release.md` | `GET /internal/portal/docs/:pageKey`（白名单三页） | 映射到指南内容页 |
| 插件列表/详情 | `GET /internal/portal/plugins`、`/plugins/:ownerEmployeeId/:slug` | 既有 |
| MCP 列表/详情 | `GET /internal/portal/mcps`、`/mcps/:slug` | 既有 |
| 专家包列表/详情 | `GET /internal/portal/skill-packages`、`/skill-packages/:packageSlug` | 既有；搜索/分页待扩展 |
| `auth/sms/send\|verify`、`auth/me`、`auth/logout` | `GET /internal/identity/login/options`、`/challenge`、`POST /login/password`、钉钉 start/complete、`GET /identity/actor`、`POST /identity/logout` | 通道差异见 §3.5 |
| `community/skills/publish`、`skill-icons/upload`、`auth/tokens` | `POST /internal/portal/dashboard/publish` 族 + 统一上传端点 | 既有草稿/上传/提交链路；token 管理不在保留范围 |

### 5.2.5 不复制 / 不单列跟进的目标侧行为

1. **目标站双响应信封**：不进入内部核心；适配层只在外部边界做必要翻译。
2. **目标登录提供方**：内部方法集合为 `password | dingtalk_sso`（`contracts/login.ts:3`）；目标站实测可见微信扫码。微信回调属新增工作，短信/GitHub 未获实证，不在本期默认移植（风险 R11）。
3. **评论层级**：目标实测为两层加回复预览；内部数据库触发器同样强制两层，不扩展无限嵌套（风险 R12）。
4. **目标 UGC 互动指标**：下载量、外部评分、粉丝数等不映射为内部稳定字段。
5. **排除模块接口**：企业专区、SkillPay、SOUL、大赛、LoopForge 的端点与模型一律不迁入。

---


## 5.3. 数据导入策略

### 5.3.1 取材定位：公开 API 仅作契约参考

- 目标站公开 API 只用于对照字段、分页、排序与错误语义，**不作为默认数据源**。
- **不默认批量抓取目标站技能**：REA 本轮实测技能列表 `total=234887`，该值只是采集时点快照；本期不启动全量爬取，任何批量导入须先有权利依据与批次方案（风险 R2）。
- **不默认抓取目标 UGC**：评论、评分、点赞、收藏、关注关系默认不导入（§4.5）。

### 5.3.2 权利、授权与来源登记

每一批次导入前必须登记：

| 登记项 | 要求 |
|---|---|
| 权利依据 | 资源所有者授权、平台许可条款或内部合法来源；无权利依据不导入 |
| 来源标识 | 目标 URL / API 路径、资源 owner+slug、抓取快照时间 |
| 许可条款 | 许可类型、使用限制、署名要求、到期时间 |
| 责任人 | 导入申请人、权利复核人 |
| 版本快照 | 导入时目标版本号与内容哈希，便于追溯与回滚 |

登记记录随导入批次落库（独立审计表或导入批次表），不与业务资源混写。

### 5.3.3 导入管线（复用既有安全能力）

1. **暂存区**：先入影子库 / 暂存存储，不直接写生产业务表。
2. **去重**：按 `owner + slug` 判重；内容按 `sha256` 判重；重复条目记录合并决策，不重复建版本。
3. **病毒扫描**：复用 `MalwareScannerPort` / `ClamAvMalwareScanner`（`scanner.clamav.ts`，INSTREAM）；`infected` 或扫描不可用按 fail-closed 处理，不得放行。
4. **签名 / 验签**：复用 `SignatureSignerPort` / `SignatureVerifierPort`（Ed25519，`signature.ed25519.ts`）；外来制品先验签再入库；内部落库产物按管线签名。
5. **元数据校验**：Zod / class-validator 对齐内部 DTO；metadata 白名单收窄，未知字段不入稳定列。
6. **不可变落库**：版本号在资源内唯一（`portal_skill_versions_unique` 等）；已发布版本不覆写，修订走新版本。
7. **审计与 outbox**：导入动作经 outbox 记录（`contracts/outbox.ts` 端口：append/claim/heartbeat/complete/fail/quarantine），失败批次可追溯。

### 5.3.4 回滚与批次边界

- 导入按独立批次组织，批次内资源可整体撤销（删除批次标记的暂存与已导入条目，版本与文件关联一并清理）。
- 版本不可变约束下，回滚不修改历史版本内容，而是撤销未发布批次或标记归档。
- 生产导入前必须在可重置的测试数据库演练同一批次；演练数据可整体丢弃。
- 存储管线既有 `storage.pipeline.ts` 与上传策略 `upload-policy.ts`（7 种 kind）作为资产入库参考；技能文件 kind 对齐既有策略，不新增绕过管线的直传通道。

### 5.3.5 默认不迁移的数据

| 数据类别 | 处置 | 说明 |
|---|---|---|
| 目标站用户账号 | 不迁移 | 内部身份以本地 `employees` + 钉钉绑定为准；目标用户标识不映射内部员工 |
| 评论 / 回复 | 不迁移 | 依赖作者身份；如需历史评论，须单列授权、匿名化与层级两层映射方案 |
| 评分 / 点赞 / 收藏 | 不迁移 | 互动指标不伪造；内部互动从空状态起步 |
| 目标站会话 / token | 不迁移 | 会话在内部重新建立 |
| 目标站下载量 / 外部热度 | 不写入内部列 | 仅作参考展示时须标注来源，不进稳定契约 |

### 5.3.6 导入验收闸门（P2 数据任务出口）

- 批次权利登记齐全且经复核；暂存扫描/验签记录可查；去重报表无冲突；版本唯一性约束生效；回滚演练成功；导入条目数与哈希清单一致；无 UGC 混入生产。

---



## 6. 分阶段验收方案

> 阶段顺序即为依赖顺序：P0 基线 → P1 只读核心 → P2 内容补齐 → P3 登录发布闭环 → P4 硬化。每阶段出口断言未达成，不进入下一阶段；工作量不拆分为人日或百分比。

### 6.1 P0 — 可构建与联通基线

**目标**：恢复可构建状态，建立测试与数据库基线，前后端在既有 `/internal` 契约上联通；不承诺业务功能完成。

| 侧 | 任务 |
|---|---|
| 前端 | 在用户完整项目直接运行 `typecheck / lint / build`，先区分真实问题与审计快照的取材缺口；不得因快照未打包 2 个 logo、`deploy/nginx.conf`、`.openai/hosting.json` 就认定用户项目缺文件；把 `npm test` 与 build 纳入 CI（当前 CI 仅 typecheck + lint，前端审计 §7.6） |
| 后端 | 建立测试基线：`test:api-data`、`test:input-validation`、contracts 包 vitest run（需 `TEST_DATABASE_URL` / Docker）；核对快照取材边界（`apps/web`、`apps/worker`、`infra`、`scripts`、根 `tsconfig.base.json`），不据快照推断完整仓库缺文件；契约三处小修：补 `LOGIN_RATE_LIMITED`、错误码改用常量、CatalogQuery 必填性与 DTO 默认值注释对齐 |
| 数据 | 确定导入权利边界、暂存环境与批次登记模板；此阶段不向生产导入任何目标数据 |

**出口断言**：

1. 前端在真实源码副本上 `build` 成功（非快照推断）；后端测试基线在可重置数据库上跑完并留存报告。
2. 前后端本地联通冒烟：匿名访问首页与技能列表，`/internal/...` 请求到达后端并返回 ProblemDetails 规范错误或裸 DTO。
3. 契约对照表完成：保留模块端点、分页形状、错误码、排序枚举逐字段登记。

**证据类型**：构建日志、测试报告与覆盖率记录、CI 流水线记录、联通冒烟请求/响应样本、契约对照表文件、仓库文件清单核对记录。

**回滚点**：前端依赖/配置改动在独立分支，未并入业务主干；后端契约修正保持向后兼容（新增常量与错误码，不改既有 wire 形状）；测试暂存库可整体丢弃。

**前置依赖**：快照补齐、测试数据库与 Docker 环境可用、后端缺失源码目录可访问。

### 6.2 P1 — 公开只读核心

**目标**：保留模块中匿名可读的列表/详情/指南链路接真实后端，空态与错误态不伪造数据。

| 侧 | 任务 |
|---|---|
| 前端 | 首页、全部技能、技能详情、插件列表/详情、MCP 列表/详情、专家包列表/详情、使用指南内容页接真实端点；复用 `ResourceListView` / `ResourceDetailView` / `ContentPageView`；映射层 metadata 白名单收窄；保留 fixtures 双门禁（仅 DEV 且显式开启） |
| 后端 | 核对 portal 只读链路（home/skills/plugins/mcps/skill-packages/docs）查询、计数同条件、受众隔离、出口脱敏；确认匿名读边界；补齐列表查询参数解析（string → number） |
| 数据 | 仅导入经授权的少量演示条目入演示环境；不导 UGC；演示条目挂批次标记可清除 |

**出口断言**：

1. 匿名身份可浏览四类资源列表与详情、专家包、指南页；401 公开读按匿名重试一次处理，不弹登录窗。
2. 缺版本/缺安全报告/缺评测时展示未知或空态，不伪造成功分数或状态（前端 `tests/portal.test.tsx:926` 同类断言）。
3. 列表 total 与 items 同条件；分页形状与所属域一致（§3.3.1）。

**证据类型**：只读 e2e（fixture 环境与真实后端环境各一套）、DTO 映射单测、接口响应样本、空态/错误态截图、演示数据批次清单。

**回滚点**：前端区块可经 feature flag 退回静态/fixture 展示；后端只读查询可回退上一版本；演示数据按批次标记删除。

### 6.3 P2 — 版本 / 评测 / 插件 / 专家包 / 指南补齐

**目标**：补齐 P1 暴露出的内容管理向缺口：版本历史、TRACE 评测、文件树、插件/DSH 字段、专家包搜索分页、指南多文章。

| 侧 | 任务 |
|---|---|
| 前端 | 版本时间线面板（当前版本卡保留）；评测报告 Tab 与 `EvaluationPanel`（无数据展示空态）；MCP `tools` / 连接类型 / 健康状态展示；插件详情渲染 `repositoryUrl/syncStatus`；专家包搜索/排序/分页复用 `useListUrlState` 模式；指南目录/多文章与页面内标题 TOC；DSH 以 metadata runtime 标记最小实现 |
| 后端 | 新增 Portal 资源版本历史读端点（`GET /internal/portal/{type}/{id}/versions` 族）；新建评测域读模型与端点（关联资源+版本，五维条目）；`portal_skill_files` 读写链路（复用统一上传与存储管线）；`skill-packages` 支持 `q/page/pageSize`；`content_pages` 白名单扩展与多文章查询；插件 metadata schema 校验 |
| 数据 | 授权版本包、文件、评测结果走 §4.3 管线导入；登记评测来源与版本；专家包成员仅 published 技能 |

**出口断言**：

1. 版本序列、changelog、发布时间、状态可读；版本号唯一不可变；文件清单含路径/大小/sha256/扫描状态。
2. 评测条目五维结构完整；无评测数据时空态展示；**评测与 validation-checks、安全报告在 UI 与数据模型上均可区分**（风险 R7）。
3. 专家包列表搜索/分页生效，总数与 items 一致；包内技能均为 published。
4. 指南多文章可按 pageKey 查询，Markdown 经消毒渲染。

**证据类型**：新端点 OpenAPI/契约测试、版本/文件/评测映射单测、导入批次审计与哈希清单、空态断言测试、端点响应样本。

**回滚点**：新端点挂独立路由族，可单独下线；前端新 Tab/区块可隐藏；导入批次可整体撤销；评测域表可在影子库先行验证后再并入。

**前置依赖**：P1 出口断言达成；权利批次登记完成；评测数据来源与许可明确。

### 6.4 P3 — 登录发布真实闭环

**目标**：在可重置数据库与真实凭据下跑通登录 → 创建 → 上传 → 回读 → 提交 → 版本的浏览器闭环；审核生命周期按既有契约对齐。

| 侧 | 任务 |
|---|---|
| 前端 | 登录 options/challenge/加密信封/钉钉 handoff/returnTo 安全校验；发布草稿六步、Zod 校验、三段式上传、回读续编、提交审核、字段级错误回填、脏数据保护；动作级登录门槛续做；评估审核工作台 UI（approve/request-changes/withdraw/publish 既有函数零消费） |
| 后端 | identity 链路核对（会话撤销/过期/停用、限流、防重放）；发布状态机、审核队列 CAS、快照与 outbox；制品 ClamAV fail-closed + Ed25519 验签；CSRF/nonce/timestamp 中间件；`LOGIN_RATE_LIMITED` 前端文案与契约码对齐 |
| 数据 | 内部员工/部门以本地身份源为准；不导入目标用户；发布产物入内部存储；上传资产保留清理通道 |

**出口断言**：

1. 真实可重置数据库 + 真实测试账号下，解除 `portal.real.spec.ts` 的 skip，跑通「登录 → 首页/Dashboard → 发布草稿 → 上传 → 回读 → 提交 → 版本 → 退出」链路并留存记录。
2. 限流时返回 `LOGIN_RATE_LIMITED` 且前端单独提示；错误信封为 ProblemDetails；401 双语义恢复正确（公开读匿名重试，写端点弹窗）。
3. 未签名/扫描失败制品不得进入 passed 状态；草稿失败复用同一草稿 ID；会话可吊销。

**证据类型**：真实 e2e 执行记录（视频/日志/报告）、会话与安全审计日志、上传与验签扫描记录、审核状态流转记录、接口请求/响应样本。

**回滚点**：草稿可废弃；提交审核可撤回；会话可吊销；已上传资产可清理；审核工作台 UI 可独立下线，不影响发布主链路。

**前置依赖**：P2 出口断言达成；测试账号与钉钉应用配置可用；测试数据库可重置。

### 6.5 P4 — SSR / SEO 与性能硬化

**目标**：按产品定位决定 SEO 方案；首页聚合与资源详情性能有量化记录；缓存与连接池配置到位。

| 侧 | 任务 |
|---|---|
| 前端 | 路由级 title/description/OG/canonical；`robots.txt` 与 sitemap；评估预渲染或 SSR 方案（当前纯 SPA，worker 仅 SPA fallback）；首页聚合区块数据化；文件树懒加载评估；bundle 体积治理延续既有惰性注册策略 |
| 后端 | home 聚合 count 双查询压测与缓存策略；连接池显式配置；缓存失效与版本/发布联动；接口性能基线 |
| 数据 | 无新增迁移；仅核对导入批次在性能基线中的体积影响 |

**出口断言**：

1. 首页、资源详情、指南页可输出独立 meta 与可抓取 HTML（若选型为 SSR/预渲染）；若判定内部门户无外部 SEO 诉求，该结论显式记录为「不适用」而非「未做」。
2. 首页/列表/详情接口有压测记录与缓存命中率；首屏产物体积有对比基线。

**证据类型**：SEO 校验结果、Lighthouse/压测报告、缓存配置与命中率记录、构建产物体积报告、部署回退记录。

**回滚点**：SSR/预渲染作为独立部署层，可回退纯 SPA；缓存可整体失效；前端 meta 注入可按路由开关。

**前置依赖**：P3 闭环达成；SEO 诉求边界（内部门户 or 可公开索引）经产品确认。

---



## 7.1 风险登记册

> 每项给出：触发信号、缓解措施、验收闸门、关联阶段。闸门未过不得进入下一阶段。

| ID | 风险 | 触发信号 | 缓解措施 | 验收闸门 | 关联阶段 |
|---|---|---|---|---|---|
| R1 | **范围蔓延**：排除模块（企业专区/SkillPay/SOUL/大赛/LoopForge）被夹带进接口、模型或迁移 | 需求文档出现支付、广场、投票大赛、工作流编排字段；路由/表结构出现排除域命名 | 保留/排除清单冻结；新字段评审时对照 §1.2；适配层拒绝为排除模块建契约 | 契约对照表与迁移表中无排除域实体；评审记录留痕 | P0–P2 |
| R2 | **数据来源权利不明**：抓取或导入无授权内容 | 批次缺许可条款；来源为匿名镜像；资源含第三方付费/付费版标识 | 无权利依据不导入；§4.2 登记模板强制复核；优先内部授权条目；外部内容先过法务/权利复核 | 每批次权利登记齐全；扫描记录可追溯；无授权条目未入生产 | P0、P2 |
| R3 | **SSR 架构选择**：在 SPA 基础上仓促选型 SSR/SSG，造成双套渲染与运维成本 | 未确认 SEO 诉求即引入 SSR 框架；meta 注入与预渲染方案并行 | P4 先确认可索引性诉求；方案对比（纯 CSR meta / SSG 预渲染 / SSR）记录取舍；部署层可回退 SPA | 选型决策书经确认；回退路径演练通过；渲染产物与契约一致 | P4 |
| R4 | **目标未验证登录后行为**：目标站登录后的页面、接口、权限未实测，照搬猜测 | 方案中出现「目标登录后应该…」但无抓取或实测证据；前端按目标截图设计登录后页面 | 内部登录行为以既有 identity 契约与真实 e2e 为准；目标登录后行为仅列待验证假设；P3 真实闭环前不固化 | 登录后链路经真实 e2e 验证；未验证项列入第 7 节清单 | P3 |
| R5 | **双分页形状混淆**：`PageResult` 与 `PaginatedResult` 混用，前端解析缺 page/pageSize 或多余字段 | 前端类型引用错配；列表总数与页码不一致；interaction 列表出现分页控件但后端不返回页码 | §3.3.1 形状对照表固化；契约测试锁定 items/total 或 items/page/pageSize 字段；新增端点显式声明形状 | 两类分页各有契约测试；前端列表按域取类型；无跨域形状互译 | P0、P1 |
| R6 | **文件与版本模型缺口**：`portal_skill_files` 有表无代码；Portal 资源壳仅当前版本 | 详情文件树只能内嵌 metadata；版本历史无序列；文件上传绕过既有管线 | P2 先补版本历史读端点，再补文件读写；复用 unified-upload 与 storage 管线；版本唯一约束与不可变规则先落库 | 版本序列、文件清单、sha256/扫描状态可查；无绕过管线的直传通道 | P2 |
| R7 | **TRACE 评测与安全扫描/validation-checks 混淆**：用版本校验点或安全报告冒充评测 | UI 把安全扫描状态放入「评测报告」Tab；评测分数取自 ClamAV/校验结果 | 评测域独立建模与独立端点；安全报告、validation-checks、TRACE 评测三者在文案、字段、Tab 上明确区分；空态不伪造分数 | 三类数据来源与展示可区分；评测空态断言通过；代码评审确认无字段复用 | P2 |
| R8 | **目标站变动**：参考快照/API 随后续站点改版漂移 | 抓取页面结构、字段、总数变化；目标端点 404/形状变更 | 目标材料仅作参考；内部契约以自身 DTO 为准；适配层隔离目标字段；快照标注采集日期 | 内部端点不依赖目标未验证字段；契约对照表注明目标变更待复核 | P1–P4 |
| R9 | **快照取材边界**：构建必需文件与后端目录缺失，快照结论被误当作可运行现状 | 构建在缺失 import 处失败；引用了不在快照内的 `apps/web/infra/tsconfig.base.json` | P0 先核对真实项目与快照的取材差异；所有「可构建/可运行」判断以真实源码副本执行结果为准；快照未取内容只列证据边界 | 真实项目与快照差异核对完成；构建/编译在真实副本上跑通 | P0 |
| R10 | **构建/测试数据库未验证**：测试未执行、数据库未联通，却被表述为通过 | 报告出现「测试通过」「数据库正常」但无执行记录；CI 缺 test/build 步骤 | 测试基线在 P0 建立；可重置测试库；未执行项在第 7 节显式登记；CI 补 test 与 build job | 测试报告与数据库连接记录留存；CI 门禁含 test/build | P0、P3 |
| R11 | **登录提供方差异**：内部 `password/dingtalk_sso` 与目标站通道（短信等）不一致 | 前端按目标短信流程设计；后端 SSO 配置与内部钉钉应用不符 | 提供方差异单列；新通道作为独立需求；options 由服务端 methods 条件渲染，前端不硬编码通道 | 登录 options 与服务端 methods 一致；未接入通道不出现在 UI；真实登录闭环验证 | P3 |
| R12 | **评论层级越界**：按目标深楼层做无限嵌套，与数据库两层触发器冲突 | 类型改为递归 replies；提交「回复的回复」；前端出现三级以上缩进 | 维持两层上限；触发器 `PORTAL_REPLY_DEPTH_EXCEEDED` 保留；如需三层须先改数据库约束与迁移，单列评估 | 评论提交仅两层；深度约束有测试覆盖；前端缩进与层级一致 | P1、P2 |
| R13 | **专家包总数口径**：任务口径 total=54 与快照 UI 58 不一致，被硬编码 | 前端写死 54/58；列表总数取自快照静态值 | 总数以内部库查询 `total` 字段为准；快照数字仅作对照；P2 分页接口返回真实 total | 列表 total 与 items 同条件；无硬编码总数；口径差异记录在案 | P2 |
| R14 | **评分/下载字段非稳定契约**：`score/downloads/rating` 可选字段被当作稳定列 | 详情页展示下载量/评分但后端无对应列；`stars=favoriteCount` 被解释为评分 | 字段标可选；未知态展示；后端稳定前不进契约；映射层集中处理 | 字段契约对照表标注稳定性；UI 不伪造评分/下载量 | P1、P2 |
| R15 | **fixture / 静态数据被当作生产证据** | 演示结论引用 fixtures 种子；静态文案被误认为接口数据 | fixtures 双门禁（DEV + 显式开关）；生产构建恒定关闭；测试与演示数据隔离登记 | 生产响应无 fixture 数据；演示条目有批次标记可清除 | P1 |
| R16 | **错误码机制分散**：字符串字面量匹配与登记制并存，新错误码漏档 | 新错误码只在前端枚举出现，后端契约无常量；`LOGIN_RATE_LIMITED` 漏处理 | P0 收敛到 contracts 常量；portal/identity 字符串匹配迁移到登记制；字段级 issues 回填链路保持 | 错误码有常量表；限流与登录错误前端均有分支；契约测试覆盖 | P0、P3 |

---


## 7.2 明确不能声称已完成的运行验证

以下事项目前**未在运行环境中验证**，任何交付表述不得写成「已通过 / 已完成 / 可用」：

1. **后端测试未执行**：api-data、input-validation、contracts 及包内测试均未运行；不存在「测试通过」结论（后端审计 §六）。
2. **前端测试未执行**：Vitest 单测、Playwright fixture e2e、sites-worker 测试均未运行；断言密度高不等于通过（前端审计 §7.6）。
3. **构建未在真实副本上成功跑通**：前端快照缺 4 个构建必需文件；后端缺根 `tsconfig.base.json` 等，类型编译基线未静态验证；当前无构建成功记录（前端审计 §1；后端审计 §六）。
4. **数据库未联通**：未连接任何 PostgreSQL；表结构、索引、触发器、种子数据结论来自迁移源码静态阅读，未经运行核对（后端审计 §6.4、§六）。
5. **真实后端浏览器端到端验收未完成**：`tests/e2e-real/portal.real.spec.ts` 默认 skip；「登录 → 创建 → 上传 → 回读 → 提交」链路未在可重置数据库与真实凭据下跑通（前端审计 §5.13、§7.5）。
6. **登录后行为未验证**：登录后的工作台、权限矩阵、审核入口等真实表现未联通验证；前端目前仅消费 actor 的 `roleCodes/permissions/departmentIds`，无路由级/按钮级权限矩阵实现（前端审计 §2.4）。
7. **TRACE 评测未实现、未执行**：内部无评测域表/契约/端点；**不得用应用 `validation-checks`（版本自动校验点）或安全扫描报告（ClamAV / latestSecurityReport）代替 TRACE 评测**（前端审计 §5.7；后端审计 §4.5；风险 R7）。
8. **文件树与版本历史未联通**：`portal_skill_files` 表零读写代码；Portal 资源无版本历史/diff 端点；当前文件树为 metadata 扁平投影（后端审计 §4.2、§4.4）。
9. **导入管线未实际运行**：去重、扫描、签名、不可变落库、批次回滚仅复用既有能力设计，尚未对任何真实批次执行演练（§4）。
10. **目标站时点数据与登录后接口边界**：技能列表 `total=234887`、专家包 `total=54` 是本轮公开游客态时点样本，不是内部导入目标，也不保证未来不变；目标登录后接口未核实，公开 API 仅作契约参考（§2.1、§4.1）。
11. **本地副本与镜像/快照一致性未核对**：前端本地工作副本与公开 git 镜像、打包快照的逐字节差异未核对；后端两级快照范围不全（前端审计 §6.6；后端审计 §一）。
12. **OpenAPI 类型为占位**：`src/apis/generated/portal.ts` 仅 29 行占位、无运行时消费方；`npm run generate:api` 需后端 `openapi.json` 在线生成，当前未执行（前端审计 §4.3、§7.4）。
13. **SSR/SEO 未实现**：纯 SPA、单一静态 meta、无 og/robots/canonical/sitemap/预渲染；P4 之前不得声称可被索引（前端审计 §4.7）。
14. **CI 质量门禁不完整**：现有 CI 仅 typecheck + lint，无 test、无 build、无 e2e（前端审计 §7.6）。

---


## 7.3 目标站仍未验证的交互

- 历史版本点选后文件树与正文联动；指南页内锚点行为。
- TRACE 评测分数生成管线及 SVG 坐标逐维对应；DSH 精确字段语义。
- 登录后回跳与会话建立、真实收藏/评论写入、发布提交与审核。
- 短信、GitHub 等未在目标弹窗实测到的通道不得写成目标确定需求。

## 7.4 现有前端架构缺口

- 当前为纯 CSR SPA；技能详情与指南的目标 SSR/预渲染、动态 meta、OG、canonical、robots、sitemap 需要新增。
- MCP `tools`、连接类型与健康状态已映射但未渲染；专家包缺搜索/分页；发布审核 API 缺 UI；非 App 资产上传与单会话回读待补。
- 上述缺口可通过既有分层扩展承接，不构成整体重写理由。


## 8.1 最终来源索引

| 来源 | 链接或路径 | 本报告采用范围 |
|---|---|---|
| 前端源码快照审计 | https://ucn8uzyc4neg.feishu.cn/file/QDtkbl2yGolMNhxKH7hcLUSWnwb | 210 文件静态代码证据；不据此推断完整项目不可构建 |
| 后端源码快照审计 v2 | https://ucn8uzyc4neg.feishu.cn/file/LMZGbgRvNotQSUx6Ax6chpcUnSg | 437+18 文件静态代码与 contracts 证据 |
| 保留范围清单 | https://ucn8uzyc4neg.feishu.cn/file/Frh3b6uaooAujuxcEmPccCltnNc | 范围基线；旧 trending 等推断由双工具实证修订 |
| REA 静态五维分析 | https://ucn8uzyc4neg.feishu.cn/file/NQavbpITyonwhhxyYGQceK78n5d | 工具能力与代码结构 |
| craft-anything 静态五维修订版 | https://ucn8uzyc4neg.feishu.cn/file/UNqXb5IaeoRQ0xxGt87cCWLbncg | 正式仓库能力，不含替代仓库假设 |
| REA/craft 顺序实证报告 | https://ucn8uzyc4neg.feishu.cn/file/APMHbBaamoyb1yxktq3caZYSn1d | REA 21 场景；craft 旧“未运行”段由本报告第 2.7 节替代 |
| REA 原始证据包 | https://ucn8uzyc4neg.feishu.cn/file/YPicb4NgMot1MDxlAawcPjjjnob | 136 文件；完整响应体以 p1/p1_rerun 为准 |
| craft 最终证据包 | https://ucn8uzyc4neg.feishu.cn/file/B8ImbS3wxodO2hx2r0McxN8Gnrg | 144 文件，18/18 及失败记录、截图、复现脚本、SHA-256 |
| craft 最终证据索引 | `/home/user/Doubao/chats/38455844138396418/craft-verification/craft-verification-summary.json` | 21 个模块相关 Evidence ID 的核对来源 |
| 13 行模块矩阵 | https://ucn8uzyc4neg.feishu.cn/file/BPe3bfACNoZY46xrJqycRAyLnnb | 本报告第 4 章来源；trending 绝对化残留已在合并时修正 |
| 迁移、验收与风险方案 | https://ucn8uzyc4neg.feishu.cn/file/T6TQbWQfBoDA2lxLlAacF0D8nvc | 本报告第 5—7 章来源；合并时更新实证边界 |
| 前端有效源码快照 | https://aka.doubaocdn.com/s/l9aTNMXbcx | 210 文件，只读审计输入 |
| 后端主源码快照 | https://aka.doubaocdn.com/s/iV2c23fO46 | 437 文件，只读审计输入 |
| contracts 补充快照 | https://aka.doubaocdn.com/s/q9oPciLAQh | 18 文件，只读审计输入 |
| craft 官方发布资产 | https://github.com/storytold/craft-anything/releases/download/v0.6.1/craft-anything-0.6.1-linux-x86_64.tar.gz | v0.6.1 实际运行二进制 |

## 8.2 代码路径映射

- 前端 `src/...` → `D:\workspace\AI-HUB-PORTAL\src\...`。
- 后端 `packages/...` → `D:\workspace\AI-HUB-PLATFORM\packages\...`；`apps/api` 为 NestJS 入口。
- 快照未包含依赖、构建产物、`.git`、真实环境文件以及部分图片和部署配置；这些是审计取材边界，不是用户项目缺文件或不可构建的结论。

## 8.3 最终交付与复核记录

- 最终 MD 与 DOCX 内容同源，DOCX 由最终 MD 一次性排版生成。
- 范围复核：12 个保留范围；技能详情与文件树单列，故矩阵 13 行；排除模块未进入目标分级与迁移主线。
- 证据复核：前端、后端、contracts、REA 21 场景、CRAFT 18/18 与首页 capture/states 均按各自能力边界引用。
- 失效假设清理：无替代仓库、无第二仓库地址待确认、无 craft 未运行的现行结论、无公开镜像替代本机源码、无条件式“源码不可得”结论。

