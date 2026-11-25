# T-P2-009 文档统一内容渲染与页面语义审计（前端核对切片）

| 项 | 值 |
|---|---|
| 任务编号 | T-P2-009（委派切片：文档/帮助/发布指南/版本记录统一内容渲染与页面语义） |
| 关联 record_id | `reczz28dTVrBDZJJ`（T-P3-026 使用指南文档结构与章节锚点）、`reczz28dTVrBDXOP`（T-P3-029 验签文档 / about·updates 占位） |
| 编号偏差 | 计划台账中 `T-P2-009`（`reczz28dTVjCPzDN`）为游客动作登录弹窗与路由守卫任务，属 P2 认证权限、G-01 受控只读；与本轮委派正文的文档渲染范围不同。守卫模块本轮未触碰，见 §5 |
| 阶段 | P2 切片；对应 P3 文档条目的前端核对子项 |
| 分支 | `feature-doubao-work-develop` |
| 环境 | 1399-IT-100158；Node v22.23.2；runtime / 真实联调未验证 |

## 1. 操作目标

定位 `MarkdownContent`、`DetailTabs`、`ContentPageView` 等共用组件，核对锚点、链接、空态与不支持预览格式的下载回退；只修证据明确的缺口，不虚构第三方文档内容，不扩大视觉重构。本轮以源码现状与既有证据体为准，无证据的条目登记为未验证，不落地实现。

## 2. 对照来源（只读）

- 门户源码：`src/components/common/MarkdownContent.tsx`、`src/components/common/DetailTabs.tsx`、`src/pages/docs/ContentPageView.tsx`、`src/pages/docs/{TutorialsPage,AboutPage,UpdatesPage}.tsx`、`src/apis/docs.ts`、`src/apis/fixtures.ts`（`fixtureDocs`）、`src/apis/static-data.ts`（`docsNavigation`）、`src/components/common/ResourceCodeViewer.tsx`。
- 证据目录：`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/craft/scenarios/static-pages-about-updates-docs.*`；network bodies（`n14a_about` / `n14b_updates` / `n14c_docs_signature`）。
- 计划台账：T-P3-026（章节顺序与锚点）、T-P3-029（验签文档与 about/updates 404 占位）。

## 3. 审计清单（源码现状）

### 3.1 MarkdownContent

- 渲染链路：`react-markdown` + `remark-gfm` + `rehype-sanitize`；prose 样式收拢在 `PROSE_CLASS` 常量数组。
- 安全：sanitize 默认剥离 `<script>` 与 `javascript:` 协议 href；回归用例断言脚本节点与不安全链接不进入 DOM，合法 https 链接保留。
- 链接：未覆写 `components.a`；内部相对链接走浏览器默认导航，未接 React Router；外部链接未覆写 `target` / `rel`。证据体未留存文档正文链接形态，本轮不改，登记待 P3-026 受控文档确认。
- 锚点：未引入 slug 插件，标题不生成 `id`；目标章节锚点属 T-P3-026，本轮不回填。
- 空正文：组件自身不判空，空态收口在页面层 `ContentPageView`（见 §3.3）。

### 3.2 DetailTabs

- 纯展示组件：`DetailTab { key, label }[]` 映射 Radix `TabsTrigger`；无状态、无副作用、不持有页签内容。
- 页签主体由父级 `ResourceDetailView` 的 `DetailPanel` 按 active key 切换。审计未发现缺口。

### 3.3 ContentPageView 与三个文档页

- 状态分支：`pending` → `LoadingState`（`copy.docs.loading`）；`isError || !data` → `ErrorState` 重试；本轮补「正文为空或仅空白字符」→ `EmptyState`，不再渲染空 prose 容器。
- 目录：静态 `docsNavigation` 跨页 `Link`（`/tutorials`、`/updates`、`/about`），非页内锚点；移动端经 `useDocsStore` 控制目录展开。
- 薄封装：`TutorialsPage` / `AboutPage` / `UpdatesPage` 仅按 slug 传入 `ContentPageView`，无额外逻辑。
- 投影：`src/apis/docs.ts` 将 DTO `bodyMarkdown` 映射为页面模型 `markdown`；本轮补 `bodyMarkdown ?? ""` 兜底，避免 `undefined` 透到渲染层。

### 3.4 不支持预览格式（XLSX / PPT / PDF 等）回退

