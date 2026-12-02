# AI Hub Portal 代码审查报告

- **审查范围**：`src/` 全部 131 个 `.ts/.tsx` 文件（约 8,000 行）+ `tests/`
- **审查维度**：业务逻辑合理性 / 模块与职责边界 / 简洁性与可读性 / 交互体验 / 性能与并发
- **基线**：`tsc --noEmit` 通过、53 个测试通过、生产构建成功
- **结论**：发现 6 项高影响问题（其中 2 项 P0），已全部修复并补充回归测试；5 项中低优先级问题已修；3 项记录为遗留

---

## 一、问题清单总览

| # | 级别 | 维度 | 位置 | 问题 | 状态 |
|---|------|------|------|------|------|
| 1 | **P0** | 业务逻辑 | `hooks/common.ts` / `CommentsPage.tsx` | 非法 URL 参数导致列表页整页被错误页替换 | 已修 |
| 2 | **P0** | 性能/边界 | `apis/static-data.ts` | 聚合模块拖垮 lazy 路由代码分割 | 已修 |
| 3 | **P1** | 业务逻辑 | `hooks/common.ts` | 收藏乐观更新对列表/首页完全失效 | 已修 |
| 4 | **P1** | 性能 | `utils/common.ts` | `Intl` 格式器在列表渲染中反复实例化 | 已修 |
| 5 | **P1** | 并发 | `pages/home/HomePage.tsx` | 定时器未清理，卸载后调用 GSAP | 已修 |
| 6 | **P1** | 性能/交互 | `hooks/notifications.ts` | 通知双轮询 + 全量列表常驻拉取 | 已修 |
| 7 | P2 | 可读性 | `apis/*.ts` | 排序参数映射重复 4 次 | 已修 |
| 8 | P2 | 分层 | `apis/dashboard.ts` | apis 层反向依赖 UI 文案 | 已修 |
| 9 | P2 | 可读性 | `ResourceDetailView.tsx` | 4 处无校验类型断言 + 巨型单行 JSX | 已修 |
| 10 | P2 | 可读性 | `store/dashboard.ts` | 千字符单行对象字面量 | 已修 |
| 11 | P3 | 死代码 | `apis/openapi.ts` | `portalOpenApi` 从未使用 | ✅ 已删（含 barrel + 运行时依赖） |
| 12 | P3 | 可读性 | `PublishPage.tsx` | step 1–5 单行 JSX | ✅ 已拆 11 个组件，超长行归零 |
| 13 | P3 | 性能 | 构建产物 | 主包 823 kB 触发 Vite 警告 | 已修（根因已除，823→608 kB） |

---

## 二、P0 问题详述

### 1. 非法 URL 参数导致列表页整页被错误页替换

**位置**：`src/hooks/common.ts` `useListUrlState()`；`src/pages/dashboard/CommentsPage.tsx`

**原因**：两处都用 `schema.parse()` 直接消费 `location.search`，而这些 schema 含
`z.coerce.number().int().positive()`。实测确认以下输入全部抛 `ZodError`：

```
page=0     => THROWS ZodError
page=abc   => THROWS ZodError
page=-3    => THROWS ZodError
pageSize=1000 => THROWS ZodError
```

关键在于**解析发生在渲染期**。虽然 `src/router/index.tsx` 在根级挂了
`errorElement: <RouteErrorPage />`（`apps.tsx` / `skills.tsx` / `source.tsx` /
`dashboard.tsx` / `docs.tsx` 自身均未挂，靠父级兜住），不会真正白屏，但一个手工分享的
`?page=0` 链接会让整个列表页被整块替换成错误页 + 刷新按钮，而不是安静地降级到第一页 ——
用户视角与白屏几乎无区别。

**修复**：URL 参数解析改为「只归一化、不抛错」，非法值一律回落默认值：

