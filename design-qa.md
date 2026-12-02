# AI Hub Portal Design QA

## Comparison target

- Source visual truth: `docs/design-references/skillhub-cn/captured/home-desktop.png`, `skills-list-desktop.png`, `skill-detail-desktop.png`, plus the captured tablet/mobile references in the same directory.
- Research rules: `docs/research/skillhub-cn/portal/PAGE_TOPOLOGY.md` and the component specifications under `docs/research/skillhub-cn/portal/components/`.
- Implementation: Browser-rendered `http://127.0.0.1:4173/` and the一期 routes in the local `AI-HUB-PORTAL` preview.
- Browser: Codex In-app Browser, Chromium-compatible renderer, `deviceScaleFactor=1`.

## Evidence

| Surface | Source pixels / CSS viewport | Implementation pixels / CSS viewport | State | Comparison evidence |
| --- | --- | --- | --- | --- |
| 首页桌面 | `1435x6349`, source capture viewport约 `1440px` | `1425x878`, CSS `1440x900` | 初始滚动位置 | `docs/design-references/ai-hub-portal/home-desktop-comparison-final.png` |
| 首页移动 | `385x7604`, source capture viewport约 `390px` | `375x812`, CSS `390x844` | 初始滚动位置 | `docs/design-references/ai-hub-portal/home-mobile-final.png` |
| 资源列表桌面 | `1435x2848`, source capture viewport约 `1440px` | `1424x1513`, CSS `1440x900` | Apps 列表、列表视图 | `docs/design-references/ai-hub-portal/resource-list-desktop-comparison.png` |
| 资源详情桌面 | `1435x11093`, source capture viewport约 `1440px` | `1424x1207`, CSS `1440x900` | 概述 Tab、右侧操作卡 | `docs/design-references/ai-hub-portal/resource-detail-desktop-comparison.png` |
| 代码详情移动 | 390px source detail reference | `374x2214`, CSS `390x844` | 代码 Tab、文件树、复制按钮 | `docs/design-references/ai-hub-portal/app-detail-code-mobile-recheck.png` |
| 评论工作台 | 390px/1440px reference | `374x954` / `1440x900` | 收到的回复默认视图 | `docs/design-references/ai-hub-portal/dashboard-comments-mobile.png`, `dashboard-comments-desktop.png` |

截图在同一比较输入中并排归一化：桌面比较裁剪到首屏 `900px`，内容宽度统一到实现的可视宽度；移动比较使用 `390px` CSS 目标，浏览器滚动条造成的 `15px` 内容宽度差单独记录，不计为布局偏差。

## Browser-rendered interaction checks

- 首页能力横向轮播：桌面点击“查看下一组能力”后，`.home-capabilities.scrollLeft` 从 `0` 变为 `108`；移动端改为单列可横向滑动卡片且页面 `scrollWidth` 不超过内容宽度。
- 四类资源列表：Apps、Skills、Plugins、MCP 均可在卡片/列表之间切换，并在刷新后保持 Zustand 持久化视图偏好。
- 四类资源详情：概述、版本/文件、代码、安装、评论、安全报告 Tab 均可访问；代码 Tab 使用 `react-arborist` 文件树和 `react-syntax-highlighter`，复制按钮可见并完成剪贴板动作。
- 评论工作台：`收到的回复` 与 `我的评论` 使用 URL `view` 参数切换，资源类型、排序和分页均读取 search params。
- 统一发布：App、Skill、Plugin、MCP 都能进入元数据、资产、安全扫描、提交审核步骤。
- 路由与回退：`/apps` 默认补全 `sortBy=score`，`/department` 重定向到 `/department-zone`，Portal 与 Console 同域路径可打开。
- Console：浏览器控制台无 error；仅有 React Router v7 future flag warning，不影响渲染或交互。

## Fidelity review

- Fonts and typography：Portal 继续使用 `Plus Jakarta Sans`、系统字体和 `PingFang SC` fallback；标题、列表行、Tab 和移动端断点与采集规格保持同一层级。
- Spacing and layout rhythm：Header 约 `61px` sticky；列表宽度、行高、详情主栏/操作栏栅格和移动端单列规则与规格一致；未出现非预期横向滚动。
- Colors and visual tokens：白底、浅灰分隔线、黑色主按钮、细圆角、低阴影和淡色资源类型 token 与 SkillHub 证据一致；首页能力卡使用同一视觉语言的业务分组色。
- Image quality and asset fidelity：AI Hub logo 使用本地 `src/assets/ai-hub-logo.png`；源站品牌图片没有运行时热链，缺失资源使用业务首字母回退，不使用 emoji、CSS 绘图或手工 SVG 假造品牌资产。
- Copy and content：SkillHub 的业务文案按照计划映射为 App、Skill、Plugin、MCP、部门和评论业务；路由、交互标签与一期计划一致。

## Findings

没有可操作的 P0、P1 或 P2 问题。首页业务文案、Logo 和能力卡内容与 SkillHub 源站不同，这是一期业务映射和禁止热链外部品牌资产的明确约束；保留为 P3 后续品牌校准项，不阻断一期验收。

## Comparison history

