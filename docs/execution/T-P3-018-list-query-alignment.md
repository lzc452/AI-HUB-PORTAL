# T-P3-018 前端列表查询参数与接口契约对齐

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-018 |
| record_id | `reczz28dTVlnAcuq` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 列表搜索 / 排序 / 分页 / 视图切换对齐就位；来源、API Key、native 分类维度无证据不接线 |
| 分支 | `feature-doubao-work-develop` |
| 后端契约提交 | PLATFORM `b5ec83785de0a28a6166e0f4eb50f7321e35f45c` |
| 环境 | 1399-IT-100158；Node v22.23.2；后端运行时 / 真实联调未验证 |

## 1. 操作目标

对齐技能及资源列表页的 URL 查询参数与本机门户后端契约：搜索词、分类、排序合法值、分页与列表 / 卡片视图切换；非法参数在前端归一化回落默认值，不抛错、不白屏。无列证据的维度（来源 `source`、API Key 筛选、native 资源分类）不生成实际请求，也不伪造控件。

## 2. 对照来源（只读）

- 后端契约：PLATFORM 仓提交 `b5ec83785de0a28a6166e0f4eb50f7321e35f45c`（`portal.dto.ts` / `portal.types.ts` / `portal.repository.ts`）。
- 目标证据：REA n0_smoke bodies（`/api/skills?page=1&pageSize=24&sortBy=score&order=desc`；`/api/v1/plugins?page=1&pageSize=12&sort=stars`）。
- 本机现状：`src/pages/skills/SkillsPage.tsx`、`src/pages/apps/AppsPage.tsx`、`src/pages/source/{PluginsPage,McpsPage}.tsx`、`src/components/common/ResourceListView.tsx`、`src/components/common/{ExpandableSearch,Pagination}.tsx`、`src/hooks/common.ts`（`useListUrlState`）、`src/schemas/common.ts`、`src/apis/{common,apps,skills,source,fixtures}.ts`、`src/types/common.ts`。

## 3. 后端契约要点（b5ec8378）

| 参数 | 后端行为 | 前端处置 |
|---|---|---|
| `q` | 关键词；旧 `query` 为兼容别名，`q` 优先 | 前端发送 `q`；URL 解析兼容旧 `query` 别名 |
| `category` | **仅 app 列表生效**；skill/plugin/mcp 读模型无分类列，忽略该参数 | 分类选择器只在 app 页渲染；native 页面不拉取分类目录、不传分类参数 |
| `sortBy` | 白名单 `score / updated_at / stars / downloads / installs / latest / name`；其余值返回 400 | schema 枚举对齐白名单；白名单外值（含 `trending` / `newest`）回落 `score`，不透传 |
| `page` | 默认 1；非法 / 越界回落 1 | schema 归一化回落 1 |
| `pageSize` | 默认 20，上限 100；非法 / 越界回落默认 | schema 上限 100，默认 24（对齐目标观察页大小） |
| `trending` / `newest` | 后端 400 | 前端不生成这两个排序值；旧链接携带时回落 `score` |

### 3.1 排序语义（后端在读模型内归一）

- `stars` / `downloads` / `installs` 无独立计数列，后端落到收藏分排序；`updated_at` / `latest` 按更新时间降序；`name` 按名称升序；`score` 为默认精选分。
- 前端列表页可见排序选项仅：精选 `score`、下载量 `downloads`、最近上新 `updated_at`；其余白名单值保留在类型与 schema 内供后续接入，不在 UI 铺开。

## 4. 前端对齐落地

