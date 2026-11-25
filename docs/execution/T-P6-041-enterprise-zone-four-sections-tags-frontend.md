# T-P6-041 企业专区四段与行业标签前端草案

| 项 | 值 |
|---|---|
| 任务编号 | T-P6-041 |
| record_id | `reczz28dTVwQ2xZg` |
| 阶段 | P6 企业扩展与大赛 |
| 状态 | 核对本机部门中心卡片列表与本地关键词过滤；企业专区四段（精选企业 / 最新入驻 / 热门技能 / 行业标签）与企业列表搜索 / 排序 / 分页为受控空态草案；未验证筛选不接请求，不起造真实数据 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `6864f6ab0efc7767a9df5ff665cd607e85bdd4c9`（038 BE commit；041 无专属 BE commit）；`GET /internal/portal/departments` 为 OptionalAuth 只读列表，无分页 / 排序 / 查询参数；BE 无企业域表、无 featured / latest / hot-skills / industry-tags / enterprises 端点 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记四段数据与行业标签 12 字段 `displayNameEn / displayNameZh / sortOrder / tagKey`；
2. 核对本机部门卡片列表与本地关键词过滤；
3. 起草企业专区端点与表草案；
4. 对齐列表排序 / 搜索控件；
5. latest 正文留存、分页 / 标签筛选未操作保留限制。

本机裁决（只改 PORTAL）：

- 本机 `DepartmentZonePage` 是「部门中心」（`/department-zone`），与目标企业专区非同一概念；既有部门列表保持只读，不被企业专区草案替换或合并。
- 四段与企业列表在隔离轮廓组件中渲染受控空态 / 控件草案；组件不接读端点、不接写链路，不渲染编造的企业 / 技能条目、计数、认证状态。
- 行业标签四字段形状对照目标快照登记 12 条草案值；本机无标签端点，标签不参与筛选请求。
- 未新增企业专区页面与路由；草案组件未被任何路由或页面挂接。

## 2. 对照来源（只读）

- 台账 `reczz28dTVwQ2xZg`：目标 `GET /api/v1/enterprises/featured?pageSize=5`；`/latest?pageSize=6`（partial 正文未留存）；`/hot-skills?pageSize=6`；`/industry-tags`；`/enterprises?sort=downloads&page=1&pageSize=18`；本机 `GET /internal/portal/departments`。
- 目标 DOM（`docs/design-references/skillhub-cn/captured/enterprise-zone.md`）：精选企业榜单 5 条；最新入驻 6 条；热门技能 HOT 6 条；行业标签按钮（全部 + 12 行业）；企业卡片含认证标识、行业标签、简介、技能数、下载量；搜索框「请输入企业名称」；分页「共 1358 条」；「如何入驻？」引导。
- REA 快照（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/n4_enterprise_zone__*`）：
  - `industry_tags`：`items[{ displayNameEn, displayNameZh, sortOrder, tagKey }]`，12 条。
  - `featured` / `sort` 列表条目：`orgId, enterpriseFullName, enterpriseShortName, name, description, logoUrl, industryTags[], publishedSkillCount, totalDownloads`。
  - `hot_skills` 条目：`displayName, downloads, enterpriseFullName, enterpriseShortName, iconUrl, orgId, orgLogoUrl, orgName, slug, namespace{ canonicalName, displayName, handle, publicSlug }`。
  - `latest` 正文未留存：不反推该段字段形状。
- BE 现状（PLATFORM `6864f6a`）：
  - `portal.controller.ts` `@Get("departments")` / `@Get("departments/:departmentId")` 标注 `@OptionalAuth()`，委托 `portal.departments(actor ?? null)`；仓储返回部门投影，无分页 / 排序 / 关键词参数。
  - 服务端源码无 enterprise / industry_tag / featured / hot-skills 实体或端点。
- FE 现状：
  - `src/pages/apps/DepartmentZonePage.tsx`：`useDepartmentsQuery()` 拉部门列表；`q` 查询参数仅驱动当前页 `name + description` 本地 `.filter`；卡片链接 `/department/:departmentId`；空态 `EmptyState`。
  - `src/apis/apps.ts` `listDepartments()` 请求 `/internal/portal/departments`，无查询串；`src/hooks/apps.ts` `useDepartmentsQuery`。
  - `src/router/apps.tsx`：`department-zone` / `department/:departmentId`；无 `/enterprise` 路由。

## 3. 前端改动

### 3.1 企业专区草案轮廓（`src/components/apps/EnterpriseZoneOutline.tsx`）

- 三段榜单占位：精选企业 / 最新入驻 / 热门技能，各渲染标题 + `EmptyState` 待契约说明，不渲染条目。
- 行业标签段：`IndustryTagDraft` 接口登记 `tagKey / displayNameZh / displayNameEn / sortOrder`；12 条草案值对照目标快照；仅渲染中文名 chip，不参与筛选。
- 企业列表草案：本地受控搜索框（`useState` 关键词，仅草案态）；「按下载量排序」按钮禁用；上一页 / 第 1 页 / 下一页分页按钮禁用；列表空态说明不发起请求、不回显计数。
- 入驻引导：链接 `/tutorials#team-register-manage`（「如何入驻？」）；入驻表单未进入流程，不在草案内装配。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无企业端点路径串；无 `orgId / publishedSkillCount / totalDownloads / verified` 等条目字段；未挂任何路由。

