# T-P3-025 MCP 列表/详情字段白名单对齐前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-025 |
| record_id | `reczz28dTVoVbtAB` |
| 阶段 | P3 公共目录与详情 |
| 状态 | native MCP 公开读链路既有；本轮按后端证据收窄列表/详情投影白名单，守住工具形状守卫与无 owner 详情路由 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据提交 | PLATFORM `d58830604a7aaadd3919d2b56ab3ea39d0a9bffe` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为 MCP 服务器列表卡片与详情字段：publisher/publisherType/repoUrl/stats、tags、status、connectionType/healthStatus/tools[]/configTemplate/authentication，以及分类、排序方向、readme 子端点。后端证据（d588306）裁决本机 MCP 与 skill/plugin 共用 native 读模型，公开投影仅 `name / summary / ownerEmployeeId+ownerName / resourceId / slug / resourceType / status / favoriteCount / isFavorited / createdAt / updatedAt / 行内 redacted metadata`；publisher/publisherType/repoUrl、连接/调用计数 stats、头像 iconUrl、独立分类列、`order` 方向参数、readme 子端点与 app 专属版本/兼容/截图/安全状态/概述装配均无证据，不补、不渲染、不构造。收藏计数 `favoriteCount` 是收藏数，不充当评分或下载量。

## 2. 对照来源（只读）

- 后端证据：PLATFORM 提交 `d58830604a7aaadd3919d2b56ab3ea39d0a9bffe`；基线文档 `docs/execution/T-P3-025-mcp-field-baseline.md`（§2.1 白名单、§2.2 禁区字段、§2.3 路由差异与排序、§3 鉴权边界、§4 禁区）；证据脚本 `scripts/p3-025-mcp-field-baseline.test.mjs`（6 例）。
- 台账任务：NDJSON 第 25 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）；目标参考 `GET /api/v1/mcp/servers?...&order=desc`、`/mcp/categories`、`.../readme` 为旧仓口径，本机无对应端点。
- 本机端点：`GET /internal/portal/mcps`（列表）、`GET /internal/portal/mcps/:slug`（详情，**不带 owner 段**，控制器 owner 传 null）；分类复用全局 `/categories`，MCP 不设独立分类端点。

## 3. 前端改动

### 3.1 类型层（`src/types/source.ts`）

- `McpSummary` 保留 `type: "mcp"` 与行内自由键 `connectionType?`（stdio/sse/streamable_http）、`healthStatus?`（healthy/degraded/offline）；不声明 publisher/publisherType/repoUrl/stats。
- `McpDetail` 保留 `tools: Array<{ name: string; description: string }>`、`configTemplate`、`authentication`；app 专属版本/兼容/截图/安全状态/概述不在 MCP 模型内扩充。

### 3.2 API 投影（`src/apis/source.ts`）

- `mapMcpSummary`：`iconUrl` 置 `null`（MCP 无头像资产关联）；`connectionType / healthStatus` 仅作行内 metadata 自由键，枚举非法值回落 `undefined`，不整包透传。
- `getMcp`：详情路由保持 `/internal/portal/mcps/:slug` 单段；`tools[]` 元素经形状守卫（`name / description` 均为字符串），非法元素剔除；`configTemplate` 缺省回落空串，`authentication` 缺省回落「未声明」；概述回落 `item.summary`，`version` 回落 `null`，`compatibility / screenshots` 回落 `[]`，`securityStatus` 回落 `unknown`，`publishedAt` 回落 `null`，`files` 置 `undefined`；不构造 publisher/publisherType/repoUrl/stats。
- 列表/详情仍挂 `allowAnonymousRetry`：匿名公开读，401 不弹登录弹窗。

### 3.3 视图与离线演示数据

- `src/pages/source/McpsPage.tsx` / `McpDetailPage.tsx`：沿用既有渲染，不新增分类选择器、发布方/仓库/统计计数、头像图、readme 链接；详情安装段仅渲染配置模板与认证方式。
- `src/apis/fixtures.ts`：dev-only MCP 列表种子移除 `downloads`；MCP 详情分支对齐概述回落摘要、版本 `null`、兼容 `[]`、截图 `[]`、安全状态 `unknown`、发布时间 `null`、文件清单 `undefined`，保留 tools/configTemplate/authentication 演示形状。

### 3.4 未改动项

