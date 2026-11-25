# T-P3-028 活动精选专区批量读取对齐前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-028 |
| record_id | `reczz28dTVrBEdwC` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 受控专区区块草案复用 027 批量只读契约；本机无专区成员 id 来源与专区模型，不造固定榜单或新端点 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | 锁定提交 `643e91e9eabce23cf79ed4bbf09e2d2f2491ca75`；基线文档 `AI-HUB-PLATFORM/docs/execution/T-P3-028-featured-area-batch.md`；批量端点 `POST /internal/portal/skills/batch` 沿用 027 `6d1124f`，`@OptionalAuth()` + `@HttpCode(200)` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为活动精选专区（`/areas/featured`、`/areas/618`、`/areas/gaokao`、`/areas/miniprogram`）的成员装载。后端证据确认：

- 本机**无**专区列表/详情端点，无专区成员 id 来源表；专区成员集合在本机读模型中无装配入口。
- 精选成员复用 027 已落地的批量只读契约：`POST /internal/portal/skills/batch`，请求草案 `{ids: string[]}`（≤100），响应 `{count, items[], missing[]}`，`count` 恒等于 `items.length`，未命中/未发布/不可见键进 `missing`。
- 成员条目为扁平 `PortalResourceItem`：`resourceId` / `ownerEmployeeId` / `slug`；前端按 `ownerEmployeeId + slug` 自映射技能详情 href。
- 618/gaokao/miniprogram 三专区仅 CSR 壳证据（p0_shells 200 空 `#app` 挂载；craft 停在 about:blank / 503 控制台），无正文、横幅、期次与下线规则可装配。

## 2. 对照来源（只读）

- 后端证据：PLATFORM 提交 `643e91e`；`portal.service.ts` `batchSkills` 复用 `findResourceById(actor, "skill", id)` 读端口；`scripts/p3-028-featured-area-batch-baseline.test.mjs` 4 例静态断言。
- 基线文档：`T-P3-028-featured-area-batch.md` §2 证据对照、§3 可见性边界、§4 边界禁区。
- 台账任务：NDJSON 第 28 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）。
- 本机既有：027 提交 `8651e1b` 落地的 `batchSkills` / `useBatchSkillsQuery`；技能详情本地路由 `/skills/:userId/:skillSlug`。

## 3. 前端改动

### 3.1 受控专区区块草案（`src/components/areas/FeaturedAreaSection.tsx`，新增）

- Props：`title`、`description?`、`ids: string[]`；成员集合由调用方显式传入，组件内部不内置固定 id 榜单。
- 经 `useBatchSkillsQuery(ids)` 读取：`ids` 为空不发请求，直接空态；pending → `LoadingState`；error → `ErrorState`；`items` 为空 → `EmptyState`。
- 卡片链接 `item.href`（`/skills/:ownerEmployeeId/:slug` 自映射）；只渲染名称、摘要、作者显示名；不渲染收藏/下载/评分/星级，不装配嵌套 owner.handle / skill.slug / latestVersion / securityReports。
- 组件为预留草案，本轮不挂入首页或任何路由；待专区成员 id 来源契约落地后再接。

### 3.2 集成报告

- `src/apis/API-INTEGRATION-REPORT.md`：批量契约条目补注 028 专区草案区块经显式 ids 调用；登记本机无专区成员来源端点。

### 3.3 未改动项

- 未新增专区/活动/促销路由、API 函数、fixture 专区数据；未登记 618/gaokao/miniprogram 页面、横幅、期次文案或下线/换期字段。
- 未接收藏/下载/投票/评论等登录态动作；未持久化 batch 请求体。

## 4. 边界与禁区

- 不解决「专区如何圈定成员」：当前 batch 只解决给定 id 集合批量解析可见技能；id 来源待后续契约。
- 不构造目标嵌套结构（`owner.handle`、`skill.slug`、`latestVersion`、`securityReports`）；`handle` 对应本机 `ownerEmployeeId`，差异登记待契约复核。
- 三专区 inferred 轮廓不当已观察正文；不补正文卡片、横幅、期次、下线时间、有效期列或排期字段。
- 活动下线/换期/排序规则台账标注未验证，本轮不实现。

## 5. 回归覆盖（`tests/portal-featured-area.test.tsx`，5 例）

- 正常：给定 ids 经 `POST /internal/portal/skills/batch` 读取；请求体 `{ids}` 透传；卡片 href 自映射 `/skills/E2001/analysis`；名称/摘要/作者渲染。
- missing：未命中键 `skill-2` 不渲染、不补条目；链接数等于命中成员数。
- 空态：ids 为空不发批量请求；批量 items 为空进入空态，不伪造卡片。
- 匿名：actor 401 公开读不触发登录弹窗。
- 边界：除批量只读 POST 外不发其他请求；不请求 `/areas|campaign|promotion|zone` 专区来源端点。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-028.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 19 文件 / 189 用例全部通过（含本轮新增 5 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：19 个测试文件 / 189 用例全部通过（含本轮 `tests/portal-featured-area.test.tsx` 5 例；027 基线为 18 文件 184 例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 专区成员 id 集合的后端来源无证据；批量只解决给定 id 集合的可见技能解析，不解决专区圈人。
- 目标 batch 条目嵌套结构（`owner.handle`、`skill.slug`、`latestVersion`、`securityReports`）与本机扁平投影的字段映射，待目标契约复核后在适配层处理。
- 618/gaokao/miniprogram 正文、横幅、期次与下线规则：壳证据之外无观察，保留缺口。
- 活动期结束后是否下线、换期文案、专区排序：台账标注未验证，本轮不实现。
- 批量请求键 `ids` 沿用 027 草案，待真实请求样例复核；专区区块尚未接入任何页面，missing 解析的 UI 形态待来源契约落地后补。
- 未对接真实 PostgreSQL；专区与成员在真实库的装配情况未在离线环境验证；E2E、SSR/SEO 未跑。
