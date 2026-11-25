# T-P8-055 证据闭环复核与待确认项归档

| 项 | 值 |
|---|---|
| 任务编号 | T-P8-055 |
| record_id | `reczz28dTW1rguk1` |
| 阶段 | P8 测试部署回归 |
| 状态 | 进行中（台账结构闭环复核与归档；不主张全功能 / 真实 E2E 完成） |
| 分支 | `feature-doubao-work-develop` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；Base 全程只读，未做任何写入 |

## 1. 复核范围与边界

- 权威输入：原始任务 NDJSON 中 rid `reczz28dTW1rguk1` 的 055 记录；旧 reverse-task-wave-plan.md 不作为依据。
- 复核对象：飞书 Base 八表只读快照、v2 四源台账（MD / XLSX / CSV / plan-data.json）、两仓提交证据。
- 首轮只新增复核产物；修复轮次按授权向 v2 待补资料表最小追加 G-29 一条引用，不重排其他行、不改任务行结构；不改生产源码、不动 v1、不写 Base；两仓既有脏改动与 `.ai-memory` 原样保护，未 reset/clean/stash。
- 口径分离：**台账结构一致性通过 ≠ 真实功能 / 真实 E2E 全部完成**，两类结论在第 9 节分别表达。

## 2. 基线核验

| 仓 | 路径 | 分支 | HEAD |
|---|---|---|---|
| PORTAL | `D:\workspace\AI-HUB-PORTAL` | `feature-doubao-work-develop` | `a64c5513a3b9c474084e17b1c8a6d077521b6e11` |
| PLATFORM | `D:\workspace\AI-HUB-PLATFORM` | `feature-doubao-work-develop` | `8f96736d5f363a165e00075c0dfc9d0a5b4e12b4` |

两仓 HEAD 与任务给定基线一致，未发生他人漂移。

## 3. 结构闭环结果（本轮重算，非照抄既有结论）

### 3.1 四源任务集合

- 任务总数 55，编号 `T-P0-001` … `T-P8-055`，JSON / CSV / MD / XLSX 四源集合两两差集为空，无重复编号。
- 四源文件 sha256 已记入 `plan-build-validation.json` 的 `sourceHashes`，脚本可重算比对。

### 3.2 八表计数对齐

| 表 | 名称 | 记录数 | JSON 对应节 |
|---|---|---|---|
| tblQdf8fIgzCU4pi | 详细任务台账 | 55 | tasks |
| tblPLXa5e7bMLKda | 总体复刻路线 | 9 | routes |
| tblCyVUKWV1vo4I3 | 阶段计划 | 9 | phasePlan |
| tbl9dLx0L6AyNxyj | 模块文件映射 | 23 | mapping |
| tblvB3NXWon4xgGY | 差异改造 | 28 | diffs |
| tbly2uCEKANMbW3h | 问题排障 | 18 | troubles |
| tblhSYaXRkSg0tWx | 验收回归 | 35 | acceptance |
| tblV6n1FroQUGXYX | 待补充资料 | 29 | pending |

七张辅表编号集合 Base ↔ JSON 零差异；映射表 23 行覆盖 M01–M23。

### 3.3 跨表引用闭环

| 节 | 引用条数 | 断链 |
|---|---|---|
| routes | 55 | 0 |
| phasePlan | 55 | 0 |
| mapping | 48 | 0 |
| diffs | 41 | 0 |
| troubles | 20 | 0 |
| acceptance | 40 | 0 |
| pending | 41 | 0 |

合计 300 条引用，JSON 与 Base 双侧零断链；验收回归“关联任务编号”文本回引逐记录核对零错配。

### 3.4 提交证据核验

- 共解析 82 条 hash 条目，逐条 `git cat-file -e` + `merge-base --is-ancestor` 核验：全部存在于对应仓且为 `feature-doubao-work-develop` 祖先，零 NOT-FOUND / 零 NOT-ANCESTOR。
- 文件边界抽查：PORTAL 提交仅触 docs/src/tests/public/scripts；PLATFORM 提交仅触 docs/packages/scripts/apps，无跨仓污染。
- 两类边界已如实登记，不误判缺另一仓提交：
  - baseline-read 2 条：T-P3-026 PLATFORM `fec71cf0…`、T-P7-046 PLATFORM `c4e517c8…`（无专属后端提交，读基线）。
  - 单仓 own 提交：T-P8-054 PLATFORM `085db9c8…`（PORTAL 无 054 专属提交，属正常单仓边界）。
- 45 个已完成项的测试结果与提交记录字段全部非空；其余 10 条（8 待确认 + 1 阻塞 + 055）两字段均为空，无误填。

### 3.5 排除模块零混入

- 排除清单：X01 SkillPay（支付/订单/商户链路）、X02 LoopForge（LoopForge 平台），依据 plan-data.json `meta.excluded` 与 MD §0.3。
- 四源扫描：两个关键词仅出现在 T-P0-001 排除登记字段与 MD §0.3 排除语境；任务 / 映射 / 差异 / 排障 / 待补资料表无对应实施条目，零混入。
- 8 个待确认任务不属于排除项，未从台账删除或并入排除清单。

## 4. 待确认与阻塞项归档

### 4.1 待确认 8 项

