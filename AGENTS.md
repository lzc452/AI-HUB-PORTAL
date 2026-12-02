# Prototype Instructions

## AI Hub Portal 一期固定约束

- 默认使用简体中文；标识符、路由、配置键、技术专名保持英文。
- 本仓库只包含 Vite + React + TypeScript 门户前端；业务 API 固定为同域 `/internal/portal/*`。
- 目录采用技术层分层：`apis`、`store`、`router`、`types`、`hooks`、`utils`、`schemas` 中每个业务模块为一个文件；`pages`、`components` 按业务目录组织。
- 只被 lazy 路由使用的展示配置不得放进被 eager 模块引用的聚合模块（如 `static-data.ts`），否则会随首屏主包一起加载、令代码分割失效；此类配置单独成文件并仅由对应页面 import（见 `src/apis/home-content.ts`）。
- URL 查询参数解析只做归一化、不抛错：非法分页/枚举一律回落到默认值（`.catch(default)`），避免渲染期抛 ZodError 导致整页被错误页替换；用户输入校验由各自的业务 schema 负责。
- `apis` 层不得反向依赖 UI 文案模块（`copy`）；错误兜底文案在 `apis` 内就地定义。
- React Query 的 `queryKey` 只在 `src/hooks/keys.ts` 定义一次，各 hooks 模块 re-export 自己的 key 对象，跨模块与 `apis` 侧一律直接 `from "@/hooks/keys"`——key 改名后跨模块 `invalidateQueries` / `cancelQueries` 会静默失效（无报错、UI 冻结）。`keys.ts` 必须保持零运行时依赖（只允许 `import type`），否则 `apis/*` 引用它会形成 `hooks -> apis -> hooks` 循环依赖。
- `apis` 中外部引用为 0 的函数不等于死代码：若 `src/apis/API-INTEGRATION-REPORT.md` 标注「契约已实现（无 UI 消费）」，视为有意预留的契约层，保留并加注释说明。
- 模块顶层不得执行注册/初始化类副作用（如 `SyntaxHighlighter.registerLanguage(...)`）。顶层 `调用` 会让 Rollup 判定该模块不可 tree-shake，从而把整条依赖树钉进首屏主包。改为惰性函数并在组件内用 `useMemo(fn, [])` 调用一次（见 `ResourceCodeViewer`）。优化体积前必须先对照实验并按 `node_modules/<pkg>` 归因 sourcemap，不要凭「引用链看起来干净」下判断。
- 不使用 `build.rollupOptions.output.manualChunks` 做 vendor 分包：已实测两组方案均因 react-arborist / refractor / hast / micromark 深度互依而产生 circular chunk，且 500 kB 阈值警告并未消除只是换了文件。否决依据记录在 `vite.config.ts` 注释里。
- `setTimeout` / `setInterval` 一律用 `useRef` 保存句柄并在 `useEffect` 卸载清理里`clearTimeout`/`clearInterval`；连点同一按钮时先清旧句柄再起新句柄。
- 单文件不得出现超200 字符的行（`awk 'length($0)>200'` 可自查）。JSX 必须换行缩进成多行；
  嵌套三元抽成具名函数（如 `summarizeScan`）；内联元组常量提到组件外（如 `RISK_SWITCHES`）。
  复杂页面按「每个 step / 每块区域一个组件」拆分，主组件只负责编排状态。
  - 拆分超长行只允许**等价重写**：换行、抽等值常量、抽具名子组件。改完必须证明没丢东西，
    见下方「长行重构的验证方法」。
  - 超长 Tailwind class 串抽模块级常量，用数组 `.join(" ")` 拼接并按语义分组，
    不要按字符数硬切（`PortalHeader` 的 `NAV_*_CLASS`、`ResourceCodeViewer` 的 `*_CLASS`）。
  - 例外（不纳入长行治理）：`src/components/ui/*`（shadcn primitives，跟随上游改）、
    `src/apis/fixtures.ts`（dev-only 表格式演示数据）、`src/apis/generated/*`（生成产物）。
  - 容器 class 统一用 `@/utils` 的 `PAGE_CONTAINER`（页面级，含 `min-h`）
    或 `SECTION_CONTAINER`（页面内 section，不含 `min-h`，纵向留白各section 自定）。
- **长行重构的验证方法**（本项目反复踩坑后确立，比读diff 更可靠）：
  - 写脚本把 `git show HEAD:<file>` 与工作区版本做 **Tailwind token / `copy.*` 文案 /
    路由路径 / HTTP method 的多重集比对**，证明只改了排版。正则必须扫**所有字符串字面量**
    再按空白切token —— 直接匹配 `class="..."` 会在遇到 Tailwind 任意值
    （如 `w-[min(1180px,calc(100%-48px))]` 含括号逗号）时漏判，把「类名搬进常量」误报成丢失。
  - **重复次数减少不等于丢失**：三态合一、抽公共常量本就会让同一 token 出现次数下降，
    要看 token本身是否还在，不要看次数。
  - 拆组件时最容易丢的是**分支内的条件渲染**（如 `pending ? <Spinner/> : <Icon/>`）。
    合并重复结构后必须逐个核对 HEAD 里的每个三元分支都还在。
  - 验证「首页文案是否泄漏到主包」要挑**只属于 lazy 模块**的文案。导航菜单、页头页脚等
    eager 组件的文案本来就在主包，用它们验证会得到假的回归结论。
- 页面级堆叠（`sticky` + 负边距）只在桌面端启用：必须用 `md:` 变体表达，
  移动端改常规流式布局并在容器上用 `gap` 补间距。GSAP 侧同步用嵌套
  `mm.add("(min-width: 768px)")` 门控动画（父条件取 AND），否则会对静态布局元素做 transform。
- `@/` 固定映射到 `src/`；禁止跨层使用深层 `../../../` 相对路径。
- App、Skill、Plugin、MCP 是四个独立资源类型；AppHunt 只包含 App，SkillPackage 只包含 Skill。
- Dashboard 导航包含个人中心、发布、设置、收藏、评论；不得恢复“我的关注”、实名认证或 API Key 页面。
- 门户不强制登录：所有列表/详情/文档可匿名浏览；下载/打开应用、点赞（AppHunt 投票）、评论、收藏、个人中心（`/dashboard` 及子页）需要登录。登录不设独立页面，统一通过全局登录弹窗（`src/components/auth/LoginDialog.tsx` + `src/store/auth.ts`）完成；登录成功后自动继续被拦截的动作（收藏/评论等）。`/login` 旧链接重定向回首页，DingTalk OAuth 回调入口为 `/?dingtalk=complete&returnTo=…`。
- 生产构建不得读取 SkillHub 运行时数据或热链 SkillHub 资产。
- Portal 部署在 `/`，Console 部署在 `/console/`，API 部署在 `/internal/*`。

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Tailwind / shadcn 样式约束

- 页面和业务组件默认使用 Tailwind CSS utilities；通用控件优先组合 `src/components/ui` 中的 shadcn/ui primitives。
- 只有复杂、动态或第三方库要求的样式才允许新增自定义 className；禁止恢复页面级 BEM class、`components.css` 或 `pages.css`。
- 资源类型、状态等动态视觉必须通过静态类型映射或 CVA 实现，不能拼接 Tailwind class 字符串。
- JSX `style` 仅允许 `ResourceCodeViewer` 对接 `react-arborist`/`react-syntax-highlighter` 的 API；其他布局使用 utilities。
- 全局 CSS 仅保留 `src/styles/index.css`，用于 Tailwind 导入、主题 token、字体、基础元素、focus 与 reduced-motion。
