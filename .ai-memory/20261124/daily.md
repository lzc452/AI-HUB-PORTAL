session-id: 20261124-1902

## [19:02] - [P0 基线]: T-P0-001 证据基线与排除范围登记

- **文件**: `docs/execution/T-P0-001-evidence-baseline.md`, `docs/execution/tools/check-T-P0-001.mjs`
- **决策**: 主基线 revision 40 / 矩阵 schema 2.2；四档证据 observed/partial/inferred/unverified；X01 SkillPay、X02 LoopForge 完全排除，不进任务/差异/排障/验收/待补。
- **验证**: `node docs/execution/tools/check-T-P0-001.mjs` 退出码 0；六表正文排除语义零泄漏；55 编号唯一。
- **提交**: `feature-doubao-work-develop`，commit `cd240f0d731221ab875a537d3242df5cc92206dc`；飞书记录 `reczz28dTVgHKcWv` 已回读为「已完成」。
- **边界**: 纯文档登记，未改业务源码；既有工作树改动全部保留。

## [19:20] - [P0 基线]: T-P0-002 本机只读基线与未验证边界登记

- **文件**: `docs/execution/T-P0-002-local-baseline.md`, `docs/execution/tools/check-T-P0-002.mjs`
- **决策**: 分列历史 v1 快照基线 HEAD（FE 7447bd9…/BE 46d9eef…）与执行时点当前 HEAD；快照 URL 仅引用登记、未远程拉取；runtimeVerified=false，不主张构建/测试/联调通过。
- **证据**: 两份 zip 本地 SHA256 重算与 quality-review expected 一致（FE 0a36…dbc81/157 文件；BE 7ecc…2040a2/552 文件）；排除规则取自 collect_code.py。
- **验证**: `node docs/execution/tools/check-T-P0-002.mjs` 退出码 0。
- **提交**: commit `16a6e70f7caaa2e2de02f6e562cdcb64469de278`；飞书 `reczz28dTVgHJwRK` 已回读「已完成」。
- **注意**: repo-baseline.md 旧分支标签 audit/fixes-20261014 与实际 feature-doubao-work-develop 不符，记录已标注以 git 实测为准。

## [19:35] - [P0 追踪链]: T-P0-003 证据-模块-任务-验收追踪链建账

- **文件**: `docs/execution/T-P0-003-trace-ledger.md`, `docs/execution/tools/check-T-P0-003.mjs`
- **决策**: 登记 M/S/W/P 与黑盒编号约定；映射/差异/排障/验收/待补/依赖六类回引字段；无证据条目保持待确认并入 08，不补成目标事实。
- **验证**: `node docs/execution/tools/check-T-P0-003.mjs` 退出码 0；55 编号唯一合法；跨表引用 189 条闭环；23 映射覆盖 M01–M23。
- **提交**: commit `7c08d4529232407402a97d18e4b31cd257bf74ff`；飞书 `reczz28dTVgHLhUf` 已回读「已完成」。
- **遗留**: W-02（040 未挂接 G 表）、W-04（054/055 编号未对齐）属后续 Wave，本包不改台账数据。

## [19:50] - [P0 资产]: T-P0-004 本机可复用资产与工程护栏盘点

- **文件**: `docs/execution/T-P0-004-reusable-assets.md`, `docs/execution/tools/check-T-P0-004.mjs`
- **决策**: 登记 FE apis/common、utils/favorite、hooks/keys、components/common 八组件；BE PermissionGuard、problem-details filter（实际在 system/http/）、Outbox、replay 仓储、上传管线、api-key.hasher；contracts packages/contracts/src 13 导出。
- **口径**: 可复用不等于目标能力已对齐；PLATFORM 只读盘点，不改代码、不提交。
- **验证**: `node docs/execution/tools/check-T-P0-004.mjs` 退出码 0；锚点全部存在；PLATFORM 仅 3 条既有未跟踪条目，无新增产物。
- **提交**: commit `cfdd1403fb04a7da69cf7b71d421c8711ffbdd01`；飞书 `reczz28dTVgHO1Iw` 已回读「已完成」。

## [20:15] - [P0 返修]: T-P0-002 validation-fix（HEAD 祖先关系校验）

- **根因**: check-T-P0-002.mjs 把执行时点 HEAD 错等于当前 HEAD，后续合法提交必然导致脚本失败。
- **修复**: 基线 HEAD / 执行时点 HEAD 作为固定证据值登记；脚本用 `git cat-file -t` 校验提交存在、`git merge-base --is-ancestor` 校验为当前 HEAD 祖先；仍核验当前分支与快照 SHA256/文件数。不改其他任务文件，未 rebase/amend/reset。
- **验证**: 修复后及提交后两轮重跑 001/002/003/004 脚本均退出码 0（HEAD `4287b8f15e82852b22d2e3897c71d11d663b7488`）。
- **提交**: validation-fix `4287b8f15e82852b22d2e3897c71d11d663b7488`；原提交 `16a6e70f7caaa2e2de02f6e562cdcb64469de278` 保留；飞书 `reczz28dTVgHJwRK` 提交记录字段并列双 hash，状态回「已完成」并回读一致。

