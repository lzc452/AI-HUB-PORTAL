# T-P3-027 专家包列表/详情/批量成员对齐前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-027 |
| record_id | `reczz28dTVrBDhAJ` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 列表分页信封 + 搜索/排序/分页接线；详情 published 成员与作者自映射 href；批量只读契约适配；无证据字段剥离 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | 锁定提交 `6d1124f00af577d407163b5e475a30178d785e38`；基线文档 `AI-HUB-PLATFORM/docs/execution/T-P3-027-skill-packages-batch.md`；控制器 `skillPackages/skillPackage/skills/batch` 均 `@OptionalAuth()` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为专家包（skillset）列表、详情成员与批量取成员。后端证据确认三个公开读出口：

- `GET /internal/portal/skill-packages`：查询参数 `q`（`query` 旧别名，q 优先）匹配 name/summary；排序白名单 `latest`/`updated_at`（默认 updated_at 降序）/`name`（名称升序）；`page`/`pageSize`（上限 100）；非法分页回落默认值；响应信封 `{items,total,page,pageSize}`；仅 `status='published'` 包。
- `GET /internal/portal/skill-packages/:packageSlug`：返回包信息与 published 成员；未发布成员不进数组；成员字段 `skillId/skillSlug/name/summary/ownerEmployeeId/ownerName`，href 由前端按成员自身作者 + slug 自映射。
- `POST /internal/portal/skills/batch`：公开只读，`@HttpCode(200)`；请求草案 `{ids: string[]}`（≤100，空数组允许）；响应 `{count,items[],missing[]}`，`count` 恒等于 `items.length`；未命中/未发布/不可见键进 `missing` 原样返回；不 insert/update/delete、不记 outbox、不落请求体、不写库。

## 2. 对照来源（只读）

- 后端证据：PLATFORM 提交 `6d1124f`；`portal.types.ts:74-128`（包输入/摘要/成员/详情/分页结果、批量输入与结果）；`portal.dto.ts:287-364`（`PortalSkillPackageQueryDto`、`PortalSkillBatchRequestDto`、归一化函数）；`portal.controller.ts:483-503`（三条路由）。
- 基线文档：`AI-HUB-PLATFORM/docs/execution/T-P3-027-skill-packages-batch.md` §2 字段证据对照、§3 可见性与鉴权、§4 边界禁区。
- 台账任务：NDJSON 第 27 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）。
- 本机既有实现：`src/pages/skills/SkillPackagesPage.tsx`、`SkillPackageDetailPage.tsx`、`src/apis/skills.ts`、`src/types/skills.ts`。

## 3. 前端改动

### 3.1 类型与契约层

- `src/types/skills.ts`：新增 `PackageSortBy`（latest/updated_at/name）、`PackageQuery`、`SkillPackageListDto`、`SkillPackageListPage = PageResult<SkillPackageSummary>`、`SkillBatchResultDto`、`SkillBatchResult`；包摘要仅保留标识/名称/摘要/作者/成员数/更新时间。
- `src/apis/skills.ts`：`listSkillPackages(query)` 改返回分页信封；排序值经白名单过滤后拼 `q/sortBy/page/pageSize`；新增 `batchSkills(ids)` POST 只读，items 经 `mapSkillSummary` 映射，missing 原样归集；详情成员 href 映射 `/skills/{ownerEmployeeId}/{skillSlug}`（本地路由 `/skills/:userId/:skillSlug`，不复制目标站 `/hermes/skill/<slug>` 形式）。
- `src/hooks/keys.ts`：`packages(query)` 入参化 queryKey；新增 `batch(ids)`；`keys.ts` 保持零运行时依赖。
- `src/hooks/skills.ts`：`useSkillPackagesQuery(query)`；新增 `useBatchSkillsQuery(ids)`（`enabled: ids.length>0`，`retry:false`）。
- `src/apis/fixtures.ts`：新增 `fixtureSkillPackagePage(query)`，q 匹配名称/摘要；name 名称升序，其余 updatedAt 降序；分页切片返回信封；批量 fixture 返回空 items 与 missing 原样。

