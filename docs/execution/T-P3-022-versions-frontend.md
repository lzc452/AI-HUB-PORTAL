# T-P3-022 前端 native 资源版本历史时间线适配

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-022 |
| record_id | `reczz28dTVoVbVs7` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 版本序列投影 + 时间线渲染对齐；当前/历史标记、日期、变更说明、扫描状态可见；历史版本联动与旧版下载未实现 |
| 分支 | `feature-doubao-work-develop` |
| 后端契约提交 | PLATFORM `9800685d7691cbc1e493e226b67084533d84eb96` |
| 环境 | 1399-IT-100158；Node v22.23.2；后端运行时 / 真实联调未验证 |

## 1. 操作目标

把详情页「版本与文件」页签的版本历史从单一当前版本卡片补齐为 native 资源版本时间线：按后端 `created_at desc` 顺序渲染版本号、当前版本标记、发布日期、变更说明与扫描状态；空历史进空态，不可见资源进错误态；app 不接入本端点。点选历史版本联动文件树/预览、旧版本下载包、发布/回滚/审核写链路保持未验证，不补闭环。

## 2. 对照来源（只读）

- 后端契约：PLATFORM 仓提交 `9800685d7691cbc1e493e226b67084533d84eb96`；后端基线 `docs/execution/T-P3-022-versions-read-baseline.md`（三版本表投影、当前版本比对、可见性、匿名只读、app 400、禁区）。
- 台账任务：NDJSON 第 22 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）；目标端点 `/api/v1/skills/<slug>/versions?namespace=` 为旧仓参考，本机落点见 §3。
- 本机现状：`src/components/common/ResourceDetailView.tsx`（Versions 段）、`src/apis/common.ts`、`src/hooks/common.ts`、`src/hooks/keys.ts`、`src/types/common.ts`、`src/apis/static-data.ts`。

## 3. 后端契约要点（9800685）

### 3.1 本机落点与响应形状

- 读：`GET /internal/portal/:resourceType/:resourceId/versions`；`@OptionalAuth()` + null actor 委托，匿名只读，`allowAnonymousRetry: true`。
- 适用：`skill` / `plugin` / `mcp` 三张 native 版本表；`app` 由控制器 `parseNativeResourceType` 归 400，前端不调用。
- 响应为条目数组；无版本历史返回 `[]`；排序 `created_at desc`（最新在前），无排序参数证据，不登记 `sort` 查询。

### 3.2 字段投影

| 后端列 | 前端页面模型 | 说明 |
| --- | --- | --- |
| `<*_version_id>` | `versionId` | 版本主键 |
| `version` | `version` | 版本号 |
| `changelog` | `changelog` | 变更说明，缺省空串，前端回落占位文案，不回填模板 |
| `created_at` | `createdAt` | ISO 字符串透传 |
| 与 `current_version_id` 比对 | `isCurrent` | 当前版本标记布尔 |
| `scan_status` | `scanStatus` | `pending / passed / failed` |

### 3.3 无证据字段（不建模型、不发请求）

`securityReports`、`namespace`、版本 `metadata`、`created_by_employee_id`：后端无报告表/列、无命名空间列，前端类型与投影均不出现。

## 4. 前端改动

- `src/types/common.ts`：新增 `PortalResourceVersionItemDto` DTO 与 `ResourceVersion` 页面模型，字段与后端投影一一对应。
- `src/apis/common.ts`：`mapResourceVersion` 条目投影（changelog 缺省空串）；`listResourceVersions(type, id)` 公开只读、匿名重试；不触达写端口。
- `src/hooks/common.ts` + `src/hooks/keys.ts`：`useResourceVersions(type, id)`；`enabled` 门控 `type !== "app"`；key 独立维度集中在 `keys.ts`。
- `src/components/common/ResourceDetailView.tsx`：新增 `VersionTimeline` 时间线组件；Versions 段按 native 类型拉取版本历史，pending 加载、error 错误态、空数组空态；条目渲染版本号、当前版本标记、扫描状态、日期与变更说明（空串回落占位）；历史条目不提供点选联动或下载入口。
- `src/apis/static-data.ts`：补充当前版本标记、空变更说明、版本空态标题/描述文案。

## 5. 边界与禁区

- 不实现点选历史版本联动文件树/预览：020 文件端点虽支持 `version` 标签查询，版本 → 文件树联动本轮未接通。
- 不实现旧版本下载包：无下载端点契约，artifact 密钥不进公开响应体。
- 不实现发布、回滚、审核、版本切换写链路；不触达下载计数、安装、收藏、评论、投票等链路。
- 不回填 `securityReports` 列表/报告详情、`namespace`、版本 metadata 或作者信息；不新增迁移、写库 SQL、权限码。
- app 版本历史仍由标准 Application 草稿/审核域承载，本端点不暴露。

## 6. 回归覆盖（`tests/portal-versions.test.tsx`，9 例）

- API 投影：`versionId/version/changelog/createdAt/isCurrent/scanStatus`，ISO 时间透传；`securityReports/namespace/metadata/createdByEmployeeId` 被剥离；空历史返回空数组。
- 时间线：当前版本标记仅一条可见；版本号、日期、变更说明、扫描状态（通过/待校验）渲染；匿名 401 不弹登录弹窗。
- 空 changelog：回落「暂无变更说明」，不回填模板正文。
- 空历史：进入空态，不渲染历史版本卡片。
- 404：资源不可见进入错误态，不绕过可见性。
- app：不调用 versions 端点。
- 历史条目：不渲染下载链接或下载按钮。

## 7. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-022.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 见 §7.1 |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §7.1 | 区分基线既有与新增 |

### 7.1 测试与 lint 明细

- 单元测试：`npm test` vitest run，13 个测试文件 / 134 用例全部通过（含本轮新增 `tests/portal-versions.test.tsx` 9 例；021 基线为 12 文件 125 例）。
- Sites worker：`npm run test:sites` 5/5 通过。
- 生产构建：`npm run build` 退出码 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位。
- ESLint：`npx eslint src tests` 0 error / 5 warning，5 条均为基线 `src/components/ui/*`（badge/button/navigation-menu/tabs/toggle react-refresh），本轮改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style（白名单未含），本轮未新增样式违规；样式白名单仍仅 `ResourceCodeViewer.tsx`、`SkillCodeViewer.tsx`。

## 8. 未验证项与缺口

- 历史版本联动：点选旧版本加载其文件树/预览的行为未验证；版本 → 文件树联动未接通。
- 旧版本下载包：下载端点与 artifact 密钥未验证。
- `securityReports`：无报告表/列；扫描状态不等于报告明细，历史报告列表待后续契约。
- 发布/回滚/审核/版本切换写链路未实现；app 版本历史仍走草稿/审核域。
- 后端运行时鉴权/委托、真实 PostgreSQL 版本样本与当前版本标记归属，离线环境未验证；真实联调/DB 背靠背；E2E、SSR/SEO。
