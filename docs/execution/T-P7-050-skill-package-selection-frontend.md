# T-P7-050 技能包选择页（Hermes 组合搭配）草案前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P7-050 |
| record_id | `reczz28dTVzD5xqR` |
| 阶段 | P7 SOUL/Hermes 广场 |
| 状态 | 登记 Hermes 专用 11 类行业筛选、搜索框轮廓、组合卡片复选框/专家包链接/简介/成员链接/+N 溢出；复用本机既有 skill-packages 只读契约字段轮廓；不伪造包列表、成员 slug 或溢出数；组合保存/已存回显/安装不写；专家包 Hermes 详情路由未实现，禁用并仅作路径对照 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `f47e4712382a9e4621bd7117154c1b6461c7b074`（050 BE 证据草案 commit，仅 docs + 静态校验脚本，无生产源码改动）；BE server 源码零命中 combinations/skillsets/hermes/matchedSoul/20260415；本机无活动端点 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记 Hermes 专用行业筛选清单与搜索框；
2. 对齐组合卡片复选框、专家包链接、简介、成员技能链接与 +N 溢出；
3. 起草选择页轮廓，字段复用本机既有专家包只读契约；
4. 组合保存接口与已存组合视图未观察，标待确认；
5. 安装到本机 Agent 属禁止边界，不实现。

本机裁决（只改 PORTAL）：

- 目标 `GET /api/v1/skillsets?page=1&pageSize=200` 响应正文未留存，信封与字段不可反推；`GET /api/v1/activity/20260415/combinations` 游客 401 `{"error":"unauthorized"}`，登录后正文未留存。本机对应只读面为 `/internal/portal/skill-packages`，两者**不等同**：不把 skillsets 当本机已有端点，仅复用专家包读模型字段轮廓。
- 行业筛选 11 类为 Hermes 选择页专用页面文案；不等同本机技能目录既有分类标签，映射关系与后端枚举值未验证，不套用本机通用分类体系。
- 筛选与搜索在草案中只做客户端轮廓；后端参数名、枚举值与匹配范围未留存。数据缺时不伪造包列表、成员条目、真实 slug 或溢出数量。
- 复选框勾选状态、可勾选数量上限、成员与包归属关系未取得后端证据；组合保存、已存回显、安装到本机 Agent 均不实现。
- 专家包 Hermes 详情路由 `/hermes/skill/<slug>` 本机未实现，草案内该入口禁用，仅登记路径对照；成员技能详情对应本机既有只读链路 `/skills/<ns>/<slug>`，仅在存在既有真实 slug 数据时可跳详情，草案内不写入伪造 slug。

## 2. 对照来源（只读）

- 台账 `reczz28dTVzD5xqR`：行业筛选 全部/金融/科技/设计/营销/法律/学术/教育/人力/电商/玄学；组合卡片复选框/专家包链接/简介/成员链接/+N；组合保存未验证；风险口径：组合保存被假设、确定并前往安装按钮链路被补全。
- PLATFORM 证据草案 `docs/execution/T-P7-050-skill-package-selection-outline.md`（commit `f47e471`）：
  - 目标端点 skillsets 目录正文未留存；combinations 推荐/已存组合正文未取得；组合保存请求体与保存端点未观察到。
  - 筛选 11 类为页面文案，本机专家包表无分类列，不能映射到本机包查询参数；搜索参数名与匹配范围未留存。
  - 卡片字段：复选框 + 专家包名（`/hermes/skill/<slug>`）、简介、成员技能链接（`/skills/<ns>/<slug>`）、溢出「+ N」；成员可见性以本机既有 `published` 约束为参照。
  - 复用本机只读契约：`PortalSkillPackageSummary`（`packageId`/`packageSlug`/`name`/`summary`/`ownerEmployeeId`/`ownerName`/`skillCount`）；详情成员（`skillId`/`skillSlug`/`name`/`summary`/`ownerEmployeeId`/`ownerName`）；成员仅 `published` 可见。
