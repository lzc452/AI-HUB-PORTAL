# T-P6-042 企业主页资料/发布者档案/成员技能前端草案

| 项 | 值 |
|---|---|
| 任务编号 | T-P6-042 |
| record_id | `reczz28dTVwQ4KHD` |
| 阶段 | P6 企业扩展与大赛 |
| 状态 | 核对本机部门详情应用列表/负责人/成员 metadata 投影；企业 13 资料字段、发布者档案、成员技能与四项统计在隔离轮廓中登记受控空态/字段白名单；本机无企业域数据面，不起造样本、不投影第三方联系方式、不接未验证请求 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `e6090f37f0a7fd9e2de25817d97191ef4546f769`（042 BE 证据草案 commit；无生产源码改动、无端点落地）；其上 `93a412e`（041）、`6864f6a`（038）；`GET /internal/portal/departments/:departmentId` 为 OptionalAuth 只读；BE 无 enterprise/org/publisher-profile/skills 企业域实体或端点 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记企业主页 13 资料字段与发布者档案条目字段；
2. 核对本机部门详情应用列表、负责人、成员 metadata 投影；
3. 起草企业资料 / 发布者档案 / 成员技能端点草案；
4. 对齐统计 Skills 数 / 粉丝数 / 下载量 / 收藏数与排序口径；
5. 其余企业样本未覆盖部分保留限制。

本机裁决（只改 PORTAL）：

- 本机 `DepartmentDetailPage` 是「部门详情」（`/department/:departmentId`），与目标企业主页非同一概念；既有部门详情保持只读投影，不被企业主页草案替换或合并。
- 资料 / 档案 / 成员技能三段在隔离轮廓组件中渲染受控空态与字段白名单；组件不接读端点、不接写链路，不渲染编造的企业条目、档案条目、技能条目、统计数值。
- 统计四槽位只给标签与占位符「—」，不回显快照中的样本计数；关注按钮复用 T-P5-035 禁用轮廓，不执行关注/取关写链路。
- 未新增企业主页页面与路由；草案组件未被任何路由、部门详情页或工作台挂接。

## 2. 对照来源（只读）

