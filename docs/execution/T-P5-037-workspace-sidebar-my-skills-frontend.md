# T-P5-037 工作台侧栏入口与我的 Skills 轮廓前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P5-037 |
| record_id | `reczz28dTVtqJhun` |
| 阶段 | P5 协作与密钥 |
| 状态 | 核对本机问候 / 四类资源计数 / 收藏数 / 最近更新读模型；交付「我的 Skills」空态与列表行轮廓、只读资料轮廓；关注 / 实名 / 密钥入口不恢复，缺失入口登记为待确认轮廓；资料不可编辑如实标注；SessionActor 不扩手机 / 邮箱 / 实名等无证据字段 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `fe54a50c79bfbf98a91d0e51196398ffeeb7d3ba`（037 BE commit）；`GET /internal/portal/dashboard` 的 actor 委托、四类计数 / 收藏数 / 最近发布（`limit 12`，按当前员工收窄）与空态为只读契约基线；目标 `GET /api/v1/dashboard/skills`、`GET /api/v1/categories` 本机未捕获 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记目标侧栏六个入口与主区空态文案；
2. 核对本机问候 / 四类资源计数 / 收藏数 / 最近发布列表；
3. 对齐入口可达性，缺失入口按对应任务草案登记；
4. 登记资料编辑表单缺口；
5. SessionActor 字段不超证据。

本机裁决（只改 PORTAL）：

- 本机工作台概览读模型（问候、app/skill/plugin/mcp 四类计数、收藏数、混合类型最近更新）已由 `GET /internal/portal/dashboard` 提供，本轮保持只读，不把四类计数或混合最近列表冒充目标「我的 Skills」专属字段。
- 「我的 Skills」区块以独立轮廓组件挂载，条目由调用方传入；页面挂载时传空数组走空态轮廓，不发起目标 skills 端点的分页 / 排序 / 搜索 / 分类筛选请求。
- 资料卡只按 SessionActor 已有字段（displayName / employeeId）只读展示；无简介、头像、绑定、邮箱、手机、实名状态字段的证据，不补控件、不接保存 / 绑定 / 解绑链路。
- 「我的关注」「实名认证」「API 密钥」页面、路由、导航一律不恢复；本轮只在记录与护栏中登记缺口，不新增对应页面文件。

## 2. 对照来源（只读）

- 台账 `reczz28dTVtqJhun`：目标 `GET /api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at`、`GET /api/v1/categories`；本机 `GET /internal/portal/dashboard`。
- BE 契约（PLATFORM `fe54a50`）：
  - `portal.controller.ts`：`@Get("dashboard")` 经 `@CurrentActor()` 取得 actor，委托 `portal.service.dashboard(actor)`；仓储 `dashboardSummary(actor)` 返回 `counts{apps, skills, plugins, mcps, favorites}` 与 `recentResources[{resourceType, resourceId, name, status, updatedAt}]`。
  - 本机无「我的 Skills」专属列表端点，无分类筛选工作台控件。
- FE 现状：
  - `src/pages/dashboard/DashboardPage.tsx`：问候（`displayName` 回退「同事」）、四类计数卡、收藏数卡、混合类型最近更新列表；本轮挂载两个轮廓组件。
  - `src/apis/static-data.ts`：`dashboardNavItems` 五项（个人中心 / 发布 / 设置 / 收藏 / 评论）；`/dashboard/notifications` 路由存在但不在侧栏。
  - `src/router/dashboard.tsx`：index / publish / setting / stars / comments / notifications 六个子路由，整组由 `AuthGuard` 守门。
  - `src/types/common.ts` `SessionActor`：`employeeId / displayName? / roleCodes / permissions? / departmentIds / primaryDepartmentId / sessionId`，无 phone / email / realName / verified / binding / avatarUrl / bio。
  - `src/pages/dashboard/SettingPage.tsx`：仅会话信息、退出登录与管理控制台链接，无资料编辑表单。

## 3. 前端改动

### 3.1 资料只读轮廓（`src/components/dashboard/WorkspaceProfileOutline.tsx`）

- Props：`displayName?`、`employeeId`；渲染昵称（空态回退「同事」）与 `@工号`。
- 说明文案：「个人资料暂不可编辑；简介、头像、账号绑定与实名状态待后端契约确认。」
- 无 `<input>` / `<textarea>`，无保存 / 绑定 / 解绑 / 实名按钮，无请求 hook、无 `useState` 翻转、无登录弹窗调用。

