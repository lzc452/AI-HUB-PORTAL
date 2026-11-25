# T-P2-009 游客动作登录守卫与弹窗补发对齐

| 项 | 值 |
|---|---|
| 任务编号 | T-P2-009 |
| record_id | `reczz28dTVjCPzDN` |
| 阶段 | P2 认证权限 |
| 状态 | 门户侧守卫 / 补发 / 事件分支核对与最小修复完成；后端运行时鉴权、真实联调未验证 |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 计划 1–2（本仓承担 FE 守卫切片） |
| 负责人 | 前端测试伙伴 |
| 模块 | 登录守卫 / 登录弹窗 / 401 事件分支 |
| 环境 | 1399-IT-100158；Node v22.23.2；runtime / 真实联调未验证 |

## 1. 操作目标

游客触发收藏 / 评论 / 发布 / 投票等动作时先弹登录，登录成功后补发原动作；未登录访问受保护路由给出拦截文案；复用本机 `AuthGuard` 与 `useRequireLogin`；401 三分支不混淆；不出现二次重试弹窗。

## 2. 对照来源（只读）

- 台账：`reverse-task-wave-plan.md` T-P2-009 明细（行 326–341）；关联 T-P2-010 `reczz28dTVjCNkYh`（会话 me 轮廓）。
- 门户源码：`src/router/guards.tsx`、`src/router/index.tsx`、`src/components/auth/LoginDialog.tsx`、`src/hooks/auth.ts`、`src/apis/session.ts`、`src/apis/common.ts`、`src/main.tsx`、`src/store/auth.ts`、触发点 `src/components/common/ResourceDetailView.tsx`、`src/pages/apps/AppsHuntPage.tsx`、`src/components/common/PortalHeader.tsx`。
- 事件：`UNAUTHORIZED_EVENT = "portal:unauthorized"`；`SESSION_INVALID_EVENT = "portal:session-invalid"`（`src/apis/session.ts`）。

> 历史误标说明：`docs/execution/T-P2-009-content-render-audit.md` 与 `docs/execution/tools/check-T-P2-009.mjs` 属 T-P3-026 内容渲染预备切片（提交信息已 amend 更正为「不计任务完成」），文件路径暂留、后续 026 复用；本记录才是 T-P2-009 守卫切片。

## 3. 401 三分支口径（核对结论）

| 场景 | 端点 / 入口 | 事件 | 行为 | 核对结果 |
|---|---|---|---|---|
| 匿名合法 | `GET /internal/identity/actor` | 不派发 | 匿名浏览是合法状态，降级未登录视图，不弹窗 | 已就位（`announceUnauthorized: false`） |
| 失效会话（公开读） | 可选认证的门户读端点 | `portal:session-invalid` | 只失效 actor 查询并重探测；匿名重试一次；不弹窗 | 已就位（`allowAnonymousRetry` + `handleSessionInvalid`） |
| 主动游客动作 / 写端点 | 收藏、评论、投票、发布等 | `portal:unauthorized` | 失效 actor 查询并打开登录弹窗，登录后补发 | 已就位；本轮补「弹窗已开不二次覆盖」 |

## 4. 现状核对与最小修复

### 4.1 已就位（只读核对，未改码）

- `AuthGuard`（`src/router/guards.tsx`）：`actor.isPending` 展示加载；`actor.isError` 展示 `LoginRequiredPanel`（`copy.login.requiredTitle / requiredDescription / requiredButton`），effect 自动以当前 URL 为 `returnTo` 打开弹窗。
- 路由（`src/router/index.tsx`）：`/login` 旧链接 `Navigate replace to="/"`；`dashboardRoutes` 包裹在 `<AuthGuard />` 下；公开门户页不挂守卫。
- `useRequireLogin`（`src/hooks/auth.ts`）：`actor.data` 存在时直接执行 `onSuccess` 返回 `true`；否则 `openLoginDialog({ onSuccess })` 返回 `false`，动作暂缓。
- 弹窗补发（`LoginDialog.tsx`）：密码登录 `onSuccess → finishLogin`；钉钉回调完成后同样执行 `onSuccess`，再关闭弹窗并按 `returnTo` 跳转。
- 触发点均已接线：收藏（详情页）、评论提交、回复、投票（AppsHunt）、打开 / 安装应用（详情侧栏）、发布入口与通知铃铛（页头）。
- 登录流程端点（密码 / 钉钉 challenge / start / complete）均 `announceUnauthorized: false`，401 走表单错误提示，不覆盖弹窗 `returnTo/onSuccess`。

### 4.2 本轮修复（唯一源码改动）

