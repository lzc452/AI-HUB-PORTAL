# T-P3-019 前端详情读链路对齐（头部 / 概述 / 侧栏 / 相关推荐边界）

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-019 |
| record_id | `reczz28dTVlnDXRc` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 四条公开详情读链路字段投影与既有契约核对就位；推荐 / 用量 / starred 子端点无本机契约，不发二次请求、不造字段 |
| 分支 | `feature-doubao-work-develop` |
| 后端契约提交 | PLATFORM `ebca2718a70cd496cd674b57b59b4ef879060f85` |
| 环境 | 1399-IT-100158；Node v22.23.2；后端运行时 / 真实联调未验证 |

## 1. 操作目标

核对门户四类资源（App / Skill / Plugin / MCP）详情页的头部元信息、Markdown 概述、侧栏指标与相关推荐边界，按本机后端读模型证据投影字段；未发布 / 不存在按 404 错误态呈现；缺失字段保持 unknown / 空态，不伪造评分、下载计数、tokens 预估或推荐邻居。

## 2. 对照来源（只读）

- 后端契约：PLATFORM 仓提交 `ebca2718a70cd496cd674b57b59b4ef879060f85`；基线 `docs/execution/T-P3-019-detail-read-baseline.md`（后端执行记录，字段表 / 可见性 / 异常边界 / 禁区）。
- 目标证据：REA `n13_detail_segments`（首屏并发 files / evaluation / recommendations / token-usage / signature 段）；FE 审计 §5.4；设计参照 `docs/research/skillhub-cn/portal/components/resource-detail.spec.md`。
- 本机现状：`src/pages/skills/SkillDetailPage.tsx`、`src/pages/apps/AppDetailPage.tsx`、`src/pages/source/{PluginDetailPage,McpDetailPage}.tsx`、`src/components/common/ResourceDetailView.tsx`、`src/utils/resource-detail.ts`、`src/apis/{common,apps,skills,source}.ts`、`src/types/common.ts`、`src/hooks/{skills,apps,source,common}.ts`。

## 3. 后端契约要点（ebca2718）

### 3.1 头部字段

| 目标字段 | 本机证据 | 前端投影 |
|---|---|---|
| 图标 | `metadata.iconUrl` | `iconUrl`，缺省回退名称首字母头像 |
| 标题 | `name` | `detail.name` |
| 归属 | `ownerEmployeeId` / `ownerName` / `metadata.departmentName` | `owner.employeeId` / `owner.displayName` / `owner.departmentName` |
| 安全标识 | `metadata.securityStatus`（`passed / pending / failed / unknown`） | 白名单收敛，其余回落 `unknown` |
| 标签 | `metadata.tags`，回退 `customTagNames` | `tags`，回退链已实现 |
| 版本号 | `metadata.version`、`currentVersionId`（native 不返回后者） | `version`；`currentVersionId` 仅 app 链路保留 |
| 更新时间 | `updatedAt`，ISO 字符串 | `updatedAt` 原样透传，侧栏 `formatDate` 渲染 |
| 独立评分 | 无评分列 | 不投影 rating，不渲染评分控件 |

### 3.2 概述与安装入口

- 概述：`metadata.overview`，回退 `readme` / `summaryHtml` / `summary`。
- 兼容环境：`metadata.compatibility`；投递类型：`metadata.deliveryTypes`（app）。
- 文件清单：`metadata.files`（`id/name/path/type/size/language/downloadUrl`），有文件时插入只读代码页签。
- 截图：`metadata.screenshots`；发布时间：`metadata.publishedAt`（ISO）。
- 安装 / 配置：skill `installCommand`、plugin `installCommand`、mcp `configTemplate`；未验证唤起协议（提示词复制、Zip、本地 Agent 入口）不补。

### 3.3 侧栏指标

| 指标 | 本机证据 | 前端处置 |
|---|---|---|
| 收藏 | `favoriteCount: number`、`isFavorited: boolean` | `stars` 计数 / `isStarred` 布尔原样保留；收藏语义，不是点赞数、不是下载量 |
| 版本 / 兼容 / 安全 / 更新 | 见 3.1、3.2 | 侧栏按证据渲染；缺省回落「暂无版本号 / 未声明 / 暂无安全报告」 |
| tokens 预估 | 目标 `available/found/estimated/model/requestId/queryType/usage/referenceNote` 无后端来源 | 不建模型字段、不渲染用量面板 |
| 下载量 | 无独立计数列 | `downloads` 仅在 DTO 留存时渲染，缺省保持 `undefined`、不显示计数 |
| 独立评分 | 无独立评分列 | 不投影、不渲染 |

### 3.4 可见性与异常边界

- 四条详情路由 `apps/:owner/:slug`、`skills/:owner/:slug`、`plugins/:owner/:slug`、`mcps/:slug` 均为公开读 + 匿名重试；匿名可读已发布详情。
- 不存在 / 未发布且不可见 → `PORTAL_RESOURCE_NOT_FOUND` → 404 ProblemDetails；`FORBIDDEN / OWNER_REQUIRED / SELF_REVIEW` → 403；未知资源类型 → 400。
- 前端页面守卫：`isPending` 加载态；`isError || !data` 进入错误态（「不存在或当前账号没有查看权限」），不渲染详情正文。
- 收藏写端点仍需登录；公开读链路不触达收藏 / 行为 / 下载 / 投票写端口。