- 列表排序沿用既有透传，`stars / downloads / installs` 由后端在读模型内归一收藏分排序，前端不新造评分/下载/连接聚合，不登记 `order` 方向参数。
- 未新增 `/mcp/categories`、`/mcps/:slug/readme` 请求路径；未实现 readme 302 跟随。
- Dashboard 发布页写侧的 repositoryUrl/connectionType 表单属写链路，不在本轮剥离范围。

## 4. 边界与禁区

- 不渲染发布方（publisher/publisherType）、仓库地址（repoUrl）、连接/调用计数 stats、头像图、独立分类筛选、评分（ratingAverage/ratingCount）与下载/安装计数。
- 不为 MCP 装配 app 专属的版本、兼容环境、截图、安全状态、概述富文本、文件清单；该组聚合只在 app 专属装配链路内。
- `tools[]` 不假设后端已解析元素形状；非法元素前端守卫剔除；`configTemplate / authentication / tags` 走行内 metadata 自由键，不整包泄露凭据。
- 不实现历史版本点选联动文件树/预览、旧版下载、发布/回滚/审核、安装/下载/收藏/评论写链路；本轮未对接真实 PostgreSQL。

## 5. 回归覆盖（`tests/portal-mcps.test.tsx`，13 例）

- 列表白名单：DTO 夹带 publisher/publisherType/repoUrl/stats/iconUrl/ownerAvatarUrl 等噪声时，页面模型只拾取白名单键；`iconUrl` 为 `null`，`downloads` 为 `undefined`，噪声键不进模型。
- 枚举守卫：`connectionType` 非法值（grpc）、`healthStatus` 非法值（broken）回落 `undefined`，不整包透传。
- 列表请求：不携带 `order / scope / verified` 参数，不请求 `/mcp/categories`；空列表返回空页，不伪造条目。
- 详情守卫与回落：7 个工具元素仅 2 个合法保留（null/数字名/缺名/缺描述/描述非字符串均剔除）；概述回落摘要，版本 `null`、兼容 `[]`、截图 `[]`、安全状态 `unknown`、发布时间 `null`、文件清单 `undefined`；不构造 publisher/publisherType/repoUrl/stats；详情路径单段无 owner，不带 `/readme` 后缀。
- 自由键缺省：`configTemplate` 缺省回落空串，`authentication` 缺省回落「未声明」，tools 缺省为空数组；不补默认模板。
- 404 信封：不可见资源按 `PORTAL_RESOURCE_NOT_FOUND` 错误边界处理，不补齐详情字段。
- 匿名边界：列表/详情公开读后登录弹窗状态为 `null`，不触发登录。
- 详情视图：头部/摘要渲染，侧栏版本/兼容/安全状态保持未知占位，不渲染发布方/仓库/统计与头像图；安装段渲染配置模板与认证方式；404 进入错误态且不弹窗。
- 列表视图：卡片渲染名称/作者/收藏计数；不渲染分类选择器、连接/调用计数与发布方；空列表进入空态。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-025.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 16 文件 / 163 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：16 个测试文件 / 163 用例全部通过（含本轮新增 `tests/portal-mcps.test.tsx` 13 例；024 基线为 15 文件 150 例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线（AGENTS.md 已记录不做 manualChunks 分包）。
- ESLint：`eslint src tests` 0 error / 5 warning，5 条均为基线 `src/components/ui/*`（react-refresh），本轮新增与改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style（白名单未含），本轮未新增样式违规。

## 7. 未验证项与缺口登记

- publisher/publisherType/repoUrl/stats：无后端列与聚合；卡片对应字段待后续契约或写链路 metadata 约定。
- tools[]：后端不解析、不守卫元素形状；前端守卫过滤 name/description 均为字符串，非法元素剔除，工具清单的真实完整性待真实库样本验证。
- configTemplate/authentication：行内 metadata 自由键；认证缺省文案为前端回退，后端不提供默认值；凭据整包泄露风险依赖后端 redact。
- connectionType/healthStatus：枚举取值以后续契约为准，当前后端不校验。
- MCP 分类 chips：native 无分类列，前端分类控件不在 MCP 链路渲染；目录数据来自全局 `/categories`，分类交互未测。
- readme 正文与 302 跟随：无后端端点与抓取逻辑，保留缺口。
- 安装命令复制、客户端选择、27 个 MCP 移动轮廓详情结构：台账标注未展开，本轮不补。
- 未对接真实 PostgreSQL；MCP 样本 metadata 在真实库的装配情况未在离线环境验证；目标 `/api/v1/mcp/...` 响应正文未在会话外读取。
- E2E、SSR/SEO 未跑。