### 3.2 既有部门中心（不改动生产接入）

- 保留既有部门卡片列表与本地关键词过滤；本轮仅在回归套件中核对渲染、过滤与请求边界，未把部门列表改造成企业列表。
- 工作树并行的部门中心长行治理等脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：四段榜单与企业列表条目、技能数、下载量、认证标识、logo 均不编造；空态如实标注待后端契约。
- 不接未验证写链路：无收藏 / 关注 / 下载 / 入驻提交等 mutation；组件不出现请求 hook 与写调用。
- 不冒充服务端查询：部门关键词是当前页本地过滤；草案搜索框不向企业端点发请求；排序 / 分页 / 标签筛选均为禁用或空态轮廓。
- 不新增企业专区页面 / 路由 / 导航：无 `EnterpriseZonePage` / `EnterprisePage`；路由不含 `/enterprise`；草案组件不被部门中心或工作台引用。
- latest 段正文未留存：不反推其条目字段；目标快照中的外部 COS 链接不落地为本机资源。

## 5. 回归覆盖（`tests/portal-enterprise-zone-outline.test.tsx`，5 例）

- 草案渲染：四段标题、12 个行业标签中文名、草案搜索框、禁用排序按钮、禁用分页三件套、入驻引导锚点。
- 草案源码边界：无请求 hook / fetch；无企业端点路径串；无编造条目计数与认证字段；标签四字段形状在位。
- 部门中心：两条部门卡片渲染；关键词本地过滤后仅命中匹配项；请求仅 1 次 `GET /internal/portal/departments`，无查询串。
- 部门源码边界：无 mutation、无企业端点串、无企业域命名。
- 挂载禁令：无企业页面文件；应用路由不含企业路径与草案引用；部门中心未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-041.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 30 文件 / 296 用例全部通过（含本轮新增 5 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | 三产物就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：30 个测试文件 / 296 用例全部通过（038 基线 29 文件 291 用例，净增 1 文件 5 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与后端契约需求

- 企业域数据面：企业表 / 关系模型、`orgId` 主键、认证标识、行业标签关联、简介与计数口径均待后端建表与端点契约；本机 `portal.department_profiles` 既有表不能等同于企业表。
- 四段端点：`featured?pageSize=5`、`latest?pageSize=6`、`hot-skills?pageSize=6`、`industry-tags` 本机未实现；条目字段形状见 §2 REA 快照，待后端 DTO 对齐。
- latest 段：目标正文未留存，条目字段与排序口径不反推，待补捕获。
- 企业列表：`/enterprises?sort=downloads&page=1&pageSize=18` 的分页信封、排序枚举、标签筛选、关键词匹配范围未验证；当前排序 / 分页 / 标签控件仅轮廓。
- 入驻流程：入驻表单与提交端点未进入流程；仅保留文档锚点 `/tutorials#team-register-manage`。
- 未执行真实企业读取 / 入驻写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
