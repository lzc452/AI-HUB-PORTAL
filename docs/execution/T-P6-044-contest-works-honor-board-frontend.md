# T-P6-044 参赛作品列表与荣誉榜前端草案

| 项 | 值 |
|---|---|
| 任务编号 | T-P6-044 |
| record_id | `reczz28dTVzD6XgT` |
| 阶段 | P6 企业扩展与大赛 |
| 状态 | 登记作品条目字段、total=1432 与获奖 awardCounts gold5/silver5/bronze5/sparkle0、awards[15] 字段为目标证据轮廓；综合/下载/收藏/最新页签与两赛道只做受控空态轮廓；排序字面量 `trasce` 与字段 `trasceScore` 按实测拼写保留；无翻页/排序/投票写请求 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `8aec2ebd737e43fca6c7c1de900618591000184e`（043 BE 证据草案 commit；044 无专属 BE commit）；BE server 源码零命中 contest/final-awards/trasce；仅既有 `apps-hunt` 周榜投票模型 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记作品条目字段与 `total=1432`；
2. 登记获奖 `awardCounts gold5/silver5/bronze5/sparkle0` 与 `awards[15]` 字段；
3. 对齐页签 综合/下载/收藏/最新 与两赛道轮廓；
4. 排序参数字面量 `trasce`、字段 `trasceScore` 按实测拼写保留；
5. 票数/状态字段、历史赛季未覆盖保留。

本机裁决（只改 PORTAL）：

- 本机 `AppsHuntPage` 周榜/投票/历史周期与大赛作品列表/荣誉榜不同构；既有猎手页保持只读与既有投票写路径，不被草案替换。
- 作品列表与荣誉榜两段在隔离轮廓组件中渲染受控空态与字段白名单；组件不接读端点、不接翻页/排序/投票写链路，不渲染编造的作品、获奖名单或样本计数。
- 样本 `total=1432`、档位计数 gold/silver/bronze/sparkle 与 awards 15 条仅以注释证据口径登记；页面计数槽位只给占位「—」。
- 未新增作品/榜单页面与路由；草案组件未被任何路由、猎手页或工作台挂接。

## 2. 对照来源（只读）

- 台账 `reczz28dTVzD6XgT`：目标 `GET /api/v1/contest/skills?sort=trasce&page=1&pageSize=9`；`GET /api/v1/contest/<contestId>/final-awards?season=3`；本机 `GET /internal/portal/apps-hunt`。
- REA n9 作品列表（`n9_contest_skills__api_v1_contest_skills_sort_page_pageSize.json`）：信封 `{items, page, pageSize, total}`，`total=1432`；条目 `category, downloads, iconUrl, joinedAt, name, namespace{canonicalName, displayName, handle, publicSlug}, ownerName, ownerNickname, priority, slug, stars, summary, summaryZh, trasceScore`。
- REA n10 荣誉榜（`n10_contest_winners__api_v1_contest_2026_s3_final_awards_season.json`）：`{awardCounts{gold, silver, bronze, sparkle}, awards[15], contestId, seasonNumber}`；样本 `gold=5, silver=5, bronze=5, sparkle=0`；获奖条目 `awardName, awardTier, awardedAt, category, contestId, displayName, downloads, iconUrl, namespace, ownerHandle, ownerNickname, seasonNumber, skillSlug, stars, summary, summaryZh`。
- 拼写口径：综合排序字面量 `sort=trasce`，评分字段 `trasceScore`；均为实测拼写，不规范化为 `trace` / `traceScore`。`sparkle=0` 为样本值；排序原因未推断。
- BE 现状（PLATFORM `8aec2eb`）：server 源码零命中 `contest` / `final-awards` / `trasce`；既有 `portal_app_hunt_*` 表与 `apps-hunt` 读/投票端点不等同大赛作品/荣誉榜表。
- FE 现状：
  - `src/pages/apps/AppsHuntPage.tsx`：期次名/描述/截止时间或状态、排行榜条目与投票按钮、历史周期；字段为 `periodId/periodName/periodStatus/description/closesAt/entries/history`。
  - `src/apis/apps.ts`：`getAppsHunt` 读 `/internal/portal/apps-hunt`；`voteForApp` POST `/internal/portal/apps-hunt/votes`。
  - `src/router/apps.tsx`：`apps-hunt` 路由；无 `/contest` 路由。

## 3. 前端改动

### 3.1 作品列表与荣誉榜草案轮廓（`src/components/apps/ContestWorksOutline.tsx`）

