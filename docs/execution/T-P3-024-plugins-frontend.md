# T-P3-024 DSH 插件列表/详情字段白名单对齐前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-024 |
| record_id | `reczz28dTVoVezJv` |
| 阶段 | P3 公共目录与详情 |
| 状态 | native plugins 公开读链路既有；本轮按后端证据收窄插件投影白名单，剥离无证据字段，守住收藏计数口径 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据提交 | PLATFORM `36dbf6937a8b947f24d4d526acc79d0c3c38cd14` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为 DSH 插件列表卡片与详情字段：头像、分类、manifest、stars、topics、repositoryUrl、syncStatus、readme、installCommand、兼容、安全、版本、作者。后端证据（36dbf69）裁决本机插件与 skill/mcp 共用 native 读模型，公开投影仅 `name / summary / ownerEmployeeId+ownerName / resourceId / slug / resourceType / status / favoriteCount / isFavorited / createdAt / updatedAt / 行内 redacted metadata`；评分、下载/安装计数、verified scope、topics、manifest、头像、独立分类列、readme 子端点与 app 专属版本/兼容/截图/安全状态/概述装配均无证据，不补、不渲染、不构造。收藏计数 `favoriteCount` 是收藏数，不充当评分或下载量。

## 2. 对照来源（只读）

- 后端证据：PLATFORM 提交 `36dbf6937a8b947f24d4d526acc79d0c3c38cd14`；基线文档 `docs/execution/T-P3-024-plugins-field-baseline.md`（§2.1 白名单、§2.2 禁区字段、§2.3 排序归一、§3 鉴权边界、§4 禁区）；证据脚本 `scripts/p3-024-plugins-field-baseline.test.mjs`（7 例）。
- 台账任务：NDJSON 第 24 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）；目标参考 `GET /api/v1/plugins?...&scope=verified`、`/plugins/categories`、`.../readme` 为旧仓口径，本机无对应端点。
- 本机端点：`GET /internal/portal/plugins`（列表）、`GET /internal/portal/plugins/:ownerEmployeeId/:slug`（详情）；分类复用全局 `/categories`，插件不设独立分类端点。

## 3. 前端改动

### 3.1 类型收窄（`src/types/source.ts`）

- `PluginSummary` 仅保留 `type: "plugin"`；移除 `repositoryUrl`、`syncStatus`。
- `PluginDetail` 仅保留 `type: "plugin"`；移除 `readme`、`installCommand`。
- MCP 自有 `connectionType / healthStatus / configTemplate / authentication` 与 skill 自有 `installCommand` 不在本轮剥离范围。

### 3.2 API 投影（`src/apis/source.ts`）

- `mapPluginSummary`：不再从 metadata 取 `repositoryUrl / syncStatus`；`iconUrl` 置 `null`（插件无头像资产关联）。
- `getPlugin`：概述回落 `item.summary`，不再读取 metadata `readme`；`version` 回落 `null`，`compatibility / screenshots` 回落 `[]`，`securityStatus` 回落 `unknown`，`publishedAt` 回落 `null`，`files` 置 `undefined`；不构造 `readme / installCommand / repositoryUrl / syncStatus`。
- 列表/详情仍挂 `allowAnonymousRetry`：匿名公开读，401 不弹登录弹窗。

### 3.3 视图与离线演示数据

- `src/components/common/ResourceDetailView.tsx`：安装段取值链移除 `asPluginDetail()?.installCommand` 分支，插件回落通用打开入口文案；未使用的 `asPluginDetail` 导入一并移除。
- `src/apis/fixtures.ts`：dev-only 插件列表种子移除 `repositoryUrl / syncStatus / downloads`；插件详情分支移除 `readme / installCommand`，并把版本/兼容/截图/安全状态/发布时间/文件清单对齐空值与未知态。

### 3.4 未改动项

- 插件列表页 `PluginsPage` 不传 `categories / categorySupported`，分类选择器本就不在插件链路渲染；排序 ToggleGroup 沿用 018 既有透传，`stars / downloads / installs` 由后端在读模型内归一收藏分排序，前端不新造评分/下载聚合。
- 未新增 `/plugins/categories`、`/plugins/:owner/:slug/readme` 请求路径；未实现 readme 302 跟随。

## 4. 边界与禁区

- 不渲染评分（ratingAverage/ratingCount）、下载/安装计数（downloads/installs）、verified 标记与 scope 参数、topics、manifest、头像图、独立分类筛选。
- 不为插件装配 app 专属的版本、兼容环境、截图、安全状态、概述富文本、文件清单；该组聚合只在 app 专属装配链路内。
- 不实现历史版本点选联动文件树/预览、旧版下载、发布/回滚/审核、安装/下载/收藏/评论写链路；本轮未对接真实 PostgreSQL。

## 5. 回归覆盖（`tests/portal-plugins.test.tsx`，11 例）

- 列表白名单：DTO 夹带 `repositoryUrl / syncStatus / readme / installCommand / verified / topics / manifest / iconUrl` 等噪声时，页面模型只拾取白名单键；`iconUrl` 为 `null`、`downloads` 为 `undefined`，噪声键不进模型。
- 列表请求：不携带 `scope / verified` 参数，不请求 `/plugins/categories`；空列表返回空页，不伪造条目。
- 详情白名单：概述回落摘要；版本 `null`、兼容 `[]`、截图 `[]`、安全状态 `unknown`、发布时间 `null`、文件清单 `undefined`；不构造 `readme / installCommand / repositoryUrl / syncStatus`；详情 URL 不带 `/readme` 后缀。
- 404 信封：不可见资源按 `PORTAL_RESOURCE_NOT_FOUND` 错误边界处理，不补齐详情字段。
- 匿名边界：列表/详情公开读后登录弹窗状态为 `null`，不触发登录。
- 详情视图：头部/摘要渲染，侧栏版本/兼容/安全状态保持未知占位，不渲染下载计数与头像图；安装段回落通用打开入口，不输出插件安装命令；404 进入错误态且不弹窗。
- 列表视图：卡片渲染名称/作者/收藏计数；不渲染分类选择器、verified、topics；空列表进入空态。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-024.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 15 文件 / 150 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：15 个测试文件 / 150 用例全部通过（含本轮新增 `tests/portal-plugins.test.tsx` 11 例；023 基线为 14 文件 139 例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线（AGENTS.md 已记录不做 manualChunks 分包）。
- ESLint：`eslint src tests` 0 error / 5 warning，5 条均为基线 `src/components/ui/*`（badge/button/navigation-menu/tabs/toggle react-refresh），本轮新增与改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style（白名单未含），本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 评分/下载/安装计数：无插件域表与列；`stars / downloads / installs` 排序值后端放行但归一到收藏分，真实计数口径待后续契约。
- verified 范围筛选：无标记列；app catalog 的 `TrustLabel` 不复用到插件。
- 插件头像、topics、manifest：无资产关联与列证据，前端回退占位/空态。
- 详情 `repositoryUrl / syncStatus / readme / installCommand / compatibility / version / screenshots / securityStatus`：native 不构造，需后续写链路 metadata 约定或独立读模型后再对齐。
- readme 正文 302 跟随：无后端端点与抓取逻辑，保留缺口。
- 插件分类筛选：native 无分类列；目录数据来自全局 `/categories`，分类交互未测。
- 安装/下载按钮、上游同步字段回写：台账标注未测，本轮保留缺口。
- 未对接真实 PostgreSQL；插件样本 metadata 在真实库的装配情况未在离线环境验证；目标 `/api/v1/...` 响应正文未在会话外读取。
- E2E、SSR/SEO 未跑。
