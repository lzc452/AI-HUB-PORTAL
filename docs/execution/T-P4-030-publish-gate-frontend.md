# T-P4-030 发布页游客路由拦截对齐前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P4-030 |
| record_id | `reczz28dTVrBF3XY` |
| 阶段 | P4 发布审核 |
| 状态 | 游客直开 `/dashboard/publish` 同页渲染拦截块与登录/注册按钮；沿用既有 AuthGuard，未登录不挂载发布表单、不发写请求；登录/注册入口均走全局 LoginDialog 并保留 returnTo |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | BE 基线 PLATFORM HEAD `fec71cf0a2646b96ab3b2c641c2ae35bb60a8766`；`packages/server/src/portal/portal.controller.ts` 发布端点整组在类级 `@Authenticated()` 之下（POST/PUT `dashboard/publish`、GET 草稿回读、versions、submit、approve/request-changes/publish/withdraw）；本任务无 030 专属后端 commit |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为发布页游客路由拦截。基线裁决：

- 游客直开 `/dashboard/publish` URL 不跳转，同页渲染拦截块：标题「需要登录才能访问」、描述「该页面需要登录后才能查看，请先登录您的账号」，并提供登录与注册入口按钮。
- 受既有 AuthGuard 保护：未登录不挂载发布表单，不触发草稿/版本/提交等写请求；登录后放行既有表单轮廓，本轮不执行真实发布。
- 登录统一走全局 LoginDialog；台账备注「目标 /login 独立路由为推断，实际登录为弹窗」，不新增独立登录页或注册页，不绕认证。

## 2. 对照来源（只读）

- 基线观察：M14（游客 observed）；craft `guest-publish-gate`；FE 审计 §2/§5.9；BE 审计 §4.2 Authenticated 发布端点。
- 本机现状：`src/router/index.tsx` 以 `AuthGuard` 包裹 `dashboardRoutes`；`AuthGuard` 在 actor.pending 出 LoadingState、actor.error 出 `LoginRequiredPanel` 并自动以 `returnTo = pathname+search+hash` 打开全局弹窗，成功才渲染 Outlet。
- 发布页 `PublishPage` 挂载只读拉取部门列表与（app 且带 resourceId 时）草稿回读；写变更仅由提交动作经 `usePublishMutation` 触发，不在挂载期发起。
- 本机无注册端点、无注册表单、无注册路由；src 内 `register` 均为 react-hook-form `form.register` 或语言注册，与账号注册无关。

## 3. 前端改动

### 3.1 拦截文案与双按钮（`src/apis/static-data.ts`、`src/router/guards.tsx`）

- `copy.login.requiredTitle` 对齐「需要登录才能访问」；`requiredDescription` 对齐「该页面需要登录后才能查看，请先登录您的账号」；保留 `requiredButton`「立即登录」；新增 `requiredRegisterButton`「注册账号」。
- `LoginRequiredPanel` 在登录主按钮外补一个次级「注册账号」按钮；两个按钮都以同一 `returnTo` 打开全局 LoginDialog。注册通道属待后端契约的轮廓入口，不新增独立注册页/接口。

### 3.2 守卫链路（未改动层级）

- 守卫层级沿用既有 AuthGuard，不在页面内重复造守卫；`/dashboard/publish` 仍为 lazy `PublishPage`，未登录时 Outlet 不挂载。
- `/login` 旧链接回首页的既有口径保留；未新增任何登录/注册独立路由。

### 3.3 回归测试（`tests/portal-publish-gate.test.tsx`，新增 5 例）

- 游客拦截：标题/描述/双按钮渲染；`#publish-name`、`#publish-slug`、`#publish-version` 表单输入框均不存在；受保护分支未挂载；发布相关写请求计数为 0。
- 登录按钮：打开全局弹窗，`request.returnTo` 为原路径；注册按钮：同一全局弹窗、returnTo 保留，不跳独立注册页。
- returnTo 保留查询参数（`type=app&resourceId=app-1`）。
- 已登录：放行受保护分支，挂载既有轮廓，不触发写请求，不弹登录窗。

### 3.4 既有测试断言适配

- `tests/auth-guard-flow.test.tsx`、`tests/portal.test.tsx` 守卫段：旧文案「登录后继续 / 立即登录」断言改为新标题，并补注册按钮断言。

### 3.5 未改动项

- 未新增注册端点/表单/路由；未在游客态接入发布表单；未接真实发布写链路；未改动收藏/投票等其他登录态动作。

## 4. 边界与禁区

- 不新增独立登录页或注册页；不绕过既有 AuthGuard；不在游客态挂载发布表单。
- 注册通道（账号注册端点、实名入口）在本机无后端契约，本轮仅登记轮廓入口，不落地注册表单或提交请求。
- 不执行真实发布；不补发布流程的 PG 装配、版本流转真实联调。

## 5. 回归覆盖场景

- 游客拦截块标题/描述/双按钮；无发布表单字段；无 publish/versions/submit 写请求。
- 登录/注册按钮各自带 returnTo 打开全局弹窗；returnTo 保留查询参数。
- 已登录放行守卫到达 Outlet；匿名不额外弹窗（守卫 error 自动弹窗为既有行为）。
- 404/匿名：守卫 error 分支与既有 auth-guard-flow、portal 套件回归一致。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-030.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 21 文件 / 204 用例全部通过（含本轮新增 5 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：21 个测试文件 / 204 用例全部通过（029 基线 20 文件 199 用例，净增 1 文件 5 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增/改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 注册通道：账号注册端点、实名入口在本机无后端契约；注册按钮当前复用全局 LoginDialog 轮廓，注册流程落地待后端提供注册/实名接口后再装配。
- 发布表单：登录后到达的既有表单轮廓未做真实 PG 装配联调；草稿回读、版本流转、提交/审批链路本轮不执行真实发布。
- E2E、SSR/SEO、真实 .env/.secrets/凭据未纳入读取与执行。
- 后端证据需求：BE 发布端点已在基线 `fec71cf0` 以类级 `@Authenticated()` 保护；030 前端交付无专属 BE commit；若后续开放注册通道，需后端先提供注册/实名端点契约。
