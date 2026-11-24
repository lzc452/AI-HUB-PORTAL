# T-P1-007 双 wire 风格证据登记与 Portal 适配层边界验证

| 项 | 值 |
|---|---|
| 任务编号 | T-P1-007 |
| record_id | `reczz28dTVjCOvvu` |
| 阶段 | P1 契约与数据 |
| 状态 | 门户（FE）侧适配层边界验证完成；BE 委托行为运行时未验证 |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 计划 1–2（本仓承担 FE 切片 + 只读 BE 对照） |
| 负责人 | 前端测试伙伴 |
| 模块 | 适配层 / 401 会话分支 |
| 环境 | 1399-IT-100158；Node v22.23.2；未连后端、未跑 E2E / 真实联调 |

## 1. 操作目标

登记目标站点两套 wire 风格与错误形状的观察事实；确认本机仍走 `/internal/portal/*` 适配层，前端不直连目标 wire、不绕过既有审核 / 目录 / 审计 / Outbox 不变量。目标历史包装风格仅作证据登记，**不作为本机强制实现约束**（台账 D-028）。

## 2. 对照来源（只读）

- 目标 wire 证据体：`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/`。
- 门户源码：`src/apis/common.ts`、`src/apis/session.ts`、`src/apis/auth.ts`、`src/apis/dashboard.ts`、`src/apis/notifications.ts`、`tests/portal-adapter-boundary.test.tsx`。
- BE 只读对照：`packages/server/src/portal/portal.controller.ts`、`portal.service.ts`（PLATFORM 仓不改）。
- 台账：D-028（`T-P1-007,T-P0-002`）；验收行挂 `T-P1-007,T-P0-002,T-P8-054` / `T-P8-055`。

## 3. 目标双 wire 证据登记（观察事实，不照搬）

### 3.1 包装风格：`/api/skills`

- 证据体：`n12_skills_list__api_skills_page_pageSize.json`。
- 形状：`{ code: 0, message: "success", data: { skills: [...], total: 236303 } }`。
- 列表条目字段（样本，上组）：`category`、`claim_state`、`claimable`、`claimed_user_handle`、`created_at`、`description`、`description_zh`。
- 列表条目字段（样本，中组）：`downloads`、`homepage`、`iconUrl`、`installs`、`isServiceized`、`labels`、`last_synced_at`、`name`、`namespace`。
- 列表条目字段（样本，下组）：`ownerName`、`score`、`slug`、`source`、`stars`、`subCategories`、`tags`、`updated_at`、`upstream_owner_login`、`upstream_url`、`verified`、`version`。

### 3.2 直返风格：`/api/v1/*`

- 证据体：`n12_skills_list__api_v1_categories.json`（分类目录，详见 T-P1-008）；`n12_skills_list__api_v1_auth_me.json`。
- 401 形状：`{ "error": "unauthorized" }`。
- 本机不消费这两种目标 wire；字段对齐以本机 `/internal/portal/*` 契约投影为准。

### 3.3 本机适配层现状

- 全部真实调用收口在同域 `/internal/identity/*` 与 `/internal/portal/*`（`credentials: "same-origin"`）。
- `identity`：`actor`、`logout`、`login/options`、`login/challenge`、`login/password`、`login/dingtalk/start`、`login/dingtalk/complete`。
- `portal`（读）：`home`、`apps`、`apps/:owner/:slug`、`apps-hunt`、`apps-hunt/votes`、`departments`、`departments/:id`、`skills`、`skill-packages`、`skill-packages/:slug`、`plugins`、`mcps`、`docs/:slug`。
- `portal`（互动 / 工作台）：`:type/:id/favorite`、`:type/:id/comments`、`dashboard`、`dashboard/stars`、`dashboard/comments`、`dashboard/publish` 系列、`notifications` 系列。
- 静态扫描：FE 生产源码无 `/api/v1`、无 `/api/skills`、无 `/internal/applications`、无 admin / audit / outbox / review-queue 直连路径（脚本逐项核验）。

## 4. 401 三分支边界（既有 + 本轮补测）

| 分支 | 端点性质 | 行为 | 事件 | 证据 |
|---|---|---|---|---|
| 匿名合法 | `actor` / 登录选项 / challenge / password / dingtalk | 401 即匿名态，不重试 | 不派发 `portal:unauthorized`、不派发 `portal:session-invalid` | 本轮新测 `tests/portal-adapter-boundary.test.tsx` |
| 会话失效（公开读） | 可选认证的列表 / 详情 / 文档 | 派发 `portal:session-invalid` 清本地缓存，匿名重试一次；仍失败仅页面错误提示 | 不派发 `portal:unauthorized`，不二次重试 | 既有 `tests/portal.test.tsx` 723 / 746 / 783 / 812 行 |
| 未登录写动作 | 收藏 / 评论 / 投票 / 发布 / dashboard 读 | 派发 `portal:unauthorized`，打开全局登录弹窗 | `portal:unauthorized` | 既有 `tests/portal.test.tsx` 763 行 |

