# T-P0-001 冻结复刻目标证据基线与排除范围

| 项 | 值 |
|---|---|
| 任务编号 | T-P0-001 |
| record_id | `reczz28dTVgHKcWv` |
| 阶段 | P0 基线与保护 |
| 状态 | 已完成（2026-11-24 校验通过并独立提交后回写） |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 0.5–1 人日 |
| 负责人 | 待分配 |
| 模块 | 基线管理 |
| 涉及台账 | 计划文档第 0 章；plan-data.json 基线段；`excluded/EXCLUDED.md` 留痕引用 |

## 1. 操作目标

以最新整站报告 revision 40 为主基线，登记证据优先级、适用范围与 observed / partial / inferred / unverified 处理原则；冻结 X01 SkillPay、X02 LoopForge 完全排除。本任务只冻结口径，不改造基线材料本身，不涉及业务代码与运行时验证。

## 2. 依据来源与材料角色（相对 PORTAL 根）

| 角色 | 资料 | 用途 |
|---|---|---|
| 主基线（最高优先级） | `docs/analysis/skillhub-replication-plan-20261124-v1/evidence/SkillHub整站完整报告.md`（revision 40 口径，160,370 B） | 目标页面/交互/接口/字段/权限/状态证据主口径 |
| 交叉矩阵 | `docs/analysis/skillhub-full-site-reverse/SkillHub整站_双工具交叉验证矩阵.json`（schema 2.2） | 双工具证据一致性核对；23 modules / 42 page_matrix / 5 weak_gaps |
| 证据索引 | `docs/analysis/skillhub-replication-plan-20261124-v1/evidence/SkillHub证据定位索引.md`、`docs/analysis/skillhub-full-site-reverse/SkillHub整站_证据定位索引.md` | 场景 ID ↔ DOM/截图/响应正文/网络路径定位 |
| 后端黑盒清单 | `docs/analysis/skillhub-replication-plan-20261124-v1/evidence/SkillHub目标站后端关键情况结构化清单.md`（BL38/IF39/DE34/SD12/EX64/UK10，A/B/C 判定） | 后端内部实现仅作黑盒线索，不推断实现 |
| 目标基线 | `docs/analysis/skillhub-replication-plan-20261124-v1/work/target-evidence-baseline.md`（M01–M23、W01–W09、排除目录） | 模块状态四档口径与每模块限制 |
| 当前基线机器数据 | `docs/analysis/target-site-replication-plan-20261124-v2/plan-data.json`（meta：baseline / worktreeSource / excluded / statusLegend） | 台账口径与排除项机器可读校验 |
| 排除留痕 | `docs/analysis/skillhub-replication-plan-20261124-v1/evidence/browser-use/excluded/EXCLUDED.md` | X01 历史只读触碰隔离留痕；X02 零访问 |

## 3. 基线优先级（冻结口径）

1. 最新整站报告 revision 40 口径；矩阵 schema 2.2。
2. 公开 REA 浏览证据、craft 受控补充观察、Browser Use 轮次、后端黑盒清单、双工具交叉验证矩阵与证据定位索引，用于核对目标证据编号与章节。
3. 当前工作树三份本机审计（前端 / 后端 / 数据契约部署）仅作为本机代码架构现状证据，**不替代目标证据**。

## 4. 证据状态处理原则

| 状态 | 处理口径 |
|---|---|
| observed（已观察） | 可作为目标页面/交互/接口/字段/权限/状态证据 |
| partial（部分验证） | 仅登记已观察片段；未留存正文不补字段 |
| inferred（推断） | 仅作假设线索，不得写成本机或目标已实现 |
| unverified / 黑盒 UK 区 | 列入 08 待补充资料；缺证据不立项实现 |

冲突取舍：新旧轮次结论冲突时，取最新已验证结论，并保留「旧来源 → 最新来源」的替代关系；旧轮次结论不得被误当当前现状，bundle 字符串线索不得被当已上线能力。

## 5. 目标证据编号约定

- 模块 `M01–M23`；页面/场景 `S01–S07`；权限 `P01–P10`；未验证写测试 `W01–W09`；黑盒 `BL / IF / DE / SD / EX / UK`。
- 任务编号 `T-P<阶段>-<三位序号>`；跨表引用以编号回引（闭环校验见 T-P0-003）。

## 6. 完全排除范围（冻结）

| 编号 | 排除对象 | 纪律 |
|---|---|---|
| X01 | SkillPay（支付 / 订单 / 商户 / 结算 / 绑卡链路） | 不进入任务、差异、排障、验收与待补资料；`EXCLUDED.md` 仅保留只读触碰隔离留痕（未提交/未下单/未绑定/未支付） |
| X02 | LoopForge（LoopForge 平台） | 零访问；不进入任务、差距、排障与待补资料；菜单/锚点不复制其外链 |

## 7. 纳入复刻范围

M01–M23（导航、首页、列表搜索、详情、文件树、评论、版本、TRACE 评测、Plugin、MCP、指南、专家包、登录权限、发布审核、企业、SOUL、大赛、活动专区、Hermes/盲盒、团队技能、验签文档、协作密钥、部署轮廓）；逐模块状态以 `target-evidence-baseline.md` 与 v2 计划 §1.1 为准，本记录不重复抄写全表。

## 8. 执行步骤对照

1. 核对主报告轮次与日期标注 —— 已核对：revision 40，矩阵 schema 2.2，plan-data meta.generatedAt `2026-11-24 17:25:11`。
2. 登记四份核心材料角色与路径 —— 见 §2 表。
3. 登记四档证据状态口径 —— 见 §4 表。
4. 登记 X01/X02 排除范围 —— 见 §6 表。
5. 冲突时取最新已验证结论并保留替代关系 —— 规则见 §4 末段。

## 9. 验收标准对照

- [x] 主文档开头单列复刻目标基线与证据优先级（本记录 §3、§4）。
- [x] SkillPay / LoopForge 不进入任务、差距、排障与待补资料（机器校验：台账六表正文零命中，见 §10）。

## 10. 校验命令与结果

- 校验脚本：`docs/execution/tools/check-T-P0-001.mjs`（只读解析 plan-data.json，不修改台账）。
- 命令：`node docs/execution/tools/check-T-P0-001.mjs`
- 结果：退出码 `0`；`[PASS]` 排除模块 X01/X02 已登记且六表正文零泄漏；55 编号唯一；四档证据口径与记录一致。台账计数 tasks=55、mapping=23、diffs=28、troubles=18、acceptance=35、pending=28。

## 11. 风险与边界

- 旧轮次结论被误当当前现状；bundle 字符串线索被当已上线能力（对应风险登记，处置口径见 §4）。
- 本任务为口径登记，无业务接口、无新增数据表、无环境变量/secret。
- 未运行 dev/build/test；不主张运行时通过。

## 12. 回退方式

改动限于本执行记录与专属校验脚本；回退即撤销 `docs/execution/` 下本任务两个文件，保留原工作树，不影响既有 `docs/analysis`、`docs/reviews` 资料。
