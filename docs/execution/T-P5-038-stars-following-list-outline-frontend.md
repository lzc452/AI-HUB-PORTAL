# T-P5-038 我的收藏与我的关注列表轮廓前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P5-038 |
| record_id | `reczz28dTVwQ53Pl` |
| 阶段 | P5 协作与密钥 |
| 状态 | 收藏页核对副标题 / 类型筛选 / 搜索 / 排序 / 分类 / 全选 / 下载 / 取消收藏轮廓；类型与关键词为当前页客户端过滤，不冒充服务端二次查询；批量下载与真实取消收藏不接写链路；关注仅空态 + CTA + 用户/企业类型草案，无 FollowingPage、无 `/dashboard/following` 路由与导航，不发起关注/取关请求、不编造条目字段 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `6864f6ab0efc7767a9df5ff665cd607e85bdd4c9`（038 BE commit）；`GET /internal/portal/dashboard/stars` 仅收 `page / pageSize`，关键词 / 分类 / 排序 / 类型不进入收藏仓储；关注列表无数据面。BE 对照见 `docs/execution/T-P5-038-stars-following-list-outline.md` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记收藏页控件与条目操作（搜索 / 排序 / 分类 / 全选 / 下载 / 取消收藏）；
2. 核对本机类型筛选为当前页客户端过滤的限制；
3. 登记关注页副标题 / 空态 / CTA / 两类对象（用户 + 企业）；
4. 起草关注列表读取草案；
5. 取消收藏、批量下载、关注 / 取关回写未验证，保留缺口不补。

本机裁决（只改 PORTAL）：

- 收藏列表读模型沿用既有 `useDashboardStarsQuery(page, 20)`；后端收藏端点只登记 `page / pageSize`，类型切换与关键词均为**当前页 `.filter`**，只过滤已拉回条目，不向 stars 端点发二次查询。
- 搜索框为本页受控关键词；排序「最近收藏」、分类「所有场景分类」、全选当前页、批量下载目标侧存在，本机无对应端点 / 多选状态证据，全部保持禁用轮廓并附待契约说明。
- 条目「取消收藏」按钮保持禁用轮廓；不接收藏 toggle mutation（034 已核对单条往返契约，本轮按「真实取消写不新增」口径不落地）。
- 关注草案只渲染空态、CTA（`/skills`）与用户 / 企业两类标签；无请求、无本地状态翻转、无条目字段（`followersCount / isFollowed` 不登记）；组件未挂任何路由或导航。
- 不新增 `FollowingPage`，不挂 `/dashboard/following`，侧栏导航不恢复「我的关注」入口。

## 2. 对照来源（只读）

- 台账 `reczz28dTVwQ53Pl`：收藏列表路径未在网络摘要留存；关注列表未捕获独立请求；本机 `GET /internal/portal/dashboard/stars`。
- 目标 DOM（captured 快照）：
  - `dashboard-stars.md`：H1「我的收藏」；副标题「管理你收藏的 Skills，支持批量下载」；搜索「搜索 Skill 名称或描述」；按钮「最近收藏」「所有场景分类」；checkbox「全选当前页」；禁用「下载」；条目 checkbox「选择 \<名称\>」+ 卡片链接 + 按钮「取消收藏」。
  - `dashboard-following.md`：H1「我的关注」；副标题「管理你关注的用户与企业」；空态 H3「还没有关注任何人」；段落「浏览 Skills 列表或企业专区，关注你感兴趣的作者与企业」；链接「浏览 Skills」→ `/skills`；对象为用户 + 企业两类。
- BE 契约（PLATFORM `6864f6a`）：
  - `portal.controller.ts` `@Get("dashboard/stars")` 经 `@CurrentActor()` 取 actor，委托 `portal.stars(actor, input.page, input.pageSize)`；通用列表 DTO 的 `q / category / sortBy` 不进收藏仓储。
  - 条目白名单：`resourceId, resourceType, ownerEmployeeId, ownerName, slug, name, summary, status, currentVersionId?, metadata, favoriteCount, isFavorited, createdAt, updatedAt`；收藏关系内部列不投影。
  - 关注：零关注表 / 端点 / 契约类型 / 迁移；`/dashboard/following` 无后端路由（035 已审计）。
- FE 现状：
  - `src/pages/dashboard/StarsPage.tsx`：标题 / 副标题走既有 `copy.stars`；类型 ToggleGroup 客户端过滤当前页 `query.data.items`；ResourceCard 网格、EmptyState、分页既有；本轮补搜索关键词过滤、工具条轮廓与条目禁用取消按钮。
  - `src/apis/dashboard.ts` `getDashboardStars(page, pageSize)`：请求串只拼 `page / pageSize`。
  - `src/router/dashboard.tsx`：index / publish / setting / stars / comments / notifications 六个子路由，整组 `AuthGuard` 守门；无 following 路由。
  - `src/apis/static-data.ts` `dashboardNavItems`：不含关注入口。

## 3. 前端改动

### 3.1 收藏工具条轮廓（`src/components/dashboard/StarsToolbarOutline.tsx`）

- Props：`keyword: string`、`onKeywordChange(value: string)`；搜索 Input 由页面受控，组件自身无 `useState`。
- 排序「最近收藏」、分类「所有场景分类」、全选当前页（`role="checkbox" aria-checked={false}`）、批量下载「下载」四个控件均 `disabled` 保持轮廓；附待契约说明：排序 / 分类 / 批量选择 / 批量下载待后端契约确认，类型与关键词仅过滤本页已加载条目。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `useState` / `fetch` / 收藏写调用。