| 编号 | 任务 | 缺口 / 无法确认原因 | 关联待补资料 |
|---|---|---|---|
| T-P2-011 | 微信扫码登录通道轮廓登记（待确认，不实现） | 缺登录回调与会话内正文证据 | G-17 |
| T-P2-012 | GitHub 绑定状态轮廓登记（待确认，不实现） | 缺绑定状态正文与回写证据 | G-17 |
| T-P2-013 | 实名认证状态轮廓登记（待确认，不实现） | 缺实名状态正文与审核链路证据 | G-18 |
| T-P2-014 | 团队技能整页登录拦截轮廓登记 | 单账号不可见，缺登录后团队视角证据 | G-16 |
| T-P5-039 | API 密钥空表与创建弹窗轮廓登记（待确认） | 创建响应、一次性可见密钥、删除/吊销生命周期均未验证 | G-12 |
| T-P5-040 | 账号设置只读轮廓登记 | 保存/换绑/命名空间变更/注销/退出登录解绑均未在目标轮次执行 | G-29 |
| T-P7-047 | 人设详情轮廓登记（待确认） | 详情抽屉字段、文案来源接口无法确认 | G-13 |
| T-P7-051 | 盲盒入口与次数提示轮廓登记（待确认） | 抽取归属、抽后卡片状态、每日次数回写、draw-state 正文无法确认 | G-10 |

### 4.2 阻塞 1 项

| 编号 | 任务 | 阻塞真实前置条件 | 关联待补资料 |
|---|---|---|---|
| T-P8-053 | 真实后端 E2E 冒烟与可重置环境准备（阻塞） | 真实后端 / 凭据 / 可重置库环境未就绪；不输出运行时通过结论 | G-27 真实后端 E2E 凭据与可重置测试库 |

## 5. 专项核对与登记差异

### 5.1 T-P1-008

- Base 备注已核正为“已完成 / 已验收”，并附双方提交 hash：PORTAL draft `8d353b3a…`、implementation `de6af83c…`；PLATFORM `5258f804…`。
- 真实联调缺口保留：接口字段仍为「目标 GET /api/v1/categories；本机无对应目录读取端点」；测试结果注明「未做真实 DB / 真实 E2E」。备注核正未抵消该缺口。

### 5.2 差异修复记录：T-P5-040 挂接 G-29

- **首轮复核差异**：T-P5-040 在 Base 与本地 plan-data.json 中均未挂任何 08 待补资料条目，为唯一 traceability 缺口；首轮按规则只报告、未擅自补登。
- **修复闭环**：Base 新增 G-29（rid `reczz28dxBis0jzg`，影响模块 M22，解除阻塞 T-P5-040，提供方项目授权方，P3，状态待确认）；本地同步追加到 plan-data.json pending 节、MD 第 8 章表、XLSX `08待补充资料` 表，导入说明记录数 28→29。
- **结构边界**：CSV 总任务表与任务侧各表无待补资料引用列，本轮未为同步新增列或改动任务行结构；55 条任务行保持不变。
- **保留缺口**：G-29 仅闭环资料挂接；账号设置保存 / 换绑 / 命名空间变更 / 注销 / 解绑回写仍属未验证写链路，不据此主张功能完成。

## 6. 门禁实测（PORTAL 当前含既有脏改动工作树实跑）

| 门禁 | 命令 | 退出码 | 实测结果 |
|---|---|---|---|
| typecheck | `npm run typecheck` | 0 | tsc --noEmit 无错误 |
| 单元/契约测试 | `npm run test` | 0 | 39 文件 341/341 通过 |
| Sites 测试 | `npm run test:sites` | 0 | 5/5 通过 |
| 构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 均产出；500kB chunk 警告为既有基线 |
| lint | `npm run lint` | 1 | ESLint 5 warning / 0 error，warning 全在 `src/components/ui/*`（shadcn 上游原语，长行治理例外）；styles 既有失败为 HomePage.tsx 白名单外 JSX style 属性；无本轮新增问题 |

## 7. 复核产物

| 产物 | 路径 | 说明 |
|---|---|---|
| 结构校验快照 | `docs/analysis/target-site-replication-plan-20261124-v2/plan-build-validation.json` | 四源 hash、任务集合差集、八表计数、跨表引用、状态快照、提交证据、门禁结果、修复记录与结论 |
| 本审计报告 | `docs/execution/T-P8-055-evidence-closure-audit.md` | 闭环复核结论与归档清单 |
| 可重复只读校验 | `docs/execution/tools/check-T-P8-055.mjs` | 纯 Node ESM；重算 hash / 集合 / 计数 / 引用 / hash 祖先 / 排除混入；失败 exit 1 |

复跑方式：`node docs/execution/tools/check-T-P8-055.mjs`（不依赖手工临时结论；Base 快照以 validation JSON 落盘记录为准）。

## 8. 仍存缺口（未跑边界，不得表述为已完成）

- 真实 PostgreSQL 数据库、`test:api-data`、`verify` 门禁、migrate/seed、Docker 构建、生产部署 / 回滚、真实写链路、`.real.e2e` 均未跑。
- 8 项待确认与 1 项阻塞的前置证据未补齐；虽已全部挂接 08 待补资料条目（含 G-29 闭环 T-P5-040），但写回 / 联调证据本身仍未取得。
- lint 既有 5 条 warning 与 HomePage styles 失败为基线遗留，本轮未清理。

## 9. 结论

- **结构校验：PASS** —— 四源 55 任务集合一致；八表计数与 JSON 各节一致（待补充资料 29 条）；300 条跨表引用全部闭环；排除模块零混入；45 项已完成测试 / 提交字段非空，82 条提交 hash 均存在于对应仓且为分支祖先；8 项待确认与 1 项阻塞均挂接 08 条目（G-29 闭环 T-P5-040）。
- **功能完成：NOT CLAIMED** —— 上述通过仅代表台账结构一致性。真实功能 / 真实 DB / 真实 E2E / 生产部署回滚尚未全部完成，8 项待确认与 1 项阻塞缺口如实保留，不据此主张全量交付。