## [19:53] - [P1 契约]: T-P1-005 错误信封/分页形状/契约入口复核登记

- **文件**: `docs/execution/T-P1-005-contract-consumer-audit.md`, `docs/execution/tools/check-T-P1-005.mjs`
- **决策**: 两套信封 ProblemDetails/ApiErrorResponse 与两套分页 PageResult/PaginatedResult 分列登记，不强行合并；FE 投影字段、metadata 白名单、三个本地 barrel 入口有源码证据；登记 `LOGIN_RATE_LIMITED` 缺口。
- **验证**: `node docs/execution/tools/check-T-P1-005.mjs` 退出码 0；无源码变更。
- **提交**: `108b4b3fea9a546d1509417f1f96ab49e290293a`；record_id `reczz28dTVgHKhv5`。

## [19:53] - [P1 边界]: T-P1-007 双 wire 证据登记与适配层边界验证

- **文件**: `docs/execution/T-P1-007-wire-adapter-boundary.md`, `docs/execution/tools/check-T-P1-007.mjs`, `tests/portal-adapter-boundary.test.tsx`
- **决策**: 双 wire 仅作证据；本机仍走 `/internal/portal/*`；新增 1 例 actor 匿名合法 401 不派发事件；静态扫描收口 `/internal/portal|identity`，禁直连 `/api/v1`、`skills`、`applications`、admin/audit/outbox/review；BE 委托关系只读对照，运行时生效性 unverified。
- **验证**: `node docs/execution/tools/check-T-P1-007.mjs` 退出码 0；专项测试 1 passed；全量 test 56/56。
- **提交**: `af3b09dd2e70c667de7d870e517c3fb117f6155d`；record_id `reczz28dTVjCOvvu`。

## [19:53] - [P1 契约]: T-P1-008 分类目录契约草案与替换边界

- **文件**: `docs/execution/T-P1-008-catalog-contract-draft.md`, `docs/execution/tools/check-T-P1-008.mjs`
- **决策**: 目标 `count/items` 轮廓与 13 个 key 仅作证据索引，不回填静态枚举；起草 `/internal/portal/categories` 适配层草案；未上新端点、未替换枚举；生产链路分类上送/过滤缺口留 P3。
- **验证**: `node docs/execution/tools/check-T-P1-008.mjs` 退出码 0；无源码变更。
- **提交**: `8d353b3a7e6d986ae21cdfe5e6c75c3fd4e3253a`；record_id `reczz28dTVjCMxxe`。

## [19:53] - [P1 门禁]: 提交后全量复跑

- typecheck 退出 0；test 56/56（3 文件）；eslint 0 error/5 既有 warning；lint:styles 唯一既有失败为 `HomePage.tsx` 内联 style；build 退出 0，产物仅 `dist/`（gitignore）。
- 工作树保护：提交前后 `git status --short` 均为 76 条且条目一致，既有改动/未跟踪未回滚；PLATFORM 仓无本轮新增；P0 文件未被本轮提交触碰。

## [20:01] - [收尾]: P1 后端提交、主控复核与飞书一致性归档

- **文件**: PLATFORM `docs/execution/T-P1-005/006/007` 与对应 `scripts/p1-*.test.mjs`；PORTAL `.ai-memory/handoff.md`。
- **提交**: T-P1-005 双仓 `108b4b3fea9a546d1509417f1f96ab49e290293a` / `037b079b4de9fc400485127af3e3b8996bfa1b54`；T-P1-006 `aa2a25d8637184cc5eb520a34b72537f84bfe406`；T-P1-007 双仓 `af3b09dd2e70c667de7d870e517c3fb117f6155d` / `d3839e33b8f6e4c74c64696bc82573118e7a400f`。
- **验证**: 主控重跑 P0 四脚本全过；P1 后端静态合并 17/17、门户三项专属校验全过；既有前端 typecheck/test 56/56/build 与后端定向测试证据已归档。
- **飞书**: 最终 55 项为已完成 7、待确认 8、未开始 39、阻塞 1、进行中 0；T-P1-008 仅部分草案，恢复未开始且记录前后端进展，未虚报完成。
- **遗留**: T-P1-008 PLATFORM 两份草案未提交，跨端契约/端点未验收；P2–P8 未启动；真实 E2E、数据库、迁移与生产链路均未验证。