```ts
// src/schemas/common.ts
/** 可被 URL 覆盖的分页参数：非法/越界时回落到 fallback，而不是抛错。 */
const pageNumber = (fallback: number) => z.coerce.number().int().min(1).catch(fallback);

export const listQuerySchema = z.object({
  // zod 4 中 .catch(undefined) 不通过类型检查，可选字段需写 .optional().catch(undefined)
  q: z.string().trim().max(100).optional().catch(undefined),
  sortBy: z.enum(["score", "downloads", "updatedAt"]).catch("score"),
  page: pageNumber(1),
  pageSize: pageSizeNumber(20),
});
```

同时抽出 `parseListQueryParams` / `parseDashboardCommentsParams`，消除两个页面重复的
`params.get(...) || undefined` 取值样板。

> 约定已写入 `AGENTS.md`：URL 解析只做归一化，用户输入校验交给各自的业务 schema。

### 2. lazy HomePage 的代码分割被 eager 模块拖垮

**位置**：`src/apis/static-data.ts`（625 行，被 41 个文件引用）

**原因**：`static-data.ts` 是个「静态数据大杂烩」，同时装着首页展示配置与首屏必需数据：

- `homeHeroTitle` / `homeMarqueeItems` / `homeAccordionSlices` / `homeTypeCards` —— **只被 lazy 的 `HomePage` 使用**
- `copy` / `portalNavItems` / `statusTone` 等 —— 首屏必需

由于 `PortalHeader`、`StatePanel`、`Pagination` 等 **eager** 模块都 `import { copy } from "@/apis/static-data"`，
打包器必须把整个模块纳入首屏主包 —— 连带把首页全部文案和 12 个 lucide 图标一起打进去，
`router/index.tsx` 里的 `lazy(() => import("@/pages/home/HomePage"))` 因此形同虚设。

**修复**：按「只被 lazy 路由使用」这一边界拆出 `src/apis/home-content.ts`，
并清理 `static-data.ts` 中 12 个已失效的图标 import（`Bookmark`/`Building2`/`Globe2`/`KeyRound`/
`Network`/`PackageOpen`/`PlugZap`/`ScrollText`/`ShieldCheck`/`Trophy`/`Users`/`Wand2`）。

**验证**（build 后 grep 首页专属文案，确认只落在 HomePage chunk）：

| 文案 | `index-*.js`（首屏） | `HomePage-*.js` |
|------|---------------------|-----------------|
| App Hunt 每周榜单 | 0 | 1 |
| 统一安全扫描 | 0 | 1 |
| 把企业工具带进 AI 工作流 | 0 | 1 |

> 约定已写入 `AGENTS.md`：只被 lazy 路由使用的展示配置不得放进被 eager 模块引用的聚合模块。

---

## 三、P1 问题详述

### 3. 收藏乐观更新对列表与首页完全失效

**位置**：`src/hooks/common.ts` `useFavoriteMutation`

**原因**：乐观更新用 `value?.id === id` 匹配缓存，但同一资源在缓存里有**三种形态**：

| 缓存 | 键 | 顶层结构 | 有 `id` 吗 |
|------|-----|---------|-----------|
| 详情 | `["portal", type, "detail", …]` | `ResourceDetail` | ✅ |
| 列表 | `["portal", type, "list", query]` | `PageResult` → `{ items: [...] }` | ❌ |
| 首页 | `["portal", "common", "home"]` | `{ apps/skills/plugins/mcps: [...] }` | ❌ |

两个后果：
1. 列表与首页缓存永远匹配不上，用户点收藏后要等 `onSettled` 重新拉取才看到变化（点击反馈延迟明显）；
2. `commonKeys.home` 根本不在 `["portal", type]` 前缀扫描范围内，连失效前的乐观更新都覆盖不到。

**修复**：新增 `src/utils/favorite.ts`，按缓存形态分别打补丁：

```ts
export function patchFavoriteCache(entry: unknown, type: ResourceType, id: string, active: boolean): unknown {
  return patchDetail(entry, id, active) ?? patchList(entry, id, active) ?? patchHome(entry, type, id, active);
}
```

`onMutate` 同时快照详情 + 列表 + 首页，失败时统一回滚。已补两个回归用例（乐观更新覆盖三形态 / 失败回滚）。

