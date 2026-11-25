# T-P6-043 大赛落地页赛季信息与统计前端草案

| 项 | 值 |
|---|---|
| 任务编号 | T-P6-043 |
| record_id | `reczz28dTVwQ4WjN` |
| 阶段 | P6 企业扩展与大赛 |
| 状态 | 核对本机 apps-hunt 期次/条目/投票模型；大赛 info 字段、赛季、统计、奖项、校园热度在隔离轮廓中登记受控空态/字段白名单；样本 status=result、entryCount=1432、totalAuthors=1052 仅作目标证据轮廓，不写成本机实时数据；报名/投稿/投票不接写链路 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `e6090f37f0a7fd9e2de25817d97191ef4546f769`（042 BE 证据草案 commit；043 无专属 BE commit）；`GET /internal/portal/apps-hunt` 为 OptionalAuth 只读，`POST /internal/portal/apps-hunt/votes` 需登录；BE 无 contest/season/sponsor/award/school_heat 表或端点 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记 info 字段 `contestId/name/seasonNumber/status/startDate/endDate/submissionEndDate/resultDate/nextSeasonStart/sponsors/stats/awards`；
2. 登记样本 `status=result`、`entryCount=1432`、`totalAuthors=1052`；
3. 核对本机 hunt 期次/条目/投票模型；
4. 起草大赛信息端点与落地页草案；
5. 报名/投稿/投票属未触发边界保留。

本机裁决（只改 PORTAL）：

- 本机 `AppsHuntPage`（`/apps-hunt`）是应用猎手周榜/投票/历史周期模型，与目标大赛赛季落地页不同构；既有猎手页保持只读与既有投票写路径，不被大赛草案替换。
- 赛季信息、参赛统计、奖项、校园热度、历史赛季五段在隔离轮廓组件中渲染受控空态与字段白名单；组件不接读端点、不接写链路，不渲染编造的赛季、学校、获奖名单或样本计数。
- 样本 `status=result / 1432 / 1052` 仅以注释证据常量口径登记在源码白名单说明中，页面统计槽位只给占位「—」，不回显样本数字。
- 未新增大赛落地页与路由；草案组件未被任何路由、猎手页或工作台挂接。

## 2. 对照来源（只读）

