# T-P3-023 TRACE 五维评测轮廓与空态前端护栏（无后端来源，不伪造评测）

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-023 |
| record_id | `reczz28dTVoVd2I6` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 本机无评测表/契约/端点；前端不新增评测调用、分数、雷达或综合评级，以受控空态与源码护栏回归为主 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据提交 | PLATFORM `685ddce79b240a8c30694d57736f86b9a959a877` |
| 环境 | 1399-IT-100158；Node v22.23.2；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为 TRACE 五维评测：T 可信任度 / R 可靠性 / A 适用性 / C 规范性 / E 有效性，含小数分数、`reason/userReason`、`summary/userSummary` 与综合评级样本。后端审计（685ddce）裁决本机无评测读模型、表、DTO、端点与五维字段，未注册的 `/internal/portal/:resourceType/:resourceId/evaluation` 由 Nest 直接回 404 ProblemDetails。前端本轮按「有证据才实现」纪律：不补虚假 API、不编造分数/评语/雷达/综合评级，不把安全扫描冒充评测；以静态源码护栏、投影剥离断言与详情视图回归守住空态边界。

## 2. 对照来源（只读）

- 后端证据：PLATFORM 提交 `685ddce79b240a8c30694d57736f86b9a959a877`；基线文档 `docs/execution/T-P3-023-evaluation-evidence-baseline.md`（无评测表/迁移/契约/端点；securityStatus 仅扫描聚合；404 边界；禁区）。
- 台账任务：NDJSON 第 23 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）；目标参考 `GET /api/v1/skills/<slug>/evaluation?namespace=` 为旧仓口径，本机无对应端点。
- 本机现状：`src/apis`、`src/types`、`src/hooks`、`src/components` 全文检索 `evaluation / radar / 五维 / 评测 / trustScore / reliabilityScore / applicabilityScore / complianceScore / effectivenessScore / userReason / userSummary` 0 命中。

## 3. 本机现状核对（只读审计）

### 3.1 页签与读链路

- 详情页签 `resourceTabs`：概述、版本与文件、安装与使用、评论、安全报告；无评测页签注册。
- `src/apis` 无 `listEvaluation` / `getEvaluation` 函数，无 `/evaluation` 请求路径；`src/hooks` 无评测 query。
- `src/types` 无五维分数、评语、雷达或综合评级字段。

### 3.2 易混淆口径（不得冒充 TRACE）

- `securityStatus`：由版本/资产 `scanStatus` 聚合为 `unknown / passed / pending / failed`，仅表示安全扫描结果，不映射为五维分数或综合评级。
- `latestSecurityReport`：app 可选的扫描报告文本，不进分数模型。
- `stars`：收藏计数（`favoriteCount` 投影），不是评测评分；`score`：列表排序白名单键，不是资源评测分；`rating?: number` 仅存在于 AppSummary 类型与 dev fixture，UI 组件不读取渲染。
- `traceId`：Problem Details 可观测追踪 ID，与 TRACE 评测无关。

## 4. 前端改动

本切片**无生产源码改动**（无 apis/hooks/types/components/copy 新增评测消费入口）。交付物仅测试、专属校验脚本与本执行记录：

- `tests/portal-evaluation.test.tsx`：源码静态护栏、投影剥离、详情视图请求与渲染护栏、匿名不弹窗。
- `docs/execution/tools/check-T-P3-023.mjs`：只读静态断言，守护无评测端点/字段/页签与回归场景覆盖。

## 5. 边界与禁区

- 不新增评测 API 调用、五维小数分数、`reason/userReason`、`summary/userSummary`、综合评级、雷达图坐标或评测报告列表。
- 不把 `securityStatus` / 扫描状态 / validation-checks / ClamAV / `latestSecurityReport` / 收藏计数 / 排序分冒充为 TRACE 评测分数。
- 不新增发布、评分生成、审核、回滚等写链路；评分模型与生成机制属目标未验证，不纳入本轮。
- 不登记 `namespace` 参数；不触达下载/安装/收藏/评论/行为记录链路。

## 6. 回归覆盖（`tests/portal-evaluation.test.tsx`，5 例）

- 源码静态护栏：apis/types/hooks/components 不含 `/evaluation`、`evaluation`、`radar`、五维分数键、`userReason/userSummary`、综合评级键。
- 页签护栏：`resourceTabs` 不登记评测页签。
- 投影剥离：DTO 夹带五维分数/评语/综合评级/雷达时，页面模型不拾取任何对应键；`securityStatus` 仍为扫描枚举。
- 视图护栏：native 详情浏览不请求 `/evaluation`，页面不出现五维标签/综合评分/雷达文案；扫描状态按安全报告口径呈现；匿名 actor 401 不触发登录弹窗。
- app 详情同样不请求评测端点。

## 7. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-023.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 见 §7.1 |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §7.1 | 区分基线既有与新增 |

### 7.1 测试与 lint 明细

- 单元测试：`npm test` vitest run，14 个测试文件 / 139 用例全部通过（含本轮新增 `tests/portal-evaluation.test.tsx` 5 例；022 基线为 13 文件 134 例）。
- Sites worker：`npm run test:sites` 5/5 通过。
- 生产构建：`npm run build` 退出码 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位。
- ESLint：`npx eslint src tests` 0 error / 5 warning，5 条均为基线 `src/components/ui/*`（badge/button/navigation-menu/tabs/toggle react-refresh），本轮测试文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style（白名单未含），本轮未新增样式违规。

## 8. 未验证项与缺口登记

- 评测表/契约：台账标注「新评测表草案（迁移编号从 0059 起约定）」，本机尚未落地；五维定义、维度命名、小数精度、综合评级口径以后续接口契约为准。
- `userReason` 展示逻辑、评分更新时间口径、雷达图坐标解析：目标未验证，本轮不登记字段与渲染规则。
- 评分模型与生成机制：属目标未验证范围，不纳入本轮实现。
- 目标 `/api/v1/.../evaluation` 响应正文未在会话外读取；评测空态文案与字段名待契约就绪后对齐。
- 未对接真实 PostgreSQL；评测样本数据、评分归属在真实库的装配未在离线环境验证。
- E2E、SSR/SEO 未跑。