### 4. `Intl` 格式器在列表渲染中反复实例化

**位置**：`src/utils/common.ts`

**原因**：`formatCompactNumber` / `formatDate` 内部直接 `new Intl.NumberFormat(...)`。
`Intl` 构造需要解析 locale 与选项，成本远高于 `.format()` 本身，而**列表页每张卡片都会调用 1–2 次**。

**修复**：提升为模块级单例，构造只发生一次。

### 5. 定时器泄漏，卸载后调用 GSAP

**位置**：`src/pages/home/HomePage.tsx` `hoverTimer`

**原因**：手风琴卡片 `hover:flex-grow` 会改变布局进而影响 ScrollTrigger 触发点，所以悬停后延迟
800ms 调 `ScrollTrigger.refresh()`。但该 `setTimeout` **从未在组件卸载时清理**，
路由切走后仍可能对已销毁的 GSAP 上下文调用 `refresh()`。

**修复**：补 `useEffect` 清理函数。

### 6. 通知双轮询 + 全量列表常驻拉取

**位置**：`src/hooks/notifications.ts`、`src/components/common/PortalHeader.tsx`

**原因**：未读数（summary）与通知列表（list）**各自 30s 轮询**，且列表常驻启用。
头部实际只需要未读数显示角标 + 下拉里 5 条未读，却为这 5 条提示持续拉取全量列表。

**修复**：
- 列表改为按需拉取：`usePortalNotificationsList(open)` —— 下拉展开时才启用，`staleTime` 30s
- 未读数保留轮询（无推送通道，轮询是唯一实时手段），但加 `refetchIntervalInBackground: false`，页面切后台时暂停
- 下拉补 loading 态，避免展开瞬间闪「暂无新通知」

---

## 四、P2 问题详述

### 7. 排序参数映射重复 4 次

`sortBy → 接口参数` 的同一段三元表达式（`updatedAt → latest`、`downloads → score`）在
`apis/apps.ts`、`apis/skills.ts`、`apis/source.ts`（plugins + mcps）**重复 4 次**。
契约一旦调整需改 4 处，且极易漏改。

**修复**：收敛为 `apis/common.ts` 的映射表 + 统一列表请求函数：

```ts
const portalSortByParam = {
  score: "score", downloads: "score", updatedAt: "latest",
} as const satisfies Record<NonNullable<ListQuery["sortBy"]>, string>;

/** 四类资源的列表页都是 PageResult<T>，因此只用一个元素类型参数。 */
export async function fetchResourceList<TItem>(
  path: string, query: ListQuery, mapItem: (item: PortalResourceItemDto) => TItem,
): Promise<PageResult<TItem>> { /* 拼查询串 + 匿名重试 + DTO 映射 */ }
```

四个 `listXxx` 函数各自从 3 行缩到 1 行。

### 8. apis 层反向依赖 UI 文案

`apis/dashboard.ts` 的 `publishErrorGuidance` 引用了 `copy.publish.failedToast` —— 让数据层依赖表现层文案，
文案调整会牵动 API 模块。**修复**：在 apis 内就地定义兜底文案常量。

### 9. 无运行时校验的类型断言 + 巨型单行 JSX

`ResourceDetailView.tsx` 中 `Install` 用连续 4 个 `detail as SkillDetail` 断言。
`ResourceDetail` 并不是判别联合（`type` 只是普通 `ResourceType` 字段），
**断言不做任何运行时校验**，字段缺失时会静默变成 `undefined` 并渲染成空内容。

**修复**：新增 `src/utils/resource-detail.ts` 类型守卫（`asSkillDetail` / `asMcpDetail` / …），
并把主组件拆出 `DetailPanel`（页签分发）/ `DetailSidebar`（侧栏卡片），巨型单行 JSX 展开为多行。

### 10. 单行对象字面量

`store/dashboard.ts` 的 `emptyApplicationDraft` 是单行约 700 字符的对象字面量，
新增字段时极易出错。**修复**：按 `ApplicationDraft` 契约分组展开为多行。

