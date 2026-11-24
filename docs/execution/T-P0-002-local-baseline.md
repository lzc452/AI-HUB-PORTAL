# T-P0-002 本机只读基线与未验证边界登记

| 项 | 值 |
|---|---|
| 任务编号 | T-P0-002 |
| record_id | `reczz28dTVgHJwRK` |
| 阶段 | P0 基线与保护 |
| 状态 | 已完成（2026-11-24 校验通过并独立提交后回写） |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 0.5–1 人日 |
| 负责人 | 待分配 |
| 模块 | 基线管理 |
| 设备 | 1399-IT-100158 |

## 1. 操作目标

只读登记前端/后端设备路径、分支、HEAD、两份快照 URL 与 SHA256；声明 `runtimeVerified=false`；区分 snapshot-verified / inference / runtime-unverified；登记快照打包排除项。本任务不修改业务源码、不运行 dev/build/test、不联调真实后端。

## 2. 历史快照基线（v1，2026-11-24 打包；非当前 HEAD）

| 仓 | 设备路径 | 历史基线 HEAD | 快照 zip | 大小 | 文件数 | 快照 URL（引用登记，本轮未远程拉取核对） | SHA256 |
|---|---|---|---|---|---|---|---|
| 前端 PORTAL | `D:\workspace\AI-HUB-PORTAL` | `7447bd9e233b82641323a1535781389f5e9de77e` | `docs/analysis/skillhub-replication-plan-20261124-v1/work/portal-current-code.zip` | 295,090 B | 157 | `https://aka.doubaocdn.com/s/XgGV4PYPtI` | `0a36ced912f0d0af8365b93717d154e8300e9f577f567a800d03227e657dbc81` |
| 后端 PLATFORM | `D:\workspace\AI-HUB-PLATFORM` | `46d9eef7715a80d3bdfbc36c2f709cc05c592e4c` | `…/work/platform-current-code.zip` | 1,165,729 B | 552 | `https://aka.doubaocdn.com/s/MJqQ7fekgX` | `7ecc21e6c75ad01c2769f56bbf01dc7ccb3a9c0f9fb8305fbf2ea15c472040a2` |

- 哈希核对：本地 `Get-FileHash -Algorithm SHA256` 重算两份 zip，与 `quality-review.json` snapshots 段 expectedSha256 大小写不敏感一致；manifest 文件数与台账一致。
- 口径提示：`work/repo-baseline.md` 中分支标签 `audit/fixes-20261014` 为旧标注；两仓实际当前分支均为 `feature-doubao-work-develop`，HEAD 值以 git 实测为准。

## 3. 执行时点登记 HEAD（固定证据值；不随后续提交改变）

> 下列 HEAD 为 002 提交前实测登记的固定证据。后续合法提交会使当前 HEAD 推进，登记 HEAD 成为历史提交；校验不要求其等于当前 HEAD，而以 `git merge-base --is-ancestor` 验证其为当前 HEAD 的祖先。

| 仓 | 当前分支 | 执行时点登记 HEAD | 说明 |
|---|---|---|---|
| 前端 PORTAL | `feature-doubao-work-develop` | `cd240f0d731221ab875a537d3242df5cc92206dc` | 含 T-P0-001 独立提交；工作树既有未提交改动全部保留 |
| 后端 PLATFORM | `feature-doubao-work-develop` | `46d9eef7715a80d3bdfbc36c2f709cc05c592e4c` | 本轮未提交；工作树 3 条未跟踪条目保留 |

## 4. 证据级别区分

| 级别 | 含义 | 本任务使用范围 |
|---|---|---|
| snapshot-verified | 文件存在性与哈希可在快照/manifest 中复核 | 快照内打包根目录、源码锚点、迁移与契约文件 |
| inference | 基于代码阅读、审计 JSON/MD 转述的推断 | 架构现状摘要；不得写成目标站实现事实 |
| runtime-unverified | 未运行时验证 | dev/build/test/迁移/真实后端联调/部署探针，全部未执行 |

## 5. runtime 未验证边界（`runtimeVerified=false`）

- 未运行前端/后端 dev server、未执行 typecheck/lint/单测/E2E、未执行构建产物校验；未联调真实后端，未核对 401/400/404 等运行时状态。
- 未运行数据库迁移；快照不含 `node_modules`/`dist`，构建依赖与产物不可在快照内复核。
- 真实 `.env`、`.secrets` 与凭据不属于读取范围；环境分析仅使用样例变量名、compose/infra 与代码引用。
- 本记录不对构建、测试或真实后端联调任一环节作出通过结论。

## 6. 快照打包排除项（不得当作删除证据）

打包规则来源：`work/collect_code.py` 与两份 manifest。

- 排除目录：`.git`、`node_modules`、`dist`、`build`、`coverage`、`.turbo`、`.secrets`、`.storage`、`tmp`、`.tmp`、`test-results`、`.playwright-mcp`。
- 排除文件：`.env`、`.env.local`、`.env.production`、`.env.development`；密钥/证书后缀 `.pem`、`.key`、`.p12`、`.pfx`；媒体/二进制后缀（图片、字体、pdf、压缩包、音视频）。
- 未打包根/资料：`docs/analysis`、`docs/research`、`docs/reviews`、`docs/runbooks`、前端 `apps/web`；工作树未跟踪条目不在快照内。未打包部分的代码存在性本轮不可复核，不得据快照判定其被删除。

## 7. 依据审计基线（只读引用）

- 前端审计 §0 / §0.2 未验证清单；后端审计 §0.1 / §12.3；数据契约部署审计 §0.1 / §13。
- 后端内部实现仅作黑盒线索（BL/IF/DE/SD/EX/UK），不推断实现细节。

## 8. 执行步骤对照

1. 登记前端/后端设备路径、分支与 HEAD —— §2、§3。
2. 登记两份只读快照 URL 与 SHA256 —— §2 表；本地重算一致。
3. 标注未运行 dev/build/test、未联调真实后端 —— §5。
4. 登记快照打包排除项 —— §6。
5. 逐条标注证据级别 —— §4。

## 9. 验收标准对照

- [x] 每条本机现状引用真实设备路径（§2、§3 表）。
- [x] 不把快照排除项当删除证据（§6 末段）。
- [x] 不主张构建/测试/联调任一环节通过（§5；校验脚本扫描通过类主张零命中）。

## 10. 校验命令与结果

- 校验脚本：`docs/execution/tools/check-T-P0-002.mjs`（只读重算快照哈希、实采 git HEAD、扫描记录口径）。
- 命令：`node docs/execution/tools/check-T-P0-002.mjs`
- 结果：退出码 `0`；`[PASS]` 两份快照 URL/SHA256/文件数与 manifest、quality-review 一致；历史基线 HEAD 与执行时点登记 HEAD 均经 `git merge-base --is-ancestor` 核验为当前 HEAD 祖先；runtime 未验证边界与排除项登记完整；通过类运行时主张零命中。

## 11. 风险与边界

- 快照非完整工作树；未跟踪条目与 docs 不在快照内。
- 快照 URL 仅登记为引用，本轮未远程拉取；远端是否可访问未复核。
- 无业务接口、无新增数据表、无环境变量/secret 变更。

## 12. 回退方式

改动限于本执行记录与专属校验脚本；回退即撤销 `docs/execution/` 下本任务两个文件，两仓工作树与既有资料不受影响。