- 门户当前不存在二进制附件预览组件；`ResourceCodeViewer` 仅覆盖代码 / 文本高亮（文件树 + Prism 惰性注册），没有附件下载回退入口。
- 证据体未留存目标附件预览或下载形态；本轮不新增附件预览 / 下载 UI，登记为未验证，归属后续附件 / 文档任务。

### 3.5 about / updates 404 占位

- 归属 T-P3-029（G-07 / G-23 受控）。本轮仅核对薄封装与 `NotFoundPage` 组件在位，不调整占位路由与 SEO title 行为。

## 4. 本轮改动

| 文件 | 改动 |
|---|---|
| `src/apis/docs.ts` | `bodyMarkdown` 缺失时回落空串：`markdown: item.bodyMarkdown ?? ""` |
| `src/pages/docs/ContentPageView.tsx` | 引入 `EmptyState`；`markdown` trim 后为空时正文区渲染空态，否则渲染 `MarkdownContent` |
| `tests/docs-content.test.tsx` | 新增独立回归：GFM 表格 / 脚本与 `javascript:` 链接清理 / https 链接保留；文档页加载、异常重试、正常标题摘要正文与跨页目录、空白正文空态；DetailTabs 页签渲染 |
| `docs/execution/tools/check-T-P2-009.mjs` | 纯 Node 只读校验：组件链路、空态分支、投影兜底、目标锚点 / 二进制扩展名未回填、测试用例在位 |

## 5. 边界保留（本轮未做）

- 计划内 T-P2-009 守卫范围（`guards.tsx` / `LoginDialog` / `useRequireLogin` / 路由拦截文案）：G-01 受控，本轮未触碰；编号偏差见表头。
- 页内章节锚点、章节顺序与标题 slug：T-P3-026 范围，待受控文档正文。
- Markdown 内部链接接 React Router、外部链接 `target` / `rel`：无证据形态，未实现。
- XLSX / PPT / PDF 等二进制附件预览与下载回退：门户无既有表面，无证据，未新增。
- about / updates 404 占位与 SEO title：T-P3-029 范围，以后端配置为准。
- 未回填目标章节锚点 id（`publish-via-cli` / `trace-evaluation` / `team-register-manage`）到生产源码。

## 6. 证据边界说明

- `static-pages-about-updates-docs` 场景仅留存目标 SPA 壳与 503 资源响应；DOM 文本未保留文档正文、目录锚点或附件链接。
- network bodies 为技能列表复用体，未留存 docs markdown 正文。
- 因此文档章节结构、链接形态、附件预览均属证据不足，按「只修证据明确的缺口」不补全。

## 7. 校验命令与结果

| 命令 | 退出码 | 结果摘要 |
|---|---|---|
| `node docs/execution/tools/check-T-P2-009.mjs` | `0` | `[PASS]`：加载 / 异常 / 空态分支就位；GFM + sanitize 在位；投影空串兜底；无目标锚点 / 二进制扩展名回填；测试覆盖正常 / 异常 / 空态 / 加载 / 链接清理 |
| `npm run typecheck` | `0` | `tsc --noEmit` 无错误 |
| `npm test`（`vitest run`） | `0` | 5 个测试文件 71 用例全部通过；新增 `tests/docs-content.test.tsx` 6 例 |
| `npm run lint` | `1`（基线既有） | eslint `0 error / 5 warning`（均为 `src/components/ui/*` 既有 react-refresh）；`lint:styles` 唯一失败为 `src/pages/home/HomePage.tsx` 内联 style；本轮未新增问题 |
| `npm run build` | `0` | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 提示为基线既有 |

- 未跑真实 E2E / 后端联调 / DB 背靠背；`test:e2e` / `test:e2e:real` 未执行。

## 8. 未验证项（不得标完成）

- 文档正文真实结构、章节顺序与页内锚点：无证据，待 T-P3-026 受控文档。
- Markdown 内部 / 外部链接的目标行为与 `target` / `rel` 约定：未验证。
- XLSX / PPT / PDF 等二进制附件的预览降级与下载回退形态：门户无既有表面，未验证。
- about / updates 是否以 404 占位呈现：T-P3-029，待 G-07 / G-23 解除与后端配置确认。
- 后端 `/internal/portal/docs/:slug` 运行时鉴权、内容落库与响应形状；若 DTO 字段调整需复核 `src/apis/docs.ts` 投影。