---

## 五、验证结果

| 闸口 | 命令 | 结果 |
|------|------|------|
| 类型检查 | `npx tsc --noEmit` | ✅ exit 0 |
| Lint + 样式架构 | `npm run lint` | ✅ 0 error（5 个既存 react-refresh warning，非本次引入） |
| 单元测试 | `npx vitest run` | ✅ **55 passed** / 2 files（累计新增 5 个回归用例） |
| 生产构建 | `npm run build` | ✅ 成功，主包 **608.37 kB**（gzip 190.26 kB，根因修复后 -26%），**无 circular chunk 警告**，产出三处 Sites 必需产物 |
| Sites 打包 | `npm run test:sites` | ✅ 4 passed |

新增回归用例：
1. 收藏切换同时乐观更新**详情 + 列表 + 首页**三类缓存，且不影响同列表其他资源
2. 收藏失败时回滚乐观值
3. 非法 URL 参数（`page=0/abc/-3`、`pageSize=1000`、`sortBy=bogus`、超长 `q`）不抛错且回落默认值
4. queryKey 字面量只在 `@/hooks/keys` 定义一次（源码扫描守卫，已做注入验证）
5. session 失效路径复用 `commonKeys.actor` 同一引用而非复制字面量

---

## 六、遗留问题（建议后续处理）

以下每一项都在本轮用grep / 构建产物**现场核实过**，不是凭印象罗列。

### 6.1 建议直接修（低风险、收益明确）—— ✅ 已于本轮修复

| # | 位置 | 现象 | 影响 | 处理 |
|---|------|------|------|------|
| 14 | `src/components/common/ResourceListView.tsx:59` | `className="mt-2 text-l leading-relaxed text-muted-foreground"` —— `text-l` **不是有效 Tailwind utility** | 已在构建产物 CSS 中核实：只有 `.text-left`/`.text-lg`，无 `.text-l` 规则 → 该段落字号完全失效，退回浏览器默认继承。`scripts/check-style-architecture.mjs` 只查旧 BEM 前缀 / JSX `style` / 目录约束，捕获不到无效 utility | ✅ 改为 `text-sm`；重建后 CSS 中出现 `.text-sm{font-size:var(--text-sm);…}`，chunk 内已无 `text-l` |
| 15 | `src/apis/session.ts:15` vs `src/hooks/common.ts:9` | `ACTOR_QUERY_KEY = ["portal","common","actor"]` 与 `commonKeys.actor` **字面量重复**，仅靠注释「保持一致」约束 | 一旦 `commonKeys.actor` 改名，session 侧静默失效：401 后 actor 缓存不失效，UI 冻结在登录态（且不会有任何报错） | ✅ 新建 `src/hooks/keys.ts` 作为唯一来源（详见下方专项） |

#### #15 的处理方案与关键决策

修复过程中发现两个原审查未覆盖的**同源问题**，一并解决才算修彻底：

**关键约束**：`hooks/*` 全部 import `@/apis`，若 `apis/session.ts` 引用 `@/hooks/common` 的 key，
会形成 `hooks → apis → hooks` 循环依赖。因此 key 必须放在**零运行时依赖**的独立模块，
各 hooks 文件 re-export 自己的 key 对象以保持既有深路径导入可用。

```ts
// src/hooks/keys.ts（新建，仅 import type，运行时依赖为空）
export const commonKeys = { actor: ["portal","common","actor"] as const, /* … */ };
export const dashboardKeys = {
  all: ["portal", "dashboard"] as const,          // ① 命名空间前缀
  commentsRoot: ["portal", "dashboard", "comments"] as const,
  /* … */
};
export const resourceKeys = {
  root: (type: ResourceType) => ["portal", type] as const,   // ② 动态前缀
};
```

**同源问题 1 —— 静态前缀重复**：`["portal","dashboard"]` 出现 **3 处**（`auth.ts` / `common.ts` ×2），
`["portal","app"]` 1 处。抽出 `dashboardKeys.all` 与复用 `appKeys.all`。

