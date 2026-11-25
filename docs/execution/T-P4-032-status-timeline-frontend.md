# T-P4-032 提交后审核状态流转展示前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P4-032 |
| record_id | `reczz28dTVtqIfoM` |
| 阶段 | P4 发布审核 |
| 状态 | 提交后回执按本机状态机派生只读状态时间线；未捕获上传/创建端点不编造路径与响应；审核时长、通过/驳回标准、审核端控制台保持未验证 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | BE 基线 PLATFORM HEAD `545386ce955028c07d1064b4187ad735a8124727`（T-P4-031 发布表单约束后端基线证据对齐）；状态机对照 `portal.service.ts` transition 与 `database/schema.ts` `PortalResourceStatus`；本任务无 032 专属后端 commit |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标：提交后展示「安全审核中 → 已发布」状态时间线；以卡片与公开页标题为权威核实信号；上传/创建端点未捕获，不编造方法路径与响应。基线裁决：

- 时间线只由提交回读的当前状态派生，枚举严格沿本机状态机：`draft → in_review → approved → published`；`withdrawn` 可回 `in_review`，`archived` 为终态，二者作为旁支状态展示，不进主流程节点。
- 不展示审核历史事件、时间戳或时长；不推断审核通过结论；不进入审核端视角；不执行真实提交或任何状态写回。

## 2. 对照来源（只读）

- 台账记录：record `reczz28dTVtqIfoM`；执行步骤 1–5（登记目标时间线、核对本机枚举与文案/色调映射、对齐提交后展示、登记未捕获端点缺失、审核时长/标准/控制台保持未验证）。
- BE 状态机（`portal.service.ts`）：
  - submit：`draft | withdrawn` → `in_review`
  - approve：`in_review` → `approved`
  - request-changes：`in_review` → `draft`
  - publish：`approved` → `published`
  - withdraw：`published | in_review | approved` → `withdrawn`
  - `archived` 为枚举终态，无前端流转动作。
- BE 枚举（`database/schema.ts` `PortalResourceStatus`）：`draft / in_review / approved / published / withdrawn / archived`，与 FE `PublishStatus` 一一对应。
- 本机读模型：submit 返回 `PortalResourceItem` → `ResourceSummary.status`；versions 端点是版本历史，不含审核状态事件；本机无审核历史/时间线读端点。

## 3. 前端改动

### 3.1 状态流转解析（`src/utils/publish-status-flow.ts`，新增）

- `PUBLISH_FLOW_STEPS`：`draft / in_review / approved / published` 主流程顺序。
- `describePublishFlow(status)`：按当前状态派生节点 `reached / current / pending`；`withdrawn`、`archived` 落入 `sideStatus`；空值或非法枚举回落 `unknown`，主流程节点全部置 `pending`，不标记已到达。
- 模块不读取时间戳、不发请求；不含 `createdAt/reviewedAt/approvedAt/publishedAt` 等历史字段。

### 3.2 时间线组件（`src/components/dashboard/PublishStatusTimeline.tsx`，新增）

- 渲染主流程四节点：当前节点加粗 + 「当前状态」，前置「已到达」，后置「待推进」；旁支状态以既有 `statusTone` 徽标展示。
- `unknown` 回落中性提示文案；组件内无 `fetch`/mutation、无审核操作按钮、无时间戳渲染。
- 文案复用 `publishStatusLabels` / `statusTone` 既有静态映射，不新增状态枚举。

### 3.3 发布页回执接入（`src/pages/dashboard/PublishPage.tsx`）

- 提交成功回读 `result.resource.status` 存入 `submittedStatus`；回执步骤传入 `PublishStatusTimeline`；切换类型、续编重置、「继续发布资源」时一并清空。
- 页面不引入 `approvePublish` / `withdrawPublish` / `requestChangesPublish` / `publishLegacy` 等审核端写动作。

### 3.4 文案（`src/apis/static-data.ts`）

- 新增 `flowTitle`（审核状态流转）、`flowCurrent`（当前状态）、`flowReached`（已到达）、`flowPending`（待推进）、`flowUnknown`（状态暂未识别，可在个人中心查看）。

### 3.5 未改动项

- 既有草稿/版本/提交链路、认证门槛、脏数据保护未改动。
- 未新增审核历史端点调用；未补审核队列时长、通过/驳回标准、审核端控制台或撤回/批准操作。

## 4. 边界与禁区

- 目标 `POST /api/v1/.../upload` 与 `.../skill-create-or-submit` 未捕获：前端不拼方法路径、不构造响应样本，不把上传链路推断为既定端点。
- 本机无审核历史事件表/端点：时间线不展示各节点时间、停留时长或操作人；不伪造「审核通过」进度。
- 自审/越权校验分散在 BE service，前端不实现审核判定，也不渲染审核端动作。
- W01 持久写未回滚；更新/下架/作者侧撤回路径未验证，本轮不触发。

## 5. 回归覆盖（`tests/portal-publish-status-flow.test.tsx`，11 例）

- 解析：主流程顺序固定；draft/in_review/approved/published 四态的 current/reached/pending 分派；withdrawn/archived 旁支不推断进度；非法值（`rejected`/`deployed`/空串）与 `null`/`undefined` 回落未知空态。
- 视图：审核中四节点与当前标记、已到达/待推进计数；已发布三前置已到达；已下架徽标 + 四节点待推进；空状态回落提示且不渲染节点标签；组件无按钮、无时间戳文本。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-032.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 23 文件 / 239 用例全部通过（含本轮新增 11 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：23 个测试文件 / 239 用例全部通过（031 基线 22 文件 228 用例，净增 1 文件 11 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增/改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 审核状态历史事件、各节点时间戳、停留时长、操作人/审核人：本机无表/端点证据，待后端契约。
- 上传与技能创建/提交端点方法、路径、响应体：目标记录未捕获，待后端或受控环境证据补齐后再接。
- 审核标准、队列时长、自审/越权规则：以 BE service 与后续契约为准，前端不补全。
- 真实 PG 装配、浏览器 E2E、SSR/SEO、真实 .env/.secrets/凭据未跑；本轮不执行真实提交或状态写回。