- 台账 `reczz28dTVwQ4KHD`：目标 `GET /api/v1/enterprises/{org}`、`GET /{org}/publisher-profiles`、`GET /{org}/skills?sort=downloads&page=1&pageSize=12`；本机 `GET /internal/portal/departments/:departmentId`。
- REA 快照（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/n5_enterprise_detail__*`）：
  - 企业主页：`description, enterpriseFullName, enterpriseShortName, followed, followersCount, industryTags[], isFeatured, logoUrl, name, orgId, publishedSkillCount, totalDownloads, totalStars` 共 13 字段；统计口径 `publishedSkillCount`=Skills 数、`followersCount`=粉丝数、`totalDownloads`=下载量、`totalStars`=收藏数。
  - 发布者档案：`{ items[{ displayName, isDefault, logoUrl, publishedSkillCount }], total }`。
  - 成员技能：`{ items, page, pageSize, total }`，本页 12 条；条目 `createdAt, description, descriptionZh, displayName, downloads, iconUrl, namespace{ canonicalName, displayName, handle, publicSlug }, slug, stars`。
- 风险口径：企业主页快照 `description` 含微信号等第三方联系方式，前端轮廓与证据不得投影；两工具样本不同不得当冲突。
- BE 现状（PLATFORM `6864f6a`）：
  - `portal.controller.ts` `@Get("departments/:departmentId")` 标注 `@OptionalAuth()`；`portal.service.ts` `department(actor, id)` 并行取部门 profile 与部门应用列表，profile 为 null 抛 `PORTAL_DEPARTMENT_NOT_FOUND`。
  - 服务端源码无 enterprise / org / publisher-profile 实体或端点。
- FE 现状：
  - `src/pages/apps/DepartmentDetailPage.tsx`：`useDepartmentQuery(departmentId)`；pending/error 分支；头部渲染 name/description/leader/memberCountSuffix/appCount；应用网格 `applications` → `ResourceCard`，空态 `noApps`；成员网格仅在 `members.length > 0` 时渲染，条目 `{employeeId, displayName, role}`。
  - `src/apis/apps.ts` `getDepartment(id)` 请求 `/internal/portal/departments/${id}`；metadata.members 经 `isDepartmentMember` 逐项校验三字段均为字符串；回投影 memberCount/leader/members。
  - `src/types/apps.ts`：`DepartmentDetail` 条件附带 `leader? / members?`；`DepartmentDetailDto` 仅 `departmentId, name, description, metadata, applications`。
  - `src/router/apps.tsx`：`department-zone` / `department/:departmentId`；无 `/enterprise` 路由。

## 3. 前端改动

### 3.1 企业主页草案轮廓（`src/components/apps/EnterpriseDetailOutline.tsx`）

- 资料段：标题 + 禁用关注轮廓（复用 `EnterpriseFollowOutline`，`followed=false`，不带计数）+ 四个统计槽位（技能数 / 粉丝数 / 下载量 / 收藏数，占位「—」）+ `EmptyState` 待契约说明。
- 发布者档案段：标题 + `EmptyState`；`PublisherProfileDraft` 接口登记 `displayName / isDefault / logoUrl / publishedSkillCount`。
- 成员技能段：标题 + `EmptyState`；`EnterpriseSkillDraft` 接口登记 `displayName / slug / description / descriptionZh / iconUrl / downloads / stars / createdAt / namespace{ handle, publicSlug }`；说明按下载量排序、每页 12 条的分页口径待端点契约。
- 资料接口 `EnterpriseProfileDraft` 登记 13 字段，全部可空；组件内不实例化样本数据。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无企业端点路径串；简介第三方联系方式不纳入投影；未挂任何路由。

### 3.2 既有部门详情（不改动生产接入）

- 保留既有部门应用列表、负责人、成员 metadata 投影；本轮仅在回归套件中核对渲染与请求边界，未把部门详情改造成企业主页。
- 工作树并行的部门详情长行治理、apis/hooks 重构等脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：企业/档案/技能条目、统计计数、logo、默认档案标识均不编造；空态如实标注待后端契约。
- 不接未验证写链路：无关注/取关/入驻/联系提交等 mutation；组件不出现请求 hook 与写调用。
- 不投影第三方联系方式：简介中的微信号、电话、邮箱等不在草案轮廓内渲染；入驻与联系渠道只以外接文档锚点为准。
- 不新增企业主页页面/路由/导航：无 `EnterpriseDetailPage` / `EnterpriseOrgPage`；路由不含 `/enterprise`；草案组件不被部门详情、部门中心或工作台引用。
- 成员技能排序/分页：`sort=downloads&page=1&pageSize=12` 口径待后端 DTO 对齐；本轮不发起技能列表请求。

## 5. 回归覆盖（`tests/portal-enterprise-detail-outline.test.tsx`，5 例）

- 草案渲染：三段标题、四个统计槽位占位「—」、禁用关注按钮、三段待契约空态。
- 草案源码边界：13 资料字段与档案/技能白名单在位；无请求 hook / fetch；无企业端点路径串；无联系方式关键词。
- 部门详情：应用卡片、负责人、成员 metadata 渲染；请求仅 1 次 `GET /internal/portal/departments/dept-1`，无 POST/PUT/PATCH/DELETE，无 enterprise/publisher-profiles 路径。
- 部门详情源码边界：无 mutation、无企业端点串、未引用草案组件。
- 挂载禁令：无企业主页页面文件；应用路由不含企业路径与草案引用；部门详情未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-042.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 31 文件 / 301 用例全部通过（含本轮新增 5 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | 三产物就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：31 个测试文件 / 301 用例全部通过（041 基线 30 文件 296 用例，净增 1 文件 5 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与后端契约需求

- 企业域数据面：企业表/关系模型、`orgId` 主键、认证标识、行业标签关联、简介与计数口径均待后端建表与端点契约；既有 `portal.department_profiles` 表不能等同于企业表。
- 三个目标端点：`GET /enterprises/{org}`、`GET /{org}/publisher-profiles`、`GET /{org}/skills?sort=downloads&page=1&pageSize=12` 本机未实现；条目字段形状见 §2 REA 快照，待后端 DTO 对齐。
- 成员技能排序与分页：排序枚举、分页信封、技能条目 namespace 嵌套形状待契约确认。
- 关注往返：企业关注/取关写链路见 W03，未测；本轮按钮保持禁用轮廓。
- 未执行真实企业读取或写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