**同源问题 2 —— 动态前缀重复**：`["portal", type]` / `["portal", draft.type]` 出现 **4 处**
（`common.ts` ×3 / `dashboard.ts`）。抽出 `resourceKeys.root(type)` 工厂函数。

**改动清单**：`src/hooks/keys.ts`（新建）、`apis/session.ts`、`hooks/{common,apps,skills,source,docs,dashboard,auth,notifications}.ts`。

**防回归**：`tests/portal.test.tsx` 新增 2 个守卫用例
1. 遍历 `src/` 全部 `.ts/.tsx`，断言除 `hooks/keys.ts` 外**无任何文件**出现
   `= ["portal", …]` / `() => ["portal", …]` / `queryKey: ["portal", …]` 字面量
2. 断言 `apis/session.ts` 引用 `@/hooks/keys` 且不含 `["portal","common","actor"]` 字面量

> 守卫用例的有效性已实测：向 `apis/session.ts` 临时注入 `const INJECTED = ["portal","common","actor"]` 后，
> 用例 1 如期失败并精确报出 `expected [ 'apis/session.ts' ] to deeply equal []`；随后已完整还原并复跑闸口。

### 6.2 需要你决策

| # | 位置 | 现象 | 我的判断 |
|---|------|------|---------|
| 11 | ~~`src/apis/openapi.ts` 的 `portalOpenApi`~~ | ~~全仓零调用方；`generated/portal.ts` 仅 1 个 path~~ | ✅ **已删**（用户决策）：删文件 + 删 `apis/index.ts` 的 barrel re-export + 移除 `openapi-fetch` 运行时依赖，主包再省 6.6 kB。**保留 `generated/portal.ts`** 作为 `generate:api` 脚本的输出锚点（纯类型零体积），并改写注释为「契约快照」 |
| 16 | `src/apis/dashboard.ts` 的 5 个导出 | `approvePublish` / `requestChangesPublish` / `publishLegacy` / `withdrawPublish` / `getApplicationUpload` 在 `src/` 内引用数均为 0 | ✅ **已处理**（用户决策：保留并加注释）：`API-INTEGRATION-REPORT.md` 明确标注「契约已实现（无 UI 消费）」，是有意预留的契约层。已补**区块级**注释说明「为何零调用方不是死代码」+ 3 条保留理由 + 1 条删除条件，并逐个补齐 JSDoc 语义 |

### 6.3 结构性问题（工作量较大）

| # | 位置 | 现象 | 建议动作 |
|---|------|------|---------|
| 12 | ~~`src/pages/dashboard/PublishPage.tsx`~~ | ~~23 行超 200 字符，line 180–188 连续 9 行最长 2704 字符~~ | ✅ **已修**：拆成 11 个组件（每 step 一个 + 进度条/类型选择/错误横幅/操作条/离开守卫），**超长行 23 → 0**，文件 281 → 910 行 |
| 13 | 构建体积 |~~主包 `index-*.js` **823.22 kB**（gzip 251.46 kB）触发 Vite >500 kB 警告~~ | ✅ **根因已修**：主包降至 **602.54 kB**（gzip 188.62 kB，-26.9%；其中删 `openapi-fetch` 再省 6.6 kB）；剩余体积为真实首屏依赖，`manualChunks` 经实测**主动不采用**，详见下方专项 |
| 17 | ~~超长行分布（`awk` 统计全 src）~~ | ~~`fixtures.ts` 28、`dashboard.ts` 13、`AppsHuntPage` 9、`navigation-menu.tsx` 5、`common.ts` 5、`ResourceDetailView.tsx` 5 行~~ | ✅ **业务代码已全清零**：`awk 'length($0)>200'` 对除 `components/ui/*` 与 `apis/fixtures.ts` 外的全部 src 返回空。155 → 0，共 62 个文件；容器 class 收敛为 `PAGE_CONTAINER` / `SECTION_CONTAINER` 两个常量 |
| 18 | ~~`src/components/common/ResourceCodeViewer.tsx:59`~~ | ~~`window.setTimeout(() => setCopied(false), 1800)` 未保存句柄、未在卸载时清理~~ | ✅ 已修：改用 `copiedTimer` ref + `useEffect` 清理，连点时复用同一句柄 |