- 初始首页比较发现能力区为静态三列，且卡片文案在窄宽度下可能与操作链接重叠；已改为可滚动能力 rail、加入桌面前后控制、增加移动端单列规则和卡片底部空间。
- 修正后重新捕获 `home-desktop-final.png`、`home-mobile-final.png` 并再次验证轮播 scrollLeft、页面宽度和桌面/移动截图。
- 资源列表、详情和代码查看器未发现 P0/P1/P2 回归，无需额外修复轮次。

## Implementation checklist

- [x] Desktop 1440px capture and comparison
- [x] Tablet/mobile responsive rules from source evidence
- [x] Resource list grid/list state
- [x] Detail tabs, file tree, code syntax highlighting and copy
- [x] Markdown rendering with sanitization
- [x] Comments dual view and URL state
- [x] Console errors checked
- [x] No unexpected horizontal overflow
- [x] `typecheck`, `lint`, unit tests, production build, Sites tests and Playwright E2E passed

## Follow-up polish

- [P3] 如果后续取得 AI Hub 正式品牌字体或授权的 Portal 插画，可替换当前本地 Logo 与首字母回退资产；不改变路由、状态或组件结构。
- [P3] 可按真实生产内容长度补充更多资源文件节点和 Markdown 示例，继续进行截图基准校准。

final result: passed


## 2026-12-02：Portal 资源卡片与横排列表样式

本轮仅验收 Skill、应用、插件和 MCP 的共用展示组件；沿用现有页面宽度、字体、路由、请求和交互。历史页面验收记录保留在上文。

### 对照依据与证据

- 网格参考图：`C:/Users/lizhicai/AppData/Local/Temp/codex-clipboard-d3aedb98-cc69-4041-b330-363bef96b26c.png`（1311 × 617）。
- 列表参考图：`C:/Users/lizhicai/AppData/Local/Temp/codex-clipboard-efd30e72-1696-459d-9ccf-9379b4efbcdb.png`（1329 × 609）。
- 实现地址：`http://127.0.0.1:18080/skills`，并查看 `/apps`、`/plugins`、`/mcp` 两种视图。
- 浏览器报告 CSS 视口 1280 × 720；实际截图为 1265 × 712。保留现有 1180px 页面容器，未为了匹配参考图画布宽度改动全站布局。
- 最终截图：`.scratch/portal-resource-style-20261202/skills-grid-final.jpg`、`skills-list-final.jpg`。
- 并置对照：同目录 `grid-comparison.png`、`list-comparison.png`；实现截图裁去页头和筛选栏，仅比较资源区域，保留实际字号与比例。参考图覆盖三行／六行，实现首屏只覆盖两行／四行，未将可视行数不同判定为组件高度问题。
- 局部对照：图标 40px、卡片高度 182px、圆角 12px，列表行高 97px、图标至标题间距 12px；DOM 实测和可读局部截图共同确认。

### 发现与修正

第一轮发现列表桌面图标与标题间距 20px，偏离参考图的约 12px；卡片圆角使用全站 token 实际为 14px，内容撑高至 184px。作为 P2 记录并修正：取消桌面额外横向间距，局部圆角设为 12px，底部间距减少 4px。第二轮截图与 DOM 实测确认行高 97px、卡片高度 182px、圆角 12px、横向间距 12px。未发现剩余 P0／P1／P2 问题。

根据用户补充要求，保留卡片原有 `hover:-translate-y-0.5`、`hover:shadow-lg` 和边框／阴影／位移过渡；列表保留 `hover:bg-muted/50`。未调整全局动画或 reduced-motion 规则。

### 五项视觉核对

- 字体：沿用项目字体，标题 16px／500，简介 13px／20px，统计 12px；网格简介两行截断，列表单行截断。
- 间距与布局：三列网格、16px 间隔；卡片上方为图标与标题／标签，下方简介及统计。列表使用一个边框容器与内部分隔线，统计右置。
- 色彩：白色背景、浅色边框，标题深色、简介灰色、统计浅灰；无新增全局 token。
- 图像：使用现有 `iconUrl`，没有图标时保留项目原有名称缩写回退；数据库未提供参考图中的品牌图标，未复制第三方品牌或新增模拟认证图标。
- 内容：显示现有名称、标签、简介、收藏数和作者；无标签时显示资源类型。`downloads` 有值时继续显示，当前真实列表未提供下载数字。认证及 API Key 标志没有对应已暴露字段，未伪造展示。

### 交互与检查

四类资源列表／卡片均打开；视图切换生效。应用“最近上新”排序、搜索“设备巡检”及结果详情跳转通过，详情标题正确。浏览器 error 日志为空。类型检查、定向 ESLint、样式架构检查、生产构建和现有 `portal.test.tsx` 46 项测试通过；构建保留既有主包大于 500 kB 提示。

补充窄屏检查尝试设置 390 × 844，但当前浏览器仍返回 1280 × 720，刷新后也未生效，已重置覆盖设置。窄屏截图不作为移动端通过证据，本轮验收范围为用户提供的桌面样式，移动端实际视觉复测保留为验证缺口。

### 实施清单

- 已调整 `ResourceCard.tsx` 和 `ResourceListView.tsx`；既有未提交修改保留。
- 已保存两种布局和四类资源的截图、并置证据；当前开发实时热更新服务继续运行。
- 未修改业务 API、数据库结构或筛选／排序／导航逻辑。

final result: passed
