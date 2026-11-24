# T-P1-005 门户消费侧错误信封、分页形状与契约入口复核

| 项 | 值 |
|---|---|
| 任务编号 | T-P1-005 |
| record_id | `reczz28dTVgHKhv5` |
| 阶段 | P1 契约与数据 |
| 状态 | 门户（FE）侧复核完成；BE / contracts 包内收敛不在本仓执行，相关条目标未验证 |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 计划 2–4（本仓仅承担 FE 消费侧复核切片） |
| 负责人 | 前端测试伙伴 |
| 模块 | 契约消费侧（apis / types / schemas） |
| 环境 | 1399-IT-100158；Node v22.23.2；runtime / 真实联调未验证 |

## 1. 操作目标

复核门户消费侧对两套错误信封、两套分页形状的容忍与投影现状，登记权限码族与已知缺口，核对 contracts 唯一入口与 metadata 出口白名单。本任务**不强行合并**两种既有形状，不补未观察字段；PLATFORM 仓仅作只读对照，不改其源码、契约或迁移。

## 2. 对照来源（均为只读）

- PLATFORM contracts：`D:\workspace\AI-HUB-PLATFORM\packages\contracts\src\`（`problem-details.ts`、`errors.ts`、`pagination.ts`、`interaction.ts`、`login.ts`、`identity.ts`）。
- 门户源码：`src/apis/common.ts`、`src/apis/dashboard.ts`、`src/apis/auth.ts`、`src/components/auth/LoginDialog.tsx`。
- 门户类型与入口：`src/types/common.ts`、`src/types/auth.ts`、`src/schemas/common.ts`、`src/apis/index.ts`、`src/types/index.ts`、`src/schemas/index.ts`。
- 台账：v2 `plan-data.json` D-028 关联 T-P1-007；本任务对应台账行 T-P1-005。

## 3. 两套错误信封登记（不合并）

### 3.1 PLATFORM contracts 既有形状（只读对照）

| 信封 | 文件 | 字段 |
|---|---|---|
| `ProblemDetails` | `problem-details.ts` | 见下 3.1.1 |
| `ApiErrorResponse` | `errors.ts` | 见下 3.1.2 |

**3.1.1 `ProblemDetails` 字段**：`type`、`title`、`status`、`code`、`message?`、`detail?`、`traceId`、`details?`（Record）、`fieldErrors?`（Record<string, string[]>）、`issues?`（`{code,message,path?}`）。

**3.1.2 `ApiErrorResponse` 字段**：`code`、`message`、`traceId`、`details?`（Record）、`issues?`（`{code,message,path?}`）。

### 3.2 门户消费侧现状

- 运行时归一化类型：`src/types/common.ts` `ApiProblem`（`code?`、`message?`、`detail?`、`traceId?`、`issues?`）。
- 抛出类型：`ApiError(status, code, message, traceId?, issues=[])`（`src/apis/common.ts:57`）。
- 归一化函数 `toApiError`（`src/apis/common.ts:131`）实际读取：`problem.code`（回落 `PORTAL_REQUEST_FAILED`）、`problem.detail ?? problem.message`（回落 `fallbacks.requestFailed`）、`problem.traceId`、`problem.issues`。
- `normalizeApiIssues` 过滤非法条目并归一化 path；其余信封字段不在读取面内。
- **未读取字段**：`ProblemDetails` 专有 `type`、`title`、`status`（HTTP 状态取自 `Response.status`）、`fieldErrors`；两种信封共有的 `details` Record 均未进入 `ApiError`。这是既有投影边界，本轮不扩大读取面。
- `issues.path` 兼容点路径字符串与旧数组两种写法（`normalizeIssuePath`）。

### 3.3 门户侧错误码字面量清单（FE 本地）

| 落点 | 字面量 | 说明 |
|---|---|---|
| `common.ts:132` | `PORTAL_REQUEST_FAILED` | 无 code 时的本地回落码 |
| `dashboard.ts:128` | `PORTAL_APP_DRAFT_REQUIRED` | 本地校验抛出 |
| `dashboard.ts:162` | `PORTAL_APP_DRAFT_UNAVAILABLE` | fixture 模式回读不可用 |
| `dashboard.ts:176/182/195/256` | `PORTAL_ASSET_SERVICE_UNAVAILABLE` | fixture 模式资产服务不可用 |
| `dashboard.ts:271` | `DRAFT_VALIDATION_FAILED`、`PORTAL_APP_DRAFT_REQUIRED` | 回编辑页指引集合 |
| `dashboard.ts:277-283` | `PORTAL_RESOURCE_STATE_CONFLICT`、`PORTAL_VERSION_ALREADY_EXISTS`、`PORTAL_REVIEW_CLAIMED_BY_OTHER`、`PORTAL_REVIEW_QUEUE_NOT_FOUND`、`REVIEW_QUEUE_CLAIM_REQUIRED` | 刷新重试指引集合 |
| `LoginDialog.tsx:282` | `LOGIN_RATE_LIMITED` | 登录限流特判文案 |

## 4. 两套分页形状登记（不合并）

### 4.1 PLATFORM contracts 既有形状（只读对照）

| 形状 | 文件 | 字段 |
|---|---|---|
| `PageResult<T>` | `pagination.ts` | `items`、`page`、`pageSize`、`total` |
| `PaginatedResult<T>` | `interaction.ts:53` | `items`、`total`（无 `page` / `pageSize`） |

### 4.2 门户消费侧现状

- 门户列表统一使用 `PageResult<T>`：`src/types/common.ts:118`（`items`、`page`、`pageSize`、`total`）；统一拉取入口 `fetchResourceList`（`src/apis/common.ts:272`）返回 `PageResult<TItem>`。
- FE 源码内未引用 `PaginatedResult`，无第二套分页类型；`interaction.ts` 的 `items+total` 形状目前不进入门户列表模型。
- 查询参数（`ListQuery`：`q?`、`sortBy?`、`category?`、`page?`、`pageSize?`）经 `queryString` 上送；`sortBy` 由 `portalSortByParam` 映射到服务端 `score` / `latest`。
- 既有数组型接口（如 `AppHunt` 行列表、部门列表、评论扁平列表）仍返回裸数组，由各自 mapping 函数转换，未强行包装为 `PageResult`。

## 5. 权限码族与已知缺口

### 5.1 PLATFORM contracts 权限码族（只读对照，`identity.ts:4`）

`PERMISSIONS` 覆盖 `identity.*`、`catalog.read`、`application.*`、`creator.read`、`demand.*`、`interaction.*`、`notification.*`、`security.*`、`analytics.*`、`model_service.key.*` 等族。

### 5.2 门户消费侧现状

- `SessionActor`（`src/types/common.ts:133`）透传 `roleCodes`、`permissions?`、`departmentIds`、`primaryDepartmentId`、`sessionId`；门户不在本地维护权限码枚举集合，也不把 FE 码值与 `PERMISSIONS` 常量做编译期对齐。
- fixture 操作者权限 `portal.read` / `portal.publish`（`common.ts:51`）为 dev 离线态本地值，**不在** contracts `PERMISSIONS` 族内；仅 fixture 分支消费，不进入真实路径。

### 5.3 已登记缺口（本轮不修复）

- **`LOGIN_RATE_LIMITED` 未入契约码集合**：`LoginDialog.tsx:282` 已按该码特判限流文案。
- contracts `login.ts` 的 `LOGIN_ERROR_CODES`（6 个 `LOGIN_*`）与 `DINGTALK_SSO_ERROR_CODES`（7 个 `DINGTALK_SSO_*`）均不含该码；归属契约 / 后端码集合对齐，门户侧仅登记，不补码或改枚举。
- 门户未镜像登录错误码联合类型（`src/types/auth.ts` 无错误码 union），`ApiError.code` 为宽松 `string`；后续契约收敛时再决定是否引入类型化码集。
- `details` / `fieldErrors` / `type` / `title` 未投影；如后续接口依赖这些字段，需先入契约草案再前后端投影，不在消费侧临时展开。

## 6. contracts 唯一入口现状

- `package.json` 依赖与 devDependencies 中**无** contracts 包（无 `@aihub/contracts` 之类依赖）；`src/**` 无 `packages/contracts` 或 contracts 包的 import。
- 门户本地类型 / 契约入口为三个 barrel：`src/apis/index.ts`、`src/types/index.ts`、`src/schemas/index.ts`；业务模块经 `@/types`、`@/apis`、`@/schemas` 聚合引用。
- `src/apis/generated/portal.ts` 为 `generate:api` 生成的纯类型快照（仅收录 comments 一个 path），注释声明无运行时消费方；构建时被擦除，不构成第四套运行时入口。
- 结论：本仓不存在平行契约入口；PLATFORM contracts 属后端仓只读对照，前端后续若引入共享包，须在契约收敛任务中统一入口，本轮不新增依赖。

## 7. metadata 出口白名单核对

- `mapPortalResource`（`common.ts:205`）/ `mapPortalResourceDetail`（`common.ts:230`）只从 metadata 读取白名单键。
- 白名单键：`iconUrl`、`ownerAvatarUrl`、`departmentName`、`tags`、`customTagNames`、`overview`、`readme`、`summaryHtml`、`version`。
- 其余白名单键：`compatibility`、`screenshots`、`securityStatus`、`publishedAt`、`files`；其余 metadata 不整包 jsonb 透传到页面模型。
- 新字段如需进入门户模型，须先经契约草案确认，再加入 mapping 白名单；本轮未观察到的字段不入契约、不入投影。

## 8. 执行步骤对照

1. 登记 ProblemDetails 与 ApiErrorResponse 两套信封 —— §3（含 FE 读取/未读取字段）。
2. 登记 PageResult 与 PaginatedResult 两套分页形状 —— §4。
3. 登记权限码族与已知缺口（含 `LOGIN_RATE_LIMITED`） —— §5。
4. 目标新字段先入契约草案再投影 —— 本轮无新增字段；§7 白名单纪律沿用。
5. 核对 metadata 出口白名单 —— §7。

## 9. 验收标准对照

- [x] 两套错误信封、两套分页形状在本记录中分列登记，未强行合并（§3、§4）。
- [x] 门户消费侧投影边界（读取字段、未读取字段、本地回落码）有源码行号证据（§3.2、§3.3）。
- [x] contracts 唯一入口现状已核对，无平行运行时入口（§6）。
- [x] 已知缺口（`LOGIN_RATE_LIMITED`、未镜像码集、未投影信封字段）显式保留，未标完成（§5.3）。
- [x] 未观察字段未补入契约或页面模型（§7）。
- [ ] BE / contracts 包内错误码与分页形状收敛：不在本仓范围，状态 **unverified**。

## 10. 校验命令与结果

- 专属校验脚本：`docs/execution/tools/check-T-P1-005.mjs`（纯 Node，只读扫描 FE 源码与 PLATFORM 对照文件）。
- 命令：`node docs/execution/tools/check-T-P1-005.mjs`
- 结果：退出码 `0`；`[PASS] T-P1-005: 两套信封 / 两套分页形状分列登记；FE 投影边界与白名单有源码证据；无 contracts 平行入口；LOGIN_RATE_LIMITED 缺口已登记`。
- 范围门禁：本任务无源码 / 测试 / 配置变更；同工作树 P1 复跑证据：`npm run typecheck` 退出码 `0`；`npm test` 56/56 通过（退出码 `0`）；`npm run build` 退出码 `0`（产物仅入 `dist/`）。lint 对比基线：eslint 仍 0 error / 5 条既有 warning，`lint:styles` 仍仅既有 HomePage 失败，无新增（详见 T-P1-007 记录 §8）。

## 11. 风险与边界

- 两套分页并存导致字段错位：当前 FE 仅消费 `PageResult`，`PaginatedResult` 形状若后续进入，须在 apis 层适配，不得让页面模型直连裸 wire。
- 遗留 `ApiErrorResponse` 被新接口继续滥用：属后端契约治理，门户侧只保证消费侧容忍既有两种形状。
- 本任务未连后端、未跑真实 E2E、未连生产服务 / 数据库；不主张运行时或真实联调已验证。

## 12. 回退方式

改动限于本执行记录与专属校验脚本；回退即撤销 `docs/execution/` 下 T-P1-005 两个文件，既有工作树、源码与 PLATFORM 仓不受影响。

## 13. 未完成 / 保留项

- `LOGIN_RATE_LIMITED` 是否纳入契约码集合：待 contracts / 后端任务对齐，门户侧不改码值。
- `details` / `fieldErrors` / `type` / `title` 投影：待接口证据出现后再评估。
- FE 错误码类型化 union：待契约收敛后决定。
