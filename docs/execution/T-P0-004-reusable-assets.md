# T-P0-004 本机可复用资产与工程护栏盘点

| 项 | 值 |
|---|---|
| 任务编号 | T-P0-004 |
| record_id | `reczz28dTVgHO1Iw` |
| 阶段 | P0 基线与保护 |
| 状态 | 已完成（2026-11-24 校验通过并独立提交后回写） |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 1–2 人日 |
| 负责人 | 待分配 |
| 模块 | 可复用资产盘点 |
| 环境 | 1399-IT-100158；runtime 未验证；凭据不纳入读取 |

## 1. 操作目标

盘点可复用的前端组件/hooks/utils/apis、后端分层/守卫/过滤器/端口适配器与 contracts 共享导出；后续改造任务优先引用既有资产，不另起平行抽象。本任务为只读盘点：登记条目落入 PORTAL 执行记录；**PLATFORM 仓不改代码、不提交、不产生本盘点文件**。

## 2. 前置约束（复用纪律）

- **资产可复用不等于目标能力已对齐**：下列锚点为本机现状实现的可复用基础，不代表目标页面/交互/接口/字段/权限/状态已对齐。
- 复用限制与缺口逐项标注；确需新增抽象时，须在 05差异改造 台账说明理由，不得平行造一套同类组件/守卫/端口。
- 未运行时验证；锚点存在性为文件级核对，不含构建/测试/联调通过结论。

## 3. 前端可复用锚点（PORTAL，文件级实测存在）

| 类别 | 锚点路径 | 可复用角色 | 复用限制/缺口 |
|---|---|---|---|
| apis | `src/apis/common.ts` | `apiFetch` / `ApiError` / `fetchResourceList` 请求与列表封装 | 目标接口形状与错误码未对齐；新增接口契约以 P1 台账为准 |
| utils | `src/utils/favorite.ts` | 收藏状态与工具函数 | 写链路 runtime 未验证；目标收藏权限边界待证据 |
| hooks | `src/hooks/keys.ts` | 查询键/资源键约定 | 键命名需与目标资源类型逐项核对 |
| 通用组件 | `src/components/common/ResourceListView.tsx` | 资源列表视图 | 列项/排序/空态与目标有差异，见 05 差异台账 |
| 通用组件 | `src/components/common/ResourceDetailView.tsx` | 详情视图骨架 | 详情分区、权限态未对齐 |
| 通用组件 | `src/components/common/ResourceCard.tsx` | 资源卡片 | 卡片字段与目标不一致 |
| 通用组件 | `src/components/common/ResourceCodeViewer.tsx` | 代码/文件查看器 | 目标文件树/版本预览未覆盖 |
| 通用组件 | `src/components/common/MarkdownContent.tsx` | Markdown 渲染 | 目标指南/文档语法子集未逐项核对 |
| 通用组件 | `src/components/common/StatePanel.tsx` | 空态/错误/加载面板 | 状态文案与目标轮廓待核 |
| 通用组件 | `src/components/common/Pagination.tsx` | 分页 | 分页参数与目标未核对 |
| 通用组件 | `src/components/common/ExpandableSearch.tsx` | 可展开搜索 | 搜索字段/过滤项有差异 |

同目录另存在 `DetailTabs.tsx`、`PortalFooter.tsx`、`PortalHeader.tsx`、`ResourceBadge.tsx`、`index.ts`，属既有共享件，后续映射按需引用。

## 4. 后端可复用锚点（PLATFORM，只读盘点，不在该仓落盘）

| 类别 | 锚点路径（相对 PLATFORM 根） | 可复用角色 | 复用限制/缺口 |
|---|---|---|---|
| 守卫 | `packages/server/src/authorization/permission.guard.ts` | 权限守卫 | 目标角色/权限点未证据化，沿用前需核对 |
| 过滤器 | `packages/server/src/system/http/problem-details.filter.ts` | Problem Details 错误过滤器 | 注意实际路径在 `system/http/` 下，非 `system/` 根 |
| 端口适配器 | `packages/server/src/system/outbox/outbox-worker.ts` | Outbox 端口与 worker | 目标事件类型未对齐 |
| 安全仓储 | `packages/server/src/system/security/replay.repository.ts` | 重放/安全仓储 | 会话哈希口径见既有实现 |
| 上传管线 | `packages/server/src/application/application-upload.service.ts` | 应用/资产上传服务 | 目标上传字段与限制未证据 |
| 上传管线 | `packages/server/src/application/unified-upload.controller.ts` | 统一上传控制器 | 鉴权与大小/类型策略待核 |
| 上传管线 | `packages/server/src/application/upload-policy.ts` | 上传策略 | 策略口径需与目标契约对齐 |
| 密钥 | `packages/server/src/llm-gateway/api-key.hasher.ts` | API Key 哈希 | 仅复用哈希机制，不涉及凭据读取 |

后端分层沿用 controller-service-repository 结构；`packages/server/src/portal/` 为扁平文件（portal.controller/service/repository/module/dto/types/tokens/portal-notification.controller/portal-cache-control.interceptor），盘点时按文件引用。

## 5. contracts 共享导出（PLATFORM `packages/contracts/src`，只读）

`catalog.ts`、`application.ts`、`identity.ts`、`interaction.ts`、`notification.ts`、`login.ts`、`analytics.ts`、`demand.ts`、`outbox.ts`、`errors.ts`、`pagination.ts`、`problem-details.ts`、`index.ts`（含对应测试文件）。契约缺口与新增字段归 P1 契约台账，本任务不补未验证字段。

## 6. 依据来源（只读引用）

- 前端审计 §9.1 / §3；后端审计 §10；契约部署审计 §14 改造锚点。
- 模块证据逐项对照 FE §5 与 BE §9 矩阵；冲突以 T-P0-001 基线优先级为准。

## 7. 执行步骤对照

1. 盘点前端组件/hooks/utils/apis 复用点 —— §3。
2. 盘点后端分层、守卫、过滤器、中间件与端口适配器 —— §4。
3. 盘点 contracts 共享导出 —— §5。
4. 标注每项复用限制与缺口 —— §3/§4/§5 末列、§2。

## 8. 验收标准对照

- [x] 后续改造任务优先引用既有资产（本记录锚点清单供各任务引用）。
- [x] 新抽象需在差异台账说明理由（§2 纪律）。

## 9. 校验命令与结果

- 校验脚本：`docs/execution/tools/check-T-P0-004.mjs`（只读 Test-Path 锚点；检查 PLATFORM 无本盘点新增产物）。
- 命令：`node docs/execution/tools/check-T-P0-004.mjs`
- 结果：退出码 `0`；`[PASS]` FE/BE/contracts 资产锚点全部存在；复用限制与只读口径登记完整；PLATFORM 仓无本盘点新增产物。

## 10. 风险与边界

- 复用缺口被误读为可直接照搬（§2 已声明）。
- PLATFORM 侧为只读盘点；本任务不在后端仓新增文件、不提交。
- 无业务接口、无新增数据表、无环境变量/secret 变更。

## 11. 回退方式

改动限于 PORTAL 本执行记录与专属校验脚本；回退即撤销 `docs/execution/` 下本任务两个文件。PLATFORM 工作树保持原状。