| 链路 | 变更 |
|---|---|
| 类型 | `ListQuery.sortBy` 改为 `ListSortBy` 白名单联合类型（`src/types/common.ts`） |
| schema | 排序枚举对齐白名单并回落 `score`；`page` 回落 1、`pageSize` 默认 24 / 上限 100；`q` 兼容旧 `query` 别名（`src/schemas/common.ts`） |
| URL 状态 | `useListUrlState` 经 `parseListQueryParams` 归一化，渲染期不抛 ZodError（`src/hooks/common.ts`） |
| 请求构造 | 列表查询串发送 `q` / `category` / `sortBy` / `page` / `pageSize`；不再发送旧 `query` 参数；排序值透传白名单，前端不做旧 `updatedAt→latest`、`downloads→score` 掩码 |
| 列表视图 | `ResourceListView` 新增 `categorySupported` 开关；分类选择器仅在开启且有分类项时渲染；排序取值按 `ListSortBy` 断言 |
| 页面接线 | `AppsPage` 开启分类；`SkillsPage` / `PluginsPage` / `McpsPage` 移除分类目录拉取与分类控件 |
| fixture | `fixtureList` 排序分支对齐 `updated_at` / `latest`，默认页大小 24 |
| 视图切换 | 列表 / 卡片视图沿用本地 store 持久化，`data-view` 标识随 `display` 切换 |

## 5. 证据缺口（不补、不造请求）

| 维度 | 证据状态 | 处置 |
|---|---|---|
| 来源 `source` 筛选 | 本机四类读模型均无来源列；后端未实现来源查询 | 列表不渲染来源按钮、不生成 `source` 请求参数 |
| API Key 筛选 | 目标可见「不限 API Key」控件，本机无对应列证据，请求未实测 | 不注册该控件，不生成相关请求 |
| native 分类 | skill / plugin / mcp 表无分类列 | 三页不渲染分类选择器；不得声称分类已服务端过滤 |
| 滚动加载 / 深组合 | 目标为滚动分页；本机为页码分页，深组合（搜索+分类+排序+翻页）行为未联调 | 不实现无限滚动；深组合待联调登记 |

## 6. 回归覆盖（`tests/portal-list-query.test.tsx`）

- 白名单排序值原样通过；`trending` / `newest` / 非法值回落 `score`。
- `q` 优先于旧 `query` 别名；非法页码 / 页大小回落默认值；分类去空白、超长回落 undefined。
- 列表请求发出 `q` / `category` / `sortBy=updated_at` / `page=2` / `pageSize=24`，不带旧 `query` 参数。
- native 视图不渲染分类选择器，也不出现来源 / API Key 控件；app 视图渲染分类选择器，空态保留「清除筛选」。
- 列表 / 卡片视图切换写入 `data-view`。

## 7. 验收对照

| 验收项 | 状态 |
|---|---|
| 搜索词进列表请求（`q`） | ✅ |
| 24 条 / 页口径；`page=2` 分页参数 | ✅ schema 默认 24；分页组件按页码切换 |
| 排序合法值枚举；非法回落 | ✅ |
| 列表 / 卡片视图切换 | ✅ |
| 分类 / 来源 / API Key 控件按证据 | ✅ 仅 app 分类；来源、API Key 不接线 |
| 非法参数默认回落、不白屏 | ✅ schema catch 回落 |
| 深组合 / 滚动分页 | ⚠️ 未验证，不虚构 |

## 8. 门禁结果（工作树实测）

- `node docs/execution/tools/check-T-P3-018.mjs` → 退出 0 PASS
- `npm run typecheck` → 退出 0
- `npm test`（vitest run）→ 退出 0，9 个测试文件 96 用例通过（新增 7 例）
- `npm run test:sites` → 退出 0，5/5 通过
- `npm run build` → 退出 0
- `npm run lint` → 退出 1 为基线既有：eslint 0 error / 5 warning（均 `src/components/ui/*` react-refresh），styles 失败为既有内联 style；无新增问题

## 9. 未验证项

后端运行时鉴权 / 委托 / 审计落库；真实联调与 DB 背靠背；搜索匹配口径；分类目录与 app 分类标签对齐；排序在真实数据上的归一结果；滚动加载口径；E2E。