- 事件定义：`src/apis/session.ts`（`portal:unauthorized`、`portal:session-invalid`）。
- 选项：`announceUnauthorized`（默认弹窗引导；actor 探测置 `false`）、`allowAnonymousRetry`（公开读单次匿名重试）。

## 5. 不变量不绕过分层核对

### 5.1 前端侧证据

- 提交审核只走适配层 `POST /internal/portal/dashboard/publish/:type/:id/submit`（`submitPublishDraft`）。
- `approve` / `request-changes` / `publish` / `withdraw` 四个审核动作函数虽在 `apis/dashboard.ts` 预留，但**无页面 / hooks 消费**（`API-INTEGRATION-REPORT.md` 标注「契约已实现（无 UI 消费）」）；审核 moderation 仍由外部控制台走标准生命周期 API，门户前端不直连。
- 前端无目录读取、审计导出、Outbox 写入、应用实例直连的调用路径。

### 5.2 BE 侧只读对照（本仓不可运行时验证）

- `portal.controller.ts:50`：`@Controller("/internal/portal")`。
- `portal.service.ts:62-64` 注释：Portal 保留自己的 URL 与读取模型，app 所有写入委托标准 `ApplicationService`，避免绕过审核、目录、审计与 Outbox 不变量。
- `portal.service.ts:26-32`：`ApplicationLifecycleService` 仅 `Pick` 草稿 / 审核队列 / 认领等生命周期能力；`requireApplications()` 在能力缺失时拒绝。
- 上述 BE 委托链路的运行时行为（委托是否生效、Outbox / 审计是否落库）在门户仓**不可验证**，标记 unverified，结论以后端仓测试与联调为准。

## 6. 执行步骤对照

1. 登记两种 wire 风格与错误形状 —— §3。
2. 确认本机 Portal 适配层委托 ApplicationService —— §5.2（BE 只读对照；运行时 unverified）。
3. 新接口在适配层做字段投影 —— 本轮无新接口；投影纪律沿用 T-P1-005 §7 白名单。
4. 不把目标历史 wire 风格当强制实现约束 —— §1、§3 标题口径。

## 7. 验收标准对照

- [x] 前后端字段以契约投影为准；目标站点后端事实不编造（§3 仅登记观察体）。
- [x] 401 信号区分合法匿名与失效会话（§4；本轮补齐 actor 无事件断言）。
- [x] 适配层不绕过既有不变量：FE 侧路径扫描 + 预留 moderation 无 UI 消费（§5.1）。
- [x] 目标 wire 包装未被写成本机实现要求（§3.3）。
- [ ] BE 委托 ApplicationService 的运行时生效性：本仓 unverified（§5.2）。

## 8. 校验命令与结果

- 专属校验脚本：`docs/execution/tools/check-T-P1-007.mjs`（纯 Node，只读扫描 FE 路径字面量与 PLATFORM 对照锚点）。
- 命令：`node docs/execution/tools/check-T-P1-007.mjs` → 退出码 `0`，`[PASS]`。
- 针对性测试：`npm test -- tests/portal-adapter-boundary.test.tsx` → 1 passed (1)，退出码 `0`。
- 全量门禁（提交前实跑，工作树含既有用户改动）：
  - `npm run typecheck` → 退出码 `0`（`tsc --noEmit` 无报错）。
  - `npm test` → 退出码 `0`；3 个测试文件、56/56 通过（基线 55 + 本轮新增 1）。
  - `npx eslint src tests` → 退出码 `0`；0 error、5 warning，warning 仍为基线既有 5 条（`badge.tsx:48:17`、`button.tsx:64:18`、`navigation-menu.ts:175:3`、`tabs.tsx:89:52`、`toggle.tsx:47:18`），无新增。
  - `node scripts/check-style-architecture.mjs`（`lint:styles`）→ 退出码 `1`；唯一失败仍为基线既有 `src/pages/home/HomePage.tsx` 内联 style，未新增失败项。
  - `npm run build` → 退出码 `0`；产物仅入 gitignore 的 `dist/`；>500 kB chunk 提示为基线既有状态，非本轮引入。

## 9. 风险与边界

- 把目标 `/api/skills` 包装或 `/api/v1` 直返风格误写成本机必须照搬的实现要求：本记录已按观察事实隔离。
- 前端预留审核动作函数被误接入页面：须在 P2 / 控制台对齐任务中再评估，本轮不开放 UI 入口。
- 本任务未连后端、未跑 `test:e2e` / `test:e2e:real`、未连生产服务 / 数据库；不主张运行时或真实联调已验证。

## 10. 回退方式

改动限于本执行记录、专属校验脚本与新增一个边界测试文件；回退即撤销这三项，既有工作树、源码与 PLATFORM 仓不受影响。

## 11. 未完成 / 保留项

- BE 适配层委托与 Outbox / 审计落库的运行时证据：待后端仓测试与联调，门户侧不代下结论。
- 目标 `auth/me` 已登录响应体字段：证据未留存，不补投影（衔接 T-P2-010）。