### 3.2 关注空态草案（`src/components/dashboard/FollowingOutline.tsx`）

- 固定空态，无 props：标题「我的关注」、副标题「管理你关注的用户与企业」；用户 / 企业两个 chip；`EmptyState` 标题「还没有关注任何人」、描述「浏览 Skills 列表或企业专区，关注你感兴趣的作者与企业」；CTA 为 Link `/skills`。
- 附待契约说明：关注列表端点与用户 / 企业关系表待后端契约确认；不发起关注 / 取关请求，不编造条目字段。
- 无请求 hook、无本地状态；源码不含 `/follow`、`/following`、`followersCount`、`isFollowed`；未被路由或工作台页面引用挂接。

### 3.3 收藏页接入（`src/pages/dashboard/StarsPage.tsx`）

- `keyword` 状态在早期返回之前声明（hooks 顺序约束）。
- 类型过滤得到 `scoped`；关键词在 `scoped` 之上按 `name / description` 当前页过滤得到 `items`；不向服务端追加 `q / category / sortBy / resourceType` 参数。
- ToggleGroup 之后挂载 `<StarsToolbarOutline keyword={keyword} onKeywordChange={setKeyword} />`。
- 网格条目外包 `flex-col` 容器，卡片下方放禁用「取消收藏」按钮（`aria-label` 含条目名）；未接 mutation、未出现批量下载处理器。
- 并行的首页文案删除重构、侧栏样式重构、keys 聚合重构、StarsPage 长行抽取等工作树脏改动不进本轮暂存。

## 4. 边界与禁区

- 客户端过滤不冒充服务端查询：类型与关键词只作用于当前页已加载条目；收藏请求只携带 `page / pageSize`。
- 不接未验证写链路：条目取消收藏、批量下载、全选批量操作均无处理器；页面与工具条不出现收藏 mutation、`/favorite` 写调用或 `/download` 端点串。
- 关注禁令：不新增 `FollowingPage` 文件；路由与侧栏导航不含 `/dashboard/following`、「我的关注」「关注列表」标签；草案组件不被路由或工作台页面挂接。
- 字段边界：关注草案不登记 `followersCount / isFollowed / relationId` 等未捕获字段；不编造关注对象（用户 / 企业）列表条目。
- 不伪造成功：无本地状态翻转冒充已关注 / 已取消收藏；不进入审核端或关注管理端视角。
- 未验证的收藏列表分页字段、关注列表请求与条目形状、批量下载契约见 §7，登记缺口不补造。

## 5. 回归覆盖（`tests/portal-stars-following-outline.test.tsx`，11 例）

- 收藏页渲染：标题、两条收藏条目、搜索 textbox、禁用的排序 / 分类 / 全选（checkbox）/ 下载轮廓、条目禁用取消按钮。
- 关键词当前页过滤：输入「技能」后仅命中技能条目；请求计数保持 1，URL 不含 `q=/category=/sortBy=`。
- 类型当前页过滤：`?resourceType=skill` 下仅命中技能条目；请求只带 `page=1`，不带 `resourceType=` 等筛选参数。
- 无写请求边界：挂载与过滤后无 POST / PUT / PATCH / DELETE，无 `/favorite`、`/download` 请求。
- 源码边界：工具条无请求 hook / 本地状态 / 写调用，禁用控件数量达标；收藏页无收藏 mutation、无下载处理器，取消按钮禁用。
- 关注草案：副标题、空态标题、引导段落、`/skills` CTA、用户 / 企业标签渲染；源码无读端点、无关注 / 取关写链路、无编造字段。
- 禁令静态断言：无 FollowingPage 文件；路由与导航不含关注路径与标签；草案组件未被路由 / 工作台页面引用。
- 登录门槛：actor 401 经 `AuthGuard` 先见「需要登录才能访问」拦截面板；收藏列表不拉取。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-038.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 29 文件 / 291 用例全部通过（含本轮新增 11 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | 三产物就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：29 个测试文件 / 291 用例全部通过（037 基线 28 文件 280 用例，净增 1 文件 11 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，`dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与后端契约需求

- 收藏搜索 / 排序 / 分类 / 资源类型服务端筛选：本机 stars 端点只收 `page / pageSize`；待后端确认查询参数契约（字段名、排序口径、分类字典）后再接服务端查询。
- 批量下载与全选批量操作：本机无下载端点、无多选状态证据；条目勾选与批量下载契约待捕获，本轮不补。
- 条目取消收藏：契约为 034 已核对的 `POST /internal/portal/{type}/{id}/favorite {active:false}` → `{resourceId, resourceType, active}`；本轮按钮保持禁用轮廓，是否在列表页直连该 toggle 待产品 / 后端确认。
- 关注列表：无独立列表请求、无关系表、无条目字段；待确认用户与企业是否同表、`followersCount / isFollowed` 计算口径、关注 toggle 为 POST toggle 还是 DELETE 变体、匿名 401 与可见性规则；字段留白不造投影。
- 目标收藏列表响应体未在网络摘要留存；条目字段以本机 DTO 为准。
- 悬空收藏口径：`total` 按收藏关系行计数，可见条目经资源解析后可能少于 `total`；该差异待目标列表证据复核（BE 记录 §2.3）。
- 未执行真实收藏 / 取消收藏 / 关注写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