- S07 DOM 摘要（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/browser-use/dom/S07-contest-soul-hermes.md`）：`/hermes/skills?matchedSoul=YYDS` 技能包选择页；行业筛选 11 类；搜索占位（DOM 记录为「搜索技能包名称、描述、标签」，BE 证据草案登记为「搜索技能包名称、描述」，标签匹配范围未留存，本轮占位以后者为准）；组合卡片结构与 `+ N` 溢出；接口 skillsets/combinations。
- REA bodies：combinations 匿名 401 `{"error":"unauthorized"}`；无 skillsets 目录正文、无 combinations 推荐/已存正文。
- FE 现状：`src/router/apps.tsx` 仅 apps/appsHunt/department 系路由；`src/router/skills.tsx` 既有 `/skills/:userId/:skillSlug`、`/skillpackage/:packageSlug`；无 `/hermes` 路由；`src` 内 skillsets/combinations/hermes/matchedSoul 零生产命中（046/048/049 已提交隔离草案除外）。

## 3. 前端改动

### 3.1 技能包选择草案轮廓（`src/components/apps/SkillPackageSelectionOutline.tsx`）

- 头部段：标题「技能包选择」；副标题登记 Hermes 组合搭配第 2 步口径；说明目标目录正文未留存、本机复用既有专家包只读契约字段轮廓、两者不等同，推荐与已存组合正文未取得，草案不投影包列表。
- 筛选与搜索段：11 个行业筛选槽位按钮（全部/金融/科技/设计/营销/法律/学术/教育/人力/电商/玄学），全部禁用；搜索框占位「搜索技能包名称、描述」，禁用；注明后端参数名与枚举值未留存，本机专家包表无分类列，不映射本机通用目录分类。
- 组合卡片段：单张卡片结构模板槽位——禁用复选框；专家包名槽位「专家包名待证据」；禁用「查看专家包详情」入口；简介槽位「简介未留存」；归属与技能成员数槽位；成员技能链接槽位（仅既有真实 slug 数据时可跳详情）；溢出槽位「+ N」。包名、简介、成员与溢出数均待证据，不伪造列表。
- 保存与安装段：禁用「确定并前往安装」按钮；注明组合保存接口与请求体未观察、已存回显/勾选状态/数量上限/成员归属未取得，安装到本机 Agent 属禁止边界。
- 路由对照段：`/hermes/skills?matchedSoul=<SOUL>`（当前步对照）、`/hermes/skill/<slug>`（本机未实现，禁用并仅作路径对照）、`/skills/<ns>/<slug>`（既有只读链路，真实 slug 数据存在时可跳详情）；仅登记对照，不挂生产路由、不跳转。
- 草案接口：`SelectionPackageDraft{packageSlug,name,summary,ownerName,skillCount}`；`SelectionMemberDraft{skillSlug,namespace,name,summary}`；`SelectionRouteSlot{label,route,note}`；模板字段恒为 null，不回填真实 slug。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无活动端点路径串与日期段；无 combinations/skillsets 装配；无 `Link` / `useNavigate` / `useLocation`；无 `onClick/onSubmit` 或写方法；无 localStorage/sessionStorage；未挂任何路由。

### 3.2 既有专家包目录（不改动生产接入）

- 既有 `/skillpackage` 目录保持只读与既有链路；本轮仅在回归套件中核对挂载只读请求边界，未把专家包目录改造成 Hermes 推荐组合。
- 既有包详情路由 `/skillpackage/:packageSlug` 与目标 `/hermes/skill/<slug>` 不是同一域，草案内不互相冒充、不互挂链接。
- 工作树并行的目录页/apis/hooks/布局等脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：包名、简介、成员技能、成员 slug、归属、技能数、溢出 +N 数量、推荐排序、勾选状态均无证据，不补造；缺证据字段保留可空白名单占位。
- 不接未验证写链路：勾选技能包、保存组合、查看已存组合回显、安装专家包、对话均为禁用/空占位轮廓；组件不出现请求 hook、写调用、表单提交或本地持久化。
- 不冒充同构模型：本机专家包目录（skill-packages）与 Hermes 推荐组合（skillsets/combinations）不是同一数据面；不把目录条目投影成推荐组合，不把未保存当已保存。
- 不套用本机分类：11 类行业筛选是 Hermes 页面文案；本机专家包表无收藏/下载/评分/分类列，筛选实现待后端契约，不接通用目录分类参数。
- 不新增选择页面/路由/导航：无 `SkillPackageSelectionPage`；应用路由与技能路由不含 `/hermes`；草案组件不被目录页、部门中心或工作台引用。
- 成员链接口径：仅在既有真实 slug（成员作者 + slug）数据存在时可跳既有技能详情；草案模板 slug 恒 null，不写入伪造地址。
- 活动路径日期段 `20260415` 仅为目标观察路径组成部分，不沉淀为永久环境配置；活动路径有效期待证据。
- 游客 401 仅证明 combinations 需要登录；不推断其他接口权限；不申请第二账号查看其他角色/设备视角。

## 5. 回归覆盖（`tests/portal-skill-package-selection-outline.test.tsx`，4 例）

- 草案渲染：页面标题；11 个行业筛选按钮全部禁用；搜索框占位禁用；卡片槽位（专家包名待证据/简介未留存/成员技能链接/+ N）；查看专家包详情与确定并前往安装按钮禁用；三条路由对照路径。
- 草案源码边界：卡片与成员白名单字段在位；无请求 hook/fetch；无活动端点串/日期段/combinations/skillsets/draw-state；无路由跳转组件/hook；无 onClick/onSubmit/写方法；无本地存储；无真实 href、无伪造 Hermes slug、无伪造包/成员 slug 字面量。
- 专家包目录只读：空列表空态渲染；挂载仅 1 次 `GET /internal/portal/skill-packages`（路径核对，分页参数不视为写请求），无 POST/PUT/PATCH/DELETE；目录页源码无 Hermes 选择域字段与草案引用。
- 挂载禁令：无选择页面文件；应用路由与技能路由不含 hermes/matchedSoul 与草案引用；目录页未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-050.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过，无报错 |
| 单元测试 | `npm test`（vitest run） | 0 | 38 文件 / 330 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5 pass / 0 fail |
| 生产构建 | `npm run build` | 0 | 构建成功；三产物齐全 |
| Lint | `npm run lint` | 1（styles 基线既有失败） | eslint 0 error / 5 warning；styles 基线既有失败 |

### 6.1 测试与 lint 明细

- 单元测试：38 文件 / 330 用例（048 基线 37 / 326，本轮净增 1 文件 4 用例）。
- Sites worker：5 pass / 0 fail（048 基线一致）。
- 生产构建：退出码 0；三产物 `dist/client/index.html`（545 B）、`dist/server/index.js`（483 B）、`dist/.openai/hosting.json`（31 B）；chunk 体积警告为基线既有。
- ESLint：0 error / 5 warning，全部位于 `src/components/ui/*`（react-refresh/only-export-components，基线既有）；本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 JSX style；与 048 基线一致，非本轮引入。

## 7. 未验证项与后端契约需求

- skillsets 响应信封、字段、排序与分页参数待后端契约；目录正文未捕获，结构不反推。
- combinations 登录后推荐/已存组合信封、勾选状态、归属字段与排序规则未留存；不投影推荐结果。
- 组合保存接口、请求体、删除链路与已存组合视图未观察；不建保存路由。
- 11 类行业筛选枚举值、筛选后端参数与映射关系待证据；搜索参数名与匹配范围（含标签）未留存。
- 复选数量上限、成员与包归属关系、成员溢出 +N 计算口径未取得；规则待后端契约。
- `/hermes/skill/<slug>` 与本机包详情路由的对应关系未验证；专家包详情页（概述/技能模块/安装说明）归独立证据切片，本轮不实现。
- 成员技能可见性以本机既有 `published` 约束为参照；目标站成员可见性规则未逐项回放。
- 未执行真实目录读取、组合保存/安装写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