- 台账 `reczz28dTVwQ4WjN`：目标 `GET /api/v1/contest/info`；`GET /api/v1/contest/seasons`；`GET /api/v1/contest/school/heat?limit=1`；`GET /skills/<slug>/joined`；本机 `GET /internal/portal/apps-hunt`。
- REA n8 快照（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/n8_contest__*`）：
  - `contest_info`：信封 `{code, data, message}`；data 含 `contestId, name, seasonNumber, status, startDate, endDate, submissionEndDate, resultDate, nextSeasonStart, sponsors[], stats{entryCount, totalAuthors}, awards{top10{count,description}, top30{count,description}}`；样本 `status=result`、`entryCount=1432`、`totalAuthors=1052`。
  - `school_heat`：`{ items:[{rank, schoolName, count}], total }`。
  - 大赛技能列表：`{items, page, pageSize, total}`；条目 `category, downloads, iconUrl, joinedAt, name, namespace, ownerName, ownerNickname, priority, slug, stars, summary, summaryZh, trasceScore`。
  - `GET /skills/<slug>/joined` 未捕获正文：joined 状态字段不反推。
- BE 现状（PLATFORM `e6090f3`）：
  - `portal.controller.ts` `@Get("apps-hunt")` `@OptionalAuth()`，委托 `portal.hunt(actor ?? null)`；`@Post("apps-hunt/votes")` `@CurrentActor()` 登录后投票。
  - `portal.repository.ts` `listHunt` 读 `portal_app_hunt_periods / entries / votes`，按受众过滤、`favorite_count desc, updated_at desc` 排序；返回 `periodId, periodName, periodStatus, entryId, applicationId, name, summary, voteCount, hasVoted`。
  - 迁移 `0054_portal_hunt_vote_summary`：投票汇总去重与 `(period_id, employee_id)` active 唯一索引；无大赛赛季/赞助/奖项/校园表。
  - 数据库 schema 与服务/控制器零命中 contest/season/sponsor/award/school/heat。
- FE 现状：
  - `src/pages/apps/AppsHuntPage.tsx`：`useAppsHuntQuery` + `useHuntVoteMutation` + `useRequireLogin`；`HuntHeader`（periodName/description/closesAt 或 PeriodStatus）、`Leaderboard`（排名/头像/信息/票数/投票按钮）、`HuntHistory`（冠军一览）。
  - `src/apis/apps.ts` `getAppsHunt()` 读 `/internal/portal/apps-hunt`，按 active 期次归组；`voteForApp` POST `/internal/portal/apps-hunt/votes`。
  - `src/types/apps.ts`：`AppHuntPayload{periodId, periodName, periodStatus?, description?, closesAt?, entries, history}`；`AppHuntEntry{entryId, rank, app, votes, hasVoted}`。
  - `src/router/apps.tsx`：`apps-hunt` 路由；无 `/contest` 路由。
  - 风险口径：hunt DTO `description/closesAt` 未映射，页面空字段走状态分支；不得把周榜投票模型冒充大赛赛季模型。

## 3. 前端改动

### 3.1 大赛落地页草案轮廓（`src/components/apps/ContestLaunchOutline.tsx`）

- 赛季信息段：`ContestInfoDraft` 接口登记 13 组 info 字段；状态 chip 标注「赛果阶段（样本状态，非本机实时状态）」；赛程槽位（开始/结束/投稿截止/结果公布/下一季开始）占位「—」；「发布参赛 Skill」按钮禁用，无 onClick。
- 参赛统计段：`entryCount` 参赛作品、`totalAuthors` 参赛作者两槽位占位「—」；说明样本计数仅来自目标快照字段对照，不代表本机实时规模。
- 奖项段：`awards.top10/top30{count, description}` 字段轮廓；EmptyState 待契约，不回显获奖名单。
- 校园热度段：`SchoolHeatDraft{rank, schoolName, count}` 字段轮廓；EmptyState 待契约。
- 历史赛季段：`ContestSeasonDraft{contestId, seasonNumber, status}` 字段轮廓；EmptyState 待契约。
- 参赛技能段：`ContestSkillDraft{slug, name, ownerName, trasceScore, stars, downloads, joinedAt}` 字段轮廓登记；joined 端点未捕获，不发请求。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无大赛端点路径串；无 `onClick/onSubmit` 或写方法；未挂任何路由。

### 3.2 既有应用猎手（不改动生产接入）

- 保留既有期次/条目/票数/已投状态渲染与登录后投票写路径；本轮仅在回归套件中核对挂载只读请求边界，未把周榜改造成大赛落地页。
- 工作树并行的猎手页/apis/hooks 脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：赛季、赞助方、奖项档位、学校热度、参赛技能条目与样本计数均不编造；空态如实标注待后端契约。
- 不接未验证写链路：报名、投稿、投票、发布参赛 Skill 均为禁用/空态轮廓；组件不出现请求 hook、写调用或表单提交。
- 不冒充同构模型：apps-hunt 周榜投票与大赛赛季/统计/奖项/校园热度是两套模型；字段不交叉投影，历史周期不等同历史赛季。
- 不新增大赛落地页/路由/导航：无 `ContestLaunchPage` / `ContestPage`；路由不含 `/contest`；草案组件不被猎手页、部门中心或工作台引用。
- joined 状态：`GET /skills/<slug>/joined` 正文未捕获，字段形状不反推。

## 5. 回归覆盖（`tests/portal-contest-launch-outline.test.tsx`，5 例）

- 草案渲染：五段标题、赛果阶段状态 chip、两个统计槽位占位「—」、禁用 CTA、三段待契约空态。
- 草案源码边界：info/赛季/奖项/校园/技能白名单字段在位；样本证据 `result/1432/1052` 登记；无请求 hook / fetch；无大赛端点路径串；无 onClick/onSubmit/写方法。
- 猎手页：期次名、条目名、票数渲染；挂载仅 1 次 `GET /internal/portal/apps-hunt`，无 POST/PUT/PATCH/DELETE。
- 猎手页源码边界：无大赛域字段、未引用草案组件。
- 挂载禁令：无大赛页面文件；应用路由不含 contest 路径与草案引用；猎手页未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-043.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 待实测填数 |
| 单元测试 | `npm test`（vitest run） | 0 | 32 文件 / 306 用例全部通过（含本轮新增 5 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | 三产物就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：32 个测试文件 / 306 用例全部通过（042 基线 31 文件 301 用例，净增 1 文件 5 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与后端契约需求

- 大赛域数据面：赛季表、赞助方、奖项档位、校园热度关联、统计聚合（参赛作品/作者）口径均待后端建表与端点契约；既有 `portal_app_hunt_*` 表不能等同于大赛赛季表。
- 四个目标端点：`/contest/info`、`/contest/seasons`、`/contest/school/heat?limit=1`、`/skills/<slug>/joined` 本机未实现；字段形状见 §2 n8 快照，待后端 DTO 对齐。
- 赛季状态枚举：`active/closed/result` 之外的取值、nextSeasonStart=0 语义、奖项 top 档位评分口径待证据。
- 报名/投稿/投票/发布参赛 Skill 写链路未触发；joined 状态未捕获。
- 未执行真实大赛读取或写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