### 3.2 我的 Skills 轮廓（`src/components/dashboard/MySkillsOutline.tsx`）

- Props：`items: WorkspaceSkillOutlineItem[]`（`id / name / updatedAt?`）、`publishHref`（默认 `/dashboard/publish`）。
- 区块标题「我的 Skills」+ 描述「管理你发布的所有团队 Skills。」；发布按钮链接到既有发布路由。
- 空数组渲染空态：「还没有发布任何 Skill」「发布你的第一个 Skill，与社区分享你的创意」+ 待契约说明；有数据时渲染列表行轮廓。
- 组件自身不接读端点、不接写链路；不发起分页 / 排序 / 分类筛选请求，不在本地编造 Skill 条目。

### 3.3 工作台挂载（`src/pages/dashboard/DashboardPage.tsx`）

- 问候区下方挂载资料轮廓，传入 `actor.data?.displayName` 与 `employeeId`。
- 收藏数卡之后挂载 `<MySkillsOutline items={[]} />`；本机混合类型「最近更新」仍留在既有最近更新卡片，不派生为 Skills 列表。
- 未新增导航项、未新增路由；并行的首页文案删除重构、侧栏样式重构、最近行 class 长行抽取、keys 聚合重构等工作树脏改动不进本轮暂存。

## 4. 边界与禁区

- 不伪造资料或 Skill 数据：简介、头像、绑定状态、实名状态无证据不展示；目标 skills 端点未接入，不构造分页 / 排序 / 搜索 / 分类筛选请求样本。
- 不接未验证写链路：无资料保存、绑定 / 解绑、实名认证、头像上传等 mutation；组件内不出现 `apiFetch` / `useMutation` / `useState` / `useQuery`。
- 入口禁令：不新增 `FollowingPage` / `VerifyPage` / `ApiKeyPage` / `KeysPage`；路由与侧栏导航不含 `/dashboard/following`、`/dashboard/verify`、`/dashboard/keys`，不含「我的关注」「实名认证」「API 密钥」标签。
- 字段边界：`SessionActor` 不扩 phone / email / realName / verified / binding / avatarUrl / bio；资料轮廓只消费 `displayName` / `employeeId`。
- 不推断跨用户可见性：工作台只展示当前登录 actor 的计数与最近更新；不做他人资料预览。
- 目标分类筛选控件（`GET /api/v1/categories`）与搜索 / 排序栏在本机无证据，登记为缺口，本轮不补造。

## 5. 回归覆盖（`tests/portal-workspace-outline.test.tsx`，11 例）

- 登录态挂载：问候昵称、收藏数「已收藏 4 项资源」、最近更新行、资料轮廓 `@E1001`、我的 Skills 标题与空态文案就位。
- 无写请求边界：页面只发 `GET /internal/portal/dashboard`；无 POST / PUT / PATCH / DELETE；不拉取 `/dashboard/skills` 或 `/categories`。
- 资料轮廓：昵称 / @工号 / 不可编辑说明渲染；无输入框；无保存 / 绑定 / 解绑 / 实名按钮；源码无请求与本地状态。
- Skills 轮廓：空数组走空态；传入条目渲染列表行；源码无 hook / 请求 / 目标端点串。
- 禁令静态断言：无关注 / 实名 / 密钥页面文件；路由与导航不含对应路径与标签；`SessionActor` 接口块无超证据字段；设置页无编辑表单与绑定动作。
- 登录门槛：actor 401 经 `AuthGuard` 先见「需要登录才能访问」拦截面板；Skills 轮廓不渲染；概览数据不被拉取。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-037.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 28 文件 / 280 用例全部通过（含本轮新增 11 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | 三产物就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：28 个测试文件 / 280 用例全部通过（036 基线 27 文件 269 用例，净增 1 文件 11 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 「我的 Skills」专属列表端点（目标 `GET /api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at`）：本机未捕获；列表分页、排序、搜索、分类筛选口径待后端契约。
- 工作台分类筛选控件（目标 `GET /api/v1/categories`）：本机无对应控件，不补造。
- 资料编辑：简介、头像、绑定关系、邮箱、手机、实名状态字段与保存 / 绑定 / 解绑动作均无后端证据；设置页保持只读会话信息。
- 侧栏缺失入口（关注 / 实名 / 密钥）：按用户长期禁令不恢复页面与导航；是否保留禁用轮廓待对应任务草案确认。
- 未执行真实发布、资料写回或绑定操作；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