### 3.2 列表页（`src/pages/skills/SkillPackagesPage.tsx`）

- 接 `useListUrlState` 的 q/page 与排序；搜索 `ExpandableSearch`、排序 `Select`（最新更新/名称）、`Pagination`；空结果进入 `EmptyState`，带清除筛选入口。
- 保留自有卡片网格，不复用含 stars/downloads 渲染的 `ResourceCard`；不渲染分类选择器、收藏/下载/评分/星级、角色/安全/来源/行业/徽章。

### 3.3 详情页（`src/pages/skills/SkillPackageDetailPage.tsx`）

- 成员按后端 published 数组渲染；序号 + 成员卡片；href 走成员自映射。
- 去掉「按推荐顺序执行」等步骤编排措辞与流程连接箭头；成员数组为空进入 `EmptyState`，不渲染占位成员。

### 3.4 集成报告

- `src/apis/API-INTEGRATION-REPORT.md`：包列表/详情登记分页信封与成员自映射口径；`batchSkills` 登记为「契约已实现（无 UI 消费）」只读预留，请求键 `ids` 为本机草案。

## 4. 边界与禁区

- 不补无列字段：角色 role / 安全 security / 来源 source / 行业 industry / 徽章 badge；收藏数 / 下载量 / 评分 score / 星级 stars（不拿 favorite_count 冒充评分或下载量）；分类 category（无 category_id 列，分类 Tab 未验证不补）；步骤编排（无步骤表）；其余 52 包详情结构不展开。
- 不装配 app 专属 repository/readme/install/兼容/截图/securityStatus 到专家包。
- 批量为只读语义：前端不新增收藏/投票/评分/评论等写动作；批量请求键 `ids` 为本机草案，待目标契约复核。
- 未对接真实 PostgreSQL；列表/详情/批量匿名公开读，401 仅表示访客状态，不弹登录。

## 5. 回归覆盖（`tests/portal-skill-packages.test.tsx`，13 例）

- 列表正常：信封 `items/total/page/pageSize` 映射正确；白名单字段外不投影 stars/downloads/role/security/industry/badge/category。
- 列表参数：q/page/pageSize 透传；非法 `score` 排序被剥离；不发 category/order 参数；合法 `name` 透传；空列表空页不伪造条目与计数。
- 详情：成员 href 按作者 + slug 自映射；skillCount 取成员数组长度；包不存在 404 信封走错误边界。
- 批量：请求体 `{ids}` 透传；`count` 恒等于 items.length；missing 键原样返回且不补条目；空 ids 空信封。
- 匿名与边界：列表/详情/批量公开读不触发登录弹窗；列表卡片不渲染分类/下载/收藏/评分/星级；空列表空态；详情成员链接与无编排措辞；空成员空态。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-027.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 18 文件 / 184 用例全部通过（含本轮新增 13 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：18 个测试文件 / 184 用例全部通过（含本轮 `tests/portal-skill-packages.test.tsx` 13 例；026 基线为 17 文件 171 例）；既有 `tests/portal.test.tsx` 包列表断言适配分页信封。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 批量请求键：目标站请求体未在 REA 证据留存（`request_body: false`），本机草案 `ids` 为技能 resourceId 列表；若目标契约使用 slug/handle 组合，需拿到真实请求样例后调整。
- 包详情角色/安全/来源/行业/徽章字段：无后端列与装配；卡片对应控件待后续契约或 metadata 约定。
- 分类 Tab、步骤编排、其余 52 个包详情结构：台账标注未展开，本轮不补。
- 收藏/下载/评分：包表无列；不拿 `favorite_count` 冒充评分或下载量。
- 批量 hook 当前为预留契约层，UI 未消费 missing 解析；后续成员卡片如需批量回读资源详情再接。
- 未对接真实 PostgreSQL；包与成员在真实库的装配情况未在离线环境验证；E2E、SSR/SEO 未跑。