- `src/apis/session.ts` `handleUnauthorized`：弹窗已由主动动作或守卫打开时，保留原 `onSuccess` 与 `returnTo`，不再 `openLoginDialog` 覆盖；仅在无既有请求时才打开弹窗。消除第二个 401 事件把补发回调冲掉、构成二次弹窗覆盖的风险。

### 4.3 观察到但未改（证据不足 / 不扩大范围）

- `useRequireLogin` 在 actor 查询 `pending` 期间点击动作会先按未登录打开弹窗；页面动作通常在查询落定后才渲染，影响面未复现，本轮不改，留待 T-P2-010 会话轮廓对齐时复核竞态。
- 弹窗内微信 / 手机 / 团队登录通道：目标轮廓未实测，归 T-P2-011 / T-P2-014，本轮不实现、不硬编码入口。

## 5. 验收标准对照

- [x] 游客态动作先弹登录：`useRequireLogin` 暂缓动作并挂起 `onSuccess`。
- [x] 登录成功补发原动作：`finishLogin` / 钉钉回调先执行 `onSuccess` 再关闭跳转。
- [x] 匿名浏览不弹窗：actor 401 不派发事件、不打开弹窗。
- [x] 失效会话 401 走对应事件分支：公开读 `session-invalid` 只清缓存；写端点 `unauthorized` 弹窗。
- [x] 不出现二次重试弹窗：弹窗已开时 `handleUnauthorized` 保留原请求，不重复覆盖。
- [x] 受保护路由拦截文案：面板标题 / 说明 / 按钮文案就位。
- [ ] 后端运行时鉴权、委托、审计落库与真实会话轮换：unverified。

## 6. 测试覆盖（独立文件 `tests/auth-guard-flow.test.tsx`，8 例）

1. 匿名浏览：actor 401 是合法状态，不派发事件、不弹窗。
2. 主动写动作 401 走 `portal:unauthorized`，不派发 `session-invalid`。
3. `handleSessionInvalid` 只失效 actor 查询，不打开弹窗。
4. `handleUnauthorized` 首次打开弹窗；弹窗已开时保留原 `onSuccess/returnTo`，不二次覆盖。
5. 钉钉回调登录成功后补发 `onSuccess`、关闭弹窗、跳回 `returnTo`。
6. 未登录访问受保护路由展示拦截文案并自动打开弹窗。
7. `useRequireLogin` 未登录暂缓动作并挂起补发回调，已登录直接执行。
8. actor 匿名 401 后降级未登录视图，不触发弹窗。

## 7. 校验命令与结果（本切片）

| 命令 | 退出码 | 结果摘要 |
|---|---|---|
| `node docs/execution/tools/check-T-P2-009-guard.mjs` | `0` | `[PASS]`：事件分支 / 守卫文案 / 补发回调 / 触发点 / 未实测通道隔离 / keys 零依赖 / 测试场景齐全 |
| `npm run typecheck` | `0` | `tsc --noEmit` 无错误 |
| `npm test`（`vitest run`） | `0` | 6 个测试文件，79 用例全部通过；新增 `tests/auth-guard-flow.test.tsx` 8 例 |
| `npm run test:sites` | `0` | 4/4 通过 |
| `npm run lint` | `1`（基线既有） | eslint `0 error / 5 warning`，warning 均为 `src/components/ui/*` 既有 react-refresh；`lint:styles` 唯一失败为 `src/pages/home/HomePage.tsx` 内联 style；未新增问题 |
| `npm run build` | `0` | 产物 `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 提示为基线既有 |

- 未跑真实 E2E / 后端联调 / DB 背靠背；`test:e2e` / `test:e2e:real` 按门禁禁跑。

## 8. 风险与边界

- actor 401 被误当失效会话弹窗：三分支代码与测试逐项隔离，actor 探测固定 `announceUnauthorized: false`。
- 公开读无效会话分支混淆：`session-invalid` 处理器只失效 actor，不打开弹窗；匿名重试仅一次。
- 二次覆盖弹窗：本轮在 `handleUnauthorized` 加既有请求保留判断；弹窗状态机本身为单例，不产生第二个可见弹窗。

## 9. 未完成 / 保留项

- 微信 / 手机 / 团队登录通道：未实测，标待确认，归 T-P2-011 / T-P2-014。
- `useRequireLogin` pending 竞态：观察未复现，留 T-P2-010 复核。
- 后端会话 me 轮廓、角色 / 权限投影：归 T-P2-010，本轮不补未观察字段。
- 后端运行时鉴权、委托与审计落库生效性：unverified，待真实联调。
