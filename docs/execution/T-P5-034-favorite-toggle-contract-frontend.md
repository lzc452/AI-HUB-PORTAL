# T-P5-034 收藏 toggle 往返契约核对前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P5-034 |
| record_id | `reczz28dTVtqHGz0` |
| 阶段 | P5 协作与密钥 |
| 状态 | 核对收藏 POST 往返契约与 `dashboard/stars` 读取投影；详情/列表/首页三形态乐观缓存补丁、在途读取取消、失败快照回滚、settled 失效重取；收藏数只映射 `favoriteCount`，不冒充评分/下载；未验证写分支不补 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `2a84de07c50b8829394b70987b38f611d34b3455`（T-P5-034 收藏 toggle 往返契约与投影后端基线；仅测试/证据，无生产源码改动）；对照 `portal.controller.ts` favorite/stars、`portal.service.ts`、`portal.repository.ts`、migration `portal_favorites` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；React Query 5.102.2；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：核对收藏按钮 toggle 往返（收藏 / 取消 / 状态读取）契约、详情/列表/首页三形态缓存补丁与失败回滚；对齐收藏数与已收藏字段投影；匿名与不存在资源边界。

本机裁决：

- 写端点与读端点契约本机已实现，前端本轮补齐三形态乐观补丁与回滚缺口，不改请求形状、不新增写端点。
- 收藏列表（`dashboard/stars`）不做乐观补丁，仅靠 onSettled 失效后重取对齐服务端；评论点赞、批量下载、收藏分页附加字段未验证，不补造。

## 2. 对照来源（只读）

- BE 往返契约（`portal.controller.ts` + `portal.service.ts` + `portal.repository.ts`）：
  - `POST /internal/portal/:resourceType/:resourceId/favorite`，类级 `@Authenticated()`；body `{active: boolean}`；资源不存在或非 `published` 抛 `PORTAL_RESOURCE_NOT_FOUND`。
  - 服务层返回 `{resourceId, resourceType, active}`；仓储 `setFavorite` 按 `(employee_id, resource_type, resource_id)` 幂等插入 / 删除，回传 `active`。
  - `GET /internal/portal/dashboard/stars`（登录态）：`listFavorites` 按当前员工过滤、创建时间倒序、分页，返回 `{items,total,page,pageSize}`。
  - 投影 `favorite_count → favoriteCount`、`is_favorited → isFavorited`；无独立评分 / 下载列。
- FE 既有封装（`src/apis/common.ts`）：`favoriteResource(type, id, active)` POST `/internal/portal/{type}/{id}/favorite`，body `JSON.stringify({active})`，返回 `{resourceType, resourceId, active}`；`mapPortalResource` 把 `favoriteCount → stars`、`isFavorited → isStarred`。
- FE 既有缺口（HEAD `useFavoriteMutation`）：快照只按 `value?.id === id` 匹配详情形态；列表缓存顶层 `items`、首页载荷顶层 `apps/skills/plugins/mcps` 无 id，从不乐观更新，要等 settled 重取。

## 3. 前端改动

### 3.1 三形态补丁工具（`src/utils/favorite.ts`，新增）

- `patchFavoriteCache(entry, type, id, active)`：按缓存形态分别打补丁，形态不匹配或不含该资源返回 `undefined`（跳过）。
  - 详情：`ResourceDetail { id, isStarred, stars }`，按 id 匹配。
  - 列表：`PageResult<ResourceSummary> { items: [] }`，map 命中条目。
  - 首页：`HomePayload { apps/skills/plugins/mcps: [] }`，按 `type` 选集合键 map 命中条目。
- `withFavorite`：置 `isStarred`，`stars` 取 `Math.max(0, … +1/-1)`；其余字段（`score`、`downloads`、tags、owner 等）展开保留，不改写评分与下载量。
- 工具仅依赖 `@/types` 类型，无运行时循环依赖。

### 3.2 收藏 mutation（`src/hooks/common.ts`）

- onMutate：先 `cancelQueries` 资源前缀 `["portal", type]` 与首页 `commonKeys.home`，避免旧响应覆盖乐观值；快照两类前缀下所有已定义缓存条目。
- 逐条套用 `patchFavoriteCache`，返回快照供回滚；补丁返回 `undefined` 的条目原样跳过。
- onError：按快照逐条 `setQueryData` 恢复，乐观值不落库。
- onSettled：失效资源前缀、`["portal", "dashboard"]` 与首页查询，对齐服务端。
- 键沿用 HEAD 内联数组与本地 `commonKeys`，不引入未提交的 keys 重构依赖。

### 3.3 模块导出（`src/utils/index.ts`）

- 追加 `export * from "@/utils/favorite";`；`resource-detail` 等其他并行未提交导出不入本轮。

### 3.4 未改动项

- `favoriteResource` 请求形状、`mapPortalResource` 字段映射、认证门槛、评论 / 版本 / 发布写链路未改动。
- 未新增评分、下载、投票、评论点赞或收藏分组字段；未接入审核端写动作封装。

## 4. 边界与禁区

- 收藏数（`stars`）仅为 `favoriteCount` 的前端展示别名，不与评分 `score`、下载量 `downloads` 互算；测试断言评分 / 下载量在 toggle 前后保持不动。
- 评论点赞 / voteCount、批量下载 / downloadCount、收藏列表附加分组字段：本机无证据，不补造字段或端点。
- 目标侧 slug 级 `/api/v1/skills/<slug>/star`、`/starred`：Portal 无此前缀与路由，不登记未捕获端点。
- 收藏列表（`dashboard/stars`）不做乐观补丁，仅 settled 失效重取；并发 toggle 下计数一致性待真实库验证。
- 本轮不执行真实收藏插入 / 删除，不改动既有其他员工收藏；离线环境无数据库。

## 5. 回归覆盖（`tests/portal-favorite-mutation.test.tsx`，9 例）

- 契约往返：请求体只上送 `active`；响应回读 `resourceId / resourceType / active`。
- 三形态乐观一致：详情 / 列表 / 首页同步置星与计数 +1；同列表其他资源不动；评分 `4.2`、下载量 `12` 不动。
- 取消收藏：计数 -1；未收藏项取消不产生负计数（clamp 0）。
- 在途取消：资源前缀与首页查询在 onMutate 阶段 `cancelQueries`。
- 失败回滚：三形态快照恢复原 `isStarred / stars`，乐观值不落库。
- settled 失效：资源前缀、dashboard overview、首页查询置为 invalidated。
- 无关写请求：仅一条 `/favorite` POST，不触发评论 / 版本 / 发布等其他写请求。
- 形态不匹配：null、无关对象、列表不含该资源时跳过补丁，不抛错。
- 游客门槛：匿名点击收藏先打开全局登录弹窗，不发出 `/favorite` 请求。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-034.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 25 文件 / 256 用例全部通过（含本轮新增 9 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：25 个测试文件 / 256 用例全部通过（033 基线 24 文件 247 用例，净增 1 文件 9 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 真实库唯一约束冲突下幂等插入 / 删除行为未回放；离线测试用 MSW 替身回传 `active`。
- 并发 toggle 下详情 / 列表 / 首页与收藏列表的计数一致性未在真实库验证。
- 前端三形态补丁与回滚已由隔离测试覆盖，未在浏览器端实跑；SSR / SEO、真实 PG 装配、`.env/.secrets/` 凭据未跑。
- 评论点赞、批量下载计数若进入门户需另立读模型，不得复用收藏计数；收藏列表分页附加字段待后端契约。
- 未执行真实写操作；`test:e2e` / `test:e2e:real` 未跑。