#### #13 的根因、验证与 `manualChunks` 否决依据

**我最初的判断是错的。** 看到 `ResourceCodeViewer` 被 `src/components/common/index.ts` barrel 导出，我第一反应是「barrel 把它带进首屏依赖图」。实测发现**不是**：barrel 移除后重建，主包纹丝不动（824.22 kB）。引用链本来就干净，唯一消费方 `ResourceDetailView` 走的是直接路径导入。

**真正的根因是模块顶层副作用。** `ResourceCodeViewer.tsx` 顶层有 6 行：

```tsx
SyntaxHighlighter.registerLanguage("bash", bash);        // ×6
```

`registerLanguage` 是**调用**而非声明，Rollup 判定该模块存在顶层副作用 → 整个模块不可 tree-shake → `react-arborist` / `react-dnd` / `react-window` / `react-syntax-highlighter` / `refractor` 整套代码查看器技术栈（约 216 kB）被拽进首屏主包。

**对照实验（唯一可靠的证伪手段）**：把 6 行移进惰性函数 `registerLanguages()`，在组件内用 `useMemo(registerLanguages, [])` 调用（必须用 `useMemo` 而非 `useState`——后者会拿返回值当状态值；且 `useMemo` 在挂载时先于首帧 `SyntaxHighlighter` 执行，不会闪一帧纯文本）。重建结果：

| chunk | 修复前 | 修复后 |
|---|---|---|
| `index-*.js`（主包） | **824.22 kB** | **608.37 kB**（-215.85 kB / **-26.2%**） |
| `ResourceDetailView-*.js` | 15 kB | **230.12 kB** |

再用 sourcemap VLQ 解码按 `node_modules/<pkg>` 归因：主包中代码查看器技术栈的 module 数从 **163/392（41.6%）降到 0/197（0.0%）** —— 整套依赖完整落回详情页 lazy chunk。

**顺带移除 barrel 导出**（`src/components/common/index.ts`），保留为防御性隔离，消费方改走 `@/components/common/ResourceCodeViewer` 直连。

**`manualChunks` 实测与否决理由。** 原建议是配vendor 分包，我实做了两组方案，**主动否决**：

| 方案 | 主包 | circular chunk 警告 | 结论 |
|---|---|---|---|
| 不拆（现状） | 824 kB | 0条 | 修复副作用后 608 kB，**1 条警告** |
| 6 组（react/router/query/radix/markdown/viewer） | 83 kB | **3 条**：`vendor-misc ↔ vendor-markdown`、`vendor-utils ↔ vendor-viewer`、`vendor-markdown → vendor-utils → vendor-viewer → vendor-markdown` | 净负债 |
| 2 组（vendor-core / vendor-lazy） | 83 kB | **1 条**：`vendor-lazy ↔ vendor-core`；且 `vendor-core` 本身 **654.36 kB**，**依然超500 kB 阈值** | 净负债 |

根因是这些库**深度互依**：`refractor` 依赖 `hast`/`micromark`，而后者又共享 `@babel/runtime`/`tslib` 等 helper，硬拆到不同 chunk 必然成环。而且 2 组方案下警告并未消除，只是从主包搬到了 `vendor-core` —— **用户看到的黄色警告一模一样**。

结论已写入 `vite.config.ts` 的注释，**保留记录以免后续重复试错**。剩余 608 kB 是 react-dom + router + query + radix + zod 等真实首屏必需依赖，要继续降只能从业务侧下手（换轻量 markdown 渲染器、radix 按需替换），不属于本轮范围。

### 6.4 已核实无需处理（避免误判）