## 4. 前端对齐落地

本轮以核对既有投影与补回归为主，未改详情生产源码：

| 链路 | 现状核对 |
|---|---|
| 类型投影 | `mapPortalResourceDetail`（`src/apis/common.ts`）：概述回退链、标签回退、安全白名单、版本 / 兼容 / 截图 / 发布时间 / 文件清单按 metadata 白名单收敛 |
| 详情 API | `getApp` / `getSkill` / `getPlugin` / `getMcp` 各打一条本机详情端点，`allowAnonymousRetry: true`；类型专属字段（`deliveryTypes` / `installCommand` / `configTemplate` / `tools`）就地收窄 |
| 页面守卫 | 四个详情页同构：pending 加载态、错误 / 空数据错误态、否则落入 `ResourceDetailView` |
| 视图 | 头部图标 / 标题 / 归属 / 标签 / 收藏按钮；概述 Markdown；侧栏版本 / 兼容 / 安全 / 更新；评论仅在评论页签挂载时请求 |
| 类型收窄 | `asAppDetail / asSkillDetail / asPluginDetail / asMcpDetail` 守卫替代裸断言（`src/utils/resource-detail.ts`） |

## 5. 证据缺口（不补、不造请求）

| 维度 | 证据状态 | 处置 |
|---|---|---|
| 相关推荐 `recommendations` | 目标 `/api/v1/skills/<slug>/recommendations?pageSize=3&namespace=` 本机无端点契约 | 详情首屏不发推荐请求，不渲染「换一换」/ 推荐邻居组合区；more 同 owner 邻居复用列表链路，待后端契约后接线 |
| tokens 预估 `token-usage` | 目标 `available/found/estimated/model/requestId/queryType/usage/referenceNote` 无读模型列 | 不建字段、不渲染用量面板、不编造参考值 |
| 收藏独立端点 `starred` | 本机无独立 starred 读端点 | 不发二次收藏探测请求；收藏态以详情 DTO `isFavorited` 为准 |
| 下载量 / 独立评分 | 无独立计数列 / 评分列 | 缺省不渲染；不把收藏计数冒充评分或下载量 |
| 唤起协议 / 分享海报 / 目录折叠 | 未验证 | 保留前端限制，不补安装提示词复制、Zip、本地 Agent 入口、海报与折叠目录 |
| SSR / SEO | 现有纯 CSR SPA | 不在本切片范围 |

## 6. 回归覆盖（`tests/portal-detail.test.tsx`）

- 概述回退：`overview → readme → summaryHtml → summary` 逐级回落。
- 标签回退：`tags` 优先，空时回退 `customTagNames`，再空为 `[]`。
- 安全标识：`passed / pending / failed` 原样，其余回落 `unknown`。
- 计数 / 布尔 / 时间：`favoriteCount` 为数字、`isFavorited` 为布尔，`updatedAt` ISO 字符串透传；无版本 / 发布时间时 `null`。
- 无证据字段：`downloads` 保持 `undefined`，模型不登记 `rating` / `tokens` / `estimated` / `model`。
- 正常详情：头部标题 / 归属 / 标签、概述正文、侧栏版本 / 安全 / 兼容渲染；首屏仅一条详情 GET。
- 404：`PORTAL_RESOURCE_NOT_FOUND` 信封进入错误态，不渲染详情正文。
- 空态：metadata 缺失时版本 / 兼容 / 安全回落未知文案，不显示下载计数或 tokens 预估。
- 无二次子端点：所有详情请求 URL 不含 `recommendations` / `token-usage` / `starred`。

## 7. 验收对照

| 验收项 | 状态 |
|---|---|
| 头部安全标识 / 归属 / 标签 / 版本号可见 | ✅ 按证据渲染；缺省回落未知 |
| 概述文档与安装入口可见 | ✅ Markdown 概述；安装页签按类型取命令 / 配置 |
| 侧栏指标按证据投影 | ✅ 收藏计数 / 布尔、版本、兼容、安全、更新时间 |
| 推荐区 / 用量面板 | ⚠️ 无本机契约，不渲染、不发请求；待后端端点 |
| 未验证唤起协议不补 | ✅ 保留限制 |
| 404 / 未发布错误态 | ✅ 页面守卫进入错误态 |

## 8. 门禁结果（工作树实测）

- `node docs/execution/tools/check-T-P3-019.mjs` → 退出 0 PASS
- `npm run typecheck` → 退出 0
- `npm test`（vitest run）→ 退出 0，10 个测试文件 106 用例通过（新增 10 例）
- `npm run test:sites` → 退出 0，5/5 通过
- `npm run build` → 退出 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位
- `npm run lint` → 退出 1 为基线既有：eslint 0 error / 5 warning（均 `src/components/ui/*` react-refresh），styles 失败为 HomePage 既有内联 style；无新增问题

## 9. 未验证项

后端运行时鉴权 / 委托 / 审计落库；真实联调与 DB 背靠背；推荐邻居（同 owner more）召回口径；tokens 预估 / 下载量 / 独立评分列后续补库；唤起协议（提示词复制 / Zip / 本地 Agent）；分享海报；目录折叠；SSR / SEO；E2E。