- 参赛作品段：排序页签 综合（`trasce`）/下载（`downloads`）/收藏（`stars`）/最新（`joinedAt`），按钮禁用；两赛道占位槽位（赛道名称待契约）；`ContestWorkDraft` 登记作品条目字段；EmptyState 待契约，不发起列表、翻页或排序请求。
- 荣誉榜段：四档位槽位 金奖/银奖/铜奖/人气奖，占位「—」；`AwardCountsDraft{gold, silver, bronze, sparkle}` 与 `ContestAwardDraft` 登记档位计数和获奖条目字段；EmptyState 待契约，不回显获奖名单。
- 样本证据以注释登记：`total=1432`、gold5/silver5/bronze5/sparkle0、awards 15 条、`trasce`/`trasceScore` 拼写；组件内不实例化样本数据。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无大赛端点路径串；无 `onClick/onSubmit` 或写方法；未挂任何路由。

### 3.2 既有应用猎手（不改动生产接入）

- 保留既有期次/条目/票数/已投状态渲染与登录后投票写路径；本轮仅在回归套件中核对挂载只读请求边界，未把周榜改造成作品/荣誉榜页。
- 工作树并行的猎手页/apis/hooks 脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：作品、获奖名单、档位计数、total 与赛道名称均不编造；空态如实标注待后端契约。
- 不接未验证写链路：翻页、排序切换、投票、报名、投稿均为禁用/空态轮廓；组件不出现请求 hook、写调用或表单提交。
- 不冒充同构模型：apps-hunt 周榜投票与大赛作品/荣誉榜是两套模型；字段不交叉投影，历史周期不等同历史赛季。
- 拼写不擅改：`trasce`、`trasceScore` 按目标快照实测拼写保留；禁止改成 `trace`、`traceScore`。
- 不新增作品/榜单页面/路由/导航：无 `ContestWorksPage` / `ContestWinnersPage` / `ContestAwardsPage`；路由不含 `/contest`；草案组件不被猎手页、部门中心或工作台引用。
- 票数/状态字段、历史赛季榜单、两赛道划分口径未覆盖，不反推。

## 5. 回归覆盖（`tests/portal-contest-works-outline.test.tsx`，4 例）

- 草案渲染：作品/荣誉榜两段标题、四个排序页签禁用、两赛道占位、四档位槽位占位「—」、两段待契约空态。
- 草案源码边界：作品/奖项白名单字段在位；`trasce`/`trasceScore` 拼写在位且无 `traceScore`；样本证据 1432/gold/silver/bronze/sparkle 登记；无请求 hook / fetch；无大赛端点路径串；无 onClick/onSubmit/写方法。
- 猎手页：期次名、条目渲染；挂载仅 1 次 `GET /internal/portal/apps-hunt`，无写请求；源码无大赛域字段与草案引用。
- 挂载禁令：无作品/榜单页面文件；应用路由不含 contest 路径与草案引用；猎手页未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-044.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过，无报错 |
| 单元测试 | `npm test`（vitest run） | 0 | 33 文件 / 310 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 0 fail / 0 cancelled / 0 skipped / 0 todo |
| 生产构建 | `npm run build` | 0 | 构建成功；三产物齐全 |
| Lint | `npm run lint` | 见 §6.1 | eslint 0 error / 5 warning；styles 基线既有失败 |

### 6.1 测试与 lint 明细

- 单元测试：33 文件 / 310 用例（043 基线 32 / 306，本轮净增 1 文件 4 用例）。
- Sites worker：0 fail（043 基线 5/5）。
- 生产构建：退出码 0；三产物 `dist/client/index.html`（545 B）、`dist/server/index.js`（483 B）、`dist/.openai/hosting.json`（31 B）；chunk 体积警告为基线既有。
- ESLint：0 error / 5 warning，全部位于 `src/components/ui/*`（react-refresh/only-export-components，基线既有）；本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 JSX style；与 043 基线一致，非本轮引入。

## 7. 未验证项与后端契约需求

- 大赛作品/荣誉榜数据面：作品表、获奖表、档位定义、两赛道划分、统计聚合口径均待后端建表与端点契约；既有 `portal_app_hunt_*` 表不能等同大赛表。
- 两个目标端点：`/contest/skills?sort=trasce&page=1&pageSize=9`、`/contest/<contestId>/final-awards?season=3` 本机未实现；字段形状见 §2 n9/n10 快照，待后端 DTO 对齐。
- 排序枚举：`trasce/downloads/stars/joinedAt` 之外的排序键、分页信封、赛道筛选口径待证据。
- 票数/状态字段、历史赛季榜单、`priority` 取值语义、`sparkle` 档位定义未覆盖；joined 状态正文未捕获。
- 未执行真实大赛读取或写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
