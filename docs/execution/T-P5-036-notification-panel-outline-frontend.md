# T-P5-036 通知面板与未读数轮廓前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P5-036 |
| record_id | `reczz28dTVtqJwlo` |
| 阶段 | P5 协作与密钥 |
| 状态 | 核对铃铛未读角标、下拉最近 5 条、按需拉取与 30s 轮询、列表/summary 字段轮廓、空态与设置/关闭轮廓；本机评论/收藏/审核结论事件未接线站内通知，登记缺口；通知详情/设置页/真实已读回写未验证部分不补造 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `38e9bd7ebf2f46eabab6db94273a30d5cf755c51`（035 BE commit；036 无专属 BE commit）；BE `portal-notification.controller.ts` 四个端点 + `notification.dto.ts` 字段为只读契约基线 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记目标面板标题 / 设置与关闭按钮 / 暂无通知空态；
2. 核对本机铃铛未读角标、下拉最近 5 条、按需拉取与 30s 轮询；
3. 对齐列表 / 未读字段轮廓；
4. 登记本机评论 / 收藏 / 审核结论未接线通知的缺口；
5. 通知详情 / 已读回写 / 设置页未验证部分保留，不补造。

本机裁决（只改 PORTAL）：

- 本机列表 / 未读 / 单条已读 / 全部已读链路已实现，本轮只做字段与行为对齐：列表按需拉取、未读数 summary 常驻 30s 轮询（后台暂停）、写入后统一失效。
- 通知详情弹窗、已读 mutation 沿用既有实现；本轮不新增通知设置页、不新增通知详情独立路由。
- 评论 / 收藏 / 审核结论到站内通知记录的生产者接线未见证据，作为后端缺口登记，前端不替后端触发事件。

## 2. 对照来源（只读）

- 台账 `reczz28dTVtqJwlo`：目标 `GET /api/v1/notifications?limit=20`、`GET /api/v1/notifications/unread-count`；本机 `GET /internal/portal/notifications`、`GET /internal/portal/notifications/summary`、`POST /internal/portal/notifications/:notificationId/read`、`POST /internal/portal/notifications/read-all`。
- BE 契约（PLATFORM `38e9bd7`）：
  - `portal-notification.controller.ts`：四个端点均 `@Authenticated` + `NOTIFICATION_READ` 权限；列表按创建时间倒序，summary 返回 `{ unreadCount }`，单条已读返回已读记录，全读返回 `{ updated }`。
  - `NotificationRecordDto`：`notificationId / recipientEmployeeId / eventType / aggregateId / idempotencyKey / message / payload{title,body,detail,deepLink?} / readAt / createdAt`，与 FE `PortalNotificationRecord` 对齐。
- FE 现状：
  - `src/apis/notifications.ts`：四个封装 + fixture，字段形状与 DTO 一致，本轮无改动。
  - `src/pages/dashboard/NotificationsPage.tsx`：全部 / 未读页签、分页 10、空态、错误重试、详情弹窗、点开标记已读、全部已读按钮，与 HEAD 同版。
  - `src/components/common/PortalHeader.tsx` `NotificationBell`：未读角标（>99 显示 99+）、最近 5 条未读下拉、空态「暂无新通知」、查看全部入口；匿名点击走全局登录弹窗。

## 3. 前端改动

### 3.1 通知 hooks（`src/hooks/notifications.ts`）

- 列表 `usePortalNotificationsList(enabled = true)`：仅登录后启用，且由调用方按需开启（铃铛下拉展开时）；`staleTime` 30s，不再为头部常驻轮询全量列表。
- 未读数 `usePortalUnreadCount`：仅登录后启用，`refetchInterval` 30s，`refetchIntervalInBackground: false`（页面切后台暂停轮询）。
- 单条已读 / 全部已读 mutation 成功后统一失效列表与未读数两条 query key。
- query key 维持模块内联定义，不依赖未提交的 keys 聚合重构。

### 3.2 铃铛下拉（`src/components/common/PortalHeader.tsx`）

- 列表查询改为 `usePortalNotificationsList(open)`：下拉收起时不拉取全量列表，展开后按需请求。
- 增加加载中分支「正在加载通知…」；空态文案「暂无新通知」保持不变。
- 角标仍只在 `actor.data` 存在且未读数 >0 时展示，>99 显示 `99+`。

### 3.3 未改动项

- `src/apis/notifications.ts`、`src/pages/dashboard/NotificationsPage.tsx` 与 HEAD 同版，本轮未改。
- 未新增通知设置页 / 详情独立路由 / 通知偏好存储；未新增除单条已读、全部已读之外的写端点。
- 并行的导航 class 常量长行治理、keys 聚合重构等工作树脏改动不进本轮暂存。

## 4. 边界与禁区

- 不伪造通知数据：fixture 仅 dev-only；生产路径只渲染接口返回的记录，不补默认条目、不编造未读数或时间线。
- 不接未验证写链路：除既有 `/:id/read` 与 `/read-all` 外，不新增已读回写、已读撤销、通知偏好、订阅开关等请求。
- 不把通知设置页当已实现：本轮无设置页路由、无设置入口接入；目标 `/api/v1/notifications?limit=20`、`/unread-count` 未接入，前端不构造目标端点请求样本。
- 不推断跨用户可见性：列表只展示当前调用者收到的通知；不做他人通知预览、不做跨账号聚合。
- 事件接线缺口属后端范围：评论 / 收藏 / 审核结论事件何时写入站内通知记录，待后端生产者契约确认；前端不在交互成功后自行追加通知条目。

## 5. 回归覆盖（`tests/portal-notification-outline.test.tsx`，7 例）

- 列表空态：页面空列表渲染「暂无通知」；下拉空列表渲染「暂无新通知」。
- 最近 5 条：7 条未读下拉只渲染前 5 条，第 6 / 7 条不出现。
- 按需拉取：铃铛收起时不拉取列表，summary 未读数常驻请求；展开后才请求列表。
- 无未触发写：挂载与展开下拉不产生 `/read`、`/read-all` 之外的写请求。
- 错误态：列表 500 进入 `role="alert"` 错误态，重试后回到列表。
- 匿名门槛：actor 401 时不拉取任何通知；点击铃铛先弹全局登录窗，不发通知请求。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-036.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 27 文件 / 269 用例全部通过（含本轮新增 7 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：27 个测试文件 / 269 用例全部通过（035 基线 26 文件 262 用例，净增 1 文件 7 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 通知设置页 / 通知偏好（免打扰、订阅通道、分组）：目标侧未捕获端点与字段，本轮不补造入口与路由。
- 通知详情独立页 / 跳转深链：`payload.deepLink` 字段保留轮廓，未接线跳转；详情仅沿用既有弹窗。
- 真实已读回写契约：单条已读 / 全读本机已实现；跨端已读状态同步、已读撤销、消息撤回未验证，不补。
- 事件生产者接线：评论（`interaction.comment.created` outbox）、收藏、审核结论事件到站内通知记录的触发链路本轮未在后端链路核对到，登记为后端缺口；前端只登记事件类型字段轮廓。
- 目标端点 `GET /api/v1/notifications?limit=20`、`GET /api/v1/notifications/unread-count`：未接入；分页 limit=20、未读计数独立端点口径待后端契约。
- 未执行真实通知写操作；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