- **`any` 类型**：`src/` 内 `: any` / `as any` 命中 **0 处**
- **`console.*` 残留**：命中 **0 处**
- **`TODO` / `FIXME` / `HACK`**：命中 **0 处**
- **`eslint-disable`**：命中 **0 处**（5 个 react-refresh warning 全部可通过改导出结构消除，但都是 `src/components/ui/` 下的 shadcn primitives，改造收益低于维护成本，建议保持）
- **`src/apis/fixtures.ts` 是否污染主包**：`dist/client/assets/index-*.js` 中 `fixture` 命中 **0 次**，dev-only 数据已被正确 tree-shake
- ~~**`StackCard` 的 sticky + reduced-motion**~~：~~移动端实际观感仍建议真机过一遍~~ → ✅ **已修**。原实现 `sticky top-[84px] -mt-12` 在窄屏上负边距让相邻卡片压住正文，且 `top-84px` 是按桌面 header 61px 算的。现改为 `md:` 变体（移动端常规流式 + 容器 `gap-4`），GSAP 堆叠动画用嵌套 `mm.add("(min-width: 768px)")` 门控。**reduced-motion 已核实无需额外兜底** —— GSAP 全部动画（含 `.eye-pupil` 无限循环）都包在 `mm.add("(prefers-reduced-motion: no-preference)")` 内，动效敏感用户根本不会执行，`styles/index.css:134` 的 CSS 兜底只管 `animation-*`/`transition-*` 已足够
- **首页图片懒加载**：`HomePage.tsx` 的 3 张 `picsum.photos` 占位图，2 张已带 `loading="lazy"`，Hero 图按设计用 `loading="eager"` + `aria-hidden` —— 合理

## 七、模块边界小结

现状分层基本合理（`apis` → `hooks` → `components` → `pages`），本轮修正了三处边界问题：

- **表现层数据下沉**：`home-content.ts` 拆出，避免 lazy 数据污染首屏包（P0-2）
- **数据层上浮文案**：`publishErrorGuidance` 解除对 `copy` 的依赖（P2-8）
- **跨形态缓存逻辑内聚**：收藏的缓存补丁从 hook 内联逻辑抽为 `utils/favorite.ts`，可单测、可复用

---

## 八、复查方法论（供后续 review 复用）

本轮所有结论都基于现场核实，而非阅读印象。有效手段：

| 手段 | 用途 | 本轮实例 |
|------|------|---------|
| 在 `dist/client/assets/*.js` 里 `grep` 目标文案 | 验证代码分割是否真的生效 | 确认首页专属文案只出现在 `HomePage-*.js`，`index-*.js` 命中 0 |
| 在构建产物 CSS 里 `grep` utility 类名 | 验证 Tailwind 类是否有效 | `text-l` 在 `index-Driz8BE7.css` 中**无对应规则**，坐实是笔误 |
| 对 schema 写一次性脚本实测非法输入 | 避免「看着会抛」的假设 | `page=0/abc/-3`、`pageSize=1000` 全部实测 `THROWS ZodError` |
| `grep` 符号在 `src/` 的引用数（排除定义行） | 判断死代码 | `approvePublish` 等 5 个函数外部引用均为 0 |
| `grep -rn '"portal"'` 交叉比对 queryKey 字面量 | 发现重复定义 | `ACTOR_QUERY_KEY` 与 `commonKeys.actor` 双份字面量 |
| `awk 'length($0)>200'` 统计超长行分布 | 定位可读性热点而非凭印象 | 定位 `PublishPage.tsx` 23 行、`fixtures.ts` 28 行 |
| 对全 src 反向扫描（`any` / `console` / `TODO` / `eslint-disable`） | 证明「无问题」而非「未检查」 | 四项全部命中 0 处，写入 6.4 节 |
| **改动前后做对照实验**（而非只改一次看结果） | 排除「修好了 A 但根因其实是 B」 | barrel 移除后主包纹丝不动 → 推翻自己的假设，才定位到顶层 `registerLanguage` 副作用 |
| **解 sourcemap VLQ 解码，按 `node_modules/<pkg>` 归因** | 回答「这 216 kB 到底由谁组成」 | 主包中查看器技术栈 module 数 163/392 → 0/197，坐实完整落回 lazy chunk |
| **审查构建配置类建议时，先实做再决定采纳** | 避免"看起来能优化"实为净负债 | `manualChunks` 两组方案均实测，主包虽降到 83 kB 但引入 circular chunk 且阈值警告未消除 → 否决并把依据写进配置注释 |
| **HEAD vs 工作区的 token / 文案多重集比对** | 证明「长行拆分」没丢东西，而不是靠肉眼看 diff | 抓出 `LoginDialog` 丢失钉钉按钮的 `pending ? <Spinner/> : <ShieldCheck/>` 分支，已补回 |
| 扫**所有字符串字面量**再切 token（而非只匹配 `class="..."`） | 避免 Tailwind 任意值（含 `()`、`,`）导致漏判 | 第一版脚本把 45 个文件误报为「丢类名」，全是假阳性；改写后差异收敛到个位数 |

