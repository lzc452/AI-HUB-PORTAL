# 遗留问题优化收尾 — overview

**日期**：2026-10-08（第六轮）
**范围**：`D:\workspace\AI-HUB-PORTAL` 门户前端（Vite + React 19 + TS）

## 完成的事

把「业务代码不得出现超 200 字符的行」这条规范从**部分达成**推到**全量达成**。

| 指标 | 前 | 后 |
|---|---:|---:|
| 业务代码超 200 字符行数 | 155 | **0** |
| 涉及文件数 | 45 | 0 |
| 最长单行 | 2231 字符 | — |
| 主包 `index-*.js` | 601.72 kB | 602.54 kB |

主包 +0.8 kB 来自新增的 `src/store/display-store.ts` 工厂（收敛 `apps`/`skills` 两处重复的
persist 配置），属净收益。

## 主要改动

**组件层**
- `ResourceDetailView`：`Comments` 2231 字符行 → 5 个子组件
- `StatePanel`：loading/empty/error 三态合并为共享骨架 + `hideTitle`
- `ResourceCodeViewer`：拆 3 个子组件 + 4 个 class 常量
- `LoginDialog`：2050 字符四层嵌套三元 → 4 个子组件
- `ResourceCard` / `Pagination` / `PortalHeader` / `MarkdownContent` / `DetailTabs`：内容抽子组件、class 抽常量

**页面层**（29 行，子代理并行处理）
`DepartmentZonePage` / `SettingPage` / `ContentPageView` / `DashboardLayout` / `StarsPage` /
`HomePage` / 5 个列表页 / 2 个系统页等，按区域拆子组件

**数据层**
- `apis` 4 个文件 10 行：抽 `publishPath` 工厂、`Set` 化错误码、`optionalActionBody` 收口
- `apis/common.ts`：`FIXTURE_ACTOR` / `FIXTURE_SESSION_ACTOR` 收敛 5 处重复 fixture
- 新增 `src/store/display-store.ts` 工厂；`PAGE_CONTAINER` / `SECTION_CONTAINER` 两个容器常量

## 关键决策

1. **例外范围**：`components/ui/*`（shadcn primitives）、`apis/fixtures.ts`（dev-only）、
   `apis/generated/*`（生成产物）不纳入长行治理，理由写入 `AGENTS.md`。
2. **不抽 `SECTION_PADDING`**：首页各 section 的 py 档位本就不同
   （`md:py-28` / `py-32` / `md:py-36` 对应不同视觉权重），统一会抹平视觉层级。
   只收敛横向容器 `SECTION_CONTAINER`，纵向留白各 section 自定。

## 抓到的真实回归

`LoginDialog` 把两个等待态合并成共享 `AuthNotice` 后，`animate-spin` 字面量从 4 处降到 3 处。
数字对不上 → 逐分支核对 HEAD，发现**钉钉按钮上的
`dingTalkPending ? <Spinner/> : <ShieldCheck/>` 切换被漏掉**，已补回。
顺带修掉 `PasswordForm` 提交按钮 spinner 条件误用 `busy`（含 dingTalkPending）的问题。

## 三个可复用的验证教训

1. **验证脚本要扫所有字符串字面量再切 token**，不能只匹配 `class="..."` ——
   否则遇到 Tailwind 任意值 `w-[min(1180px,calc(100%-48px))]`（含括号逗号）会漏判，
   把「类名搬进常量」误报成丢失（第一版脚本把 45 个文件全报成假阳性）。
2. **重复次数减少 ≠ 丢失**。三态合一本就减少计数，要看 token 本身在不在。
3. **验证代码分割要挑只属于 lazy 模块的文案**。用导航菜单文案 grep 主包会得到假回归。

## 闸口（全部通过）

```
tsc --noEmit     exit 0
npm run lint     0 error（5 既存 react-refresh warning）
npx vitest run   55 passed
npm run build    成功，主包 602.54 kB，无 circular chunk
npm run test:sites  4 passed
Sites 产物       dist/client/index.html / dist/server/index.js / dist/.openai/hosting.json 齐全
代码分割验证     首页专属文案只出现在 HomePage-*.js，未泄漏主包
行尾62 个改动文件全部 LF，无 CR 污染
临时脚本         已全部清理
```

## 文档

- `AGENTS.md`：新增「长行治理」与「长行重构的验证方法」两组约定
- `docs/reviews/2026-10-08-code-review.md`：#13/#17/#18 状态更新，新增第九章长行治理专项
- `.workbuddy/memory/2026-10-08.md` / `MEMORY.md`：本轮数据与教训已沉淀

## 遗留（未做，需你决策）

- `HomePage` 的 `StackCard` 在**桌面端**的堆叠观感仍建议真机过一遍
  （GSAP `mm.add` 嵌套行为未在浏览器实测）。
- 主包 602 kB 仍超 Vite 500 kB 阈值，属真实首屏依赖；再降需换轻量 markdown 渲染器等业务侧手段。