> **一条通用教训**：**别相信"我改了某处所以体积/性能变了"的直觉，先量后改。** 本轮两次被自己的假设误导（barrel 引入依赖图、插件式改 `build` 配置），都是靠对照实验 + 产物归因才纠正。

> **另一条教训（长行治理特有）**：**合并重复结构时最容易丢的是分支内的条件渲染。** `LoginDialog` 把两个等待态合并成共享 `AuthNotice` 后，spinner 字面量从 4 处降到 3 处 —— 数字对不上，逐个核对才发现钉钉按钮上的图标切换被漏掉。凡是拆组件后有「计数对不上」的感觉，就一定要逐分支核对 HEAD，不能靠「看起来等价」放过。

---

## 九、长行治理专项（#17 收尾）

### 9.1 最终数据

| 指标 | 治理前 | 治理后 |
|---|---:|---:|
| 业务代码超 200 字符行数 | 155 | **0** |
| 涉及文件数 | 45 | 0 |
| 最长单行 | 2231 字符（`ResourceDetailView` 的 `Comments`） | — |
| 主包 `index-*.js` | 601.72 kB | 602.54 kB（+0.8，见下） |

**排除项**（不纳入治理，理由已写入 `AGENTS.md`）：`src/components/ui/*` 是 shadcn primitives（跟随上游）、`src/apis/fixtures.ts` 是 dev-only 表格式数据、`src/apis/generated/*` 是生成产物。

主包 +0.8 kB 来自新增的 `src/store/display-store.ts`（`apps` / `skills` 两个 store 的 persist 配置收敛成工厂），换来 2 处重复消除，属净收益。

### 9.2 拆分手法归类

| 手法 | 适用场景 | 实例 |
|---|---|---|
| 抽模块级 class 常量 + `.join(" ")` | 超长 Tailwind class 串 | `PortalHeader` 的 `NAV_*_CLASS`、`ResourceCodeViewer` 的 `*_CLASS` |
| 按区域拆具名子组件 | 巨型单行 return（1200~2200 字符） | `DepartmentZonePage`、`SettingPage`、`ContentPageView`、`DashboardLayout` |
| 抽状态子组件 | 多层嵌套三元（4 层以上） | `StatePanel` 三态合一、`LoginDialog` 四层三元拆 4 组件 |
| 提 path / Set 常量 | `apis` 层重复的 URL 模板与错误码数组 | `dashboard.ts` 的 `publishPath`、`EDIT_REQUIRED_CODES` |
| 抽结构体工厂 | 重复的对象字面量 | `dashboard.ts` 的 `fixtureResource`、`apis/common.ts` 的 `FIXTURE_ACTOR` |

### 9.3 并行改同仓库的教训

派两个子代理并行改不同文件集时，其中一个报告「有并发进程正在改本仓库」。**并行 Edit 同一文件会静默丢改动** —— 有一批 Edit 被应用后又被另一批覆盖，最终文件里出现了「常量已定义但引用没换掉」的中间态（`TRIPLE_GRID_CLASS` 未定义就是这么来的）。

应对：子代理改完后**必须由主代理串行复跑 `tsc` + `lint`**，不能直接采信子代理的自报结果；且子代理之间不应触碰同一文件。
