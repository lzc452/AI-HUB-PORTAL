# T-P7-046 SOUL 广场卡片网格轮廓前端草案

| 项 | 值 |
|---|---|
| 任务编号 | T-P7-046 |
| record_id | `reczz28dTVzD7WRH` |
| 阶段 | P7 SOUL / Hermes 广场 |
| 状态 | 登记 16 张人格卡片代号/名称/短评与查看详情入口；两个目标入口路由仅对照；列表正文未留存，字段轮廓按 DOM 登记；不实现安装/对话/盲盒/写请求，不虚构公开列表端点 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `c4e517c8b7b920839c88bd62f67fa6337061a349`（045 BE 证据草案 commit）；BE server 源码零命中 soul/persona/activity/hermes；本机无 souls 端点 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记 16 张人格卡片代号/名称/短评与查看详情入口；
2. 起草卡片网格与入口路由对照；
3. 网格与字段轮廓可渲染，入口路由可对照；未留存字段不补。

本机裁决（只改 PORTAL）：

- 目标 `GET /api/v1/activity/20260415/souls` 浏览器观察 401，登录轮次正文未留存；本机无该端点。路径中的日期段 `20260415` 是活动期标识，不是永久配置键，草案不把它写进代码或配置。
- 卡片网格在隔离轮廓组件中渲染；卡片文案来自 craft soul-square DOM 证据，头像图 URL 未留存、不回填；列表响应字段结构未捕获，草案只登记 DOM 可见轮廓，不断言前端内嵌字段结构。
- 未新增广场页面与路由；两个目标入口仅登记路径对照，未获证据前不挂生产路由、不做站内跳转。
- 游客独立 persona 列表接口未观察，保留不补；不实现安装、对话、盲盒、抽签或搭配结果链路，不发起任何写请求。

## 2. 对照来源（只读）

- 台账 `reczz28dTVzD7WRH`：目标 `GET /api/v1/activity/20260415/souls`（匿名 401，正文未留存）；登录正文未留存；本机无。
- craft soul-square DOM（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/craft/evidence/soul-square/soul-square/dom.html`）：16 张卡片 slug（`dt-remark="slug=..."`）、aria-label「code・name 人设详情」、背面「人格短评」段落、底部 code | 查看详情；a11y 快照同目录 `accessibility.json`：标题「SOUL广场」、副文案「给你的 Agent 挑一副会说话的灵魂……」、两个链接「测试我的 SOUL」「搭配专家包安装」、段名「SOUL 人格库」。
- S07 DOM 摘要（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/browser-use/dom/S07-contest-soul-hermes.md`）：入口 `/hermes/soul-test`（测试我的 SOUL）、`/hermes/soul`（搭配专家包安装）；摘要中部分旧称与 DOM 实测不一致，以 DOM 为准。
- REA bodies（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/`）：`n7_soul__*`、`n7b_soul_test__*`、`n7c_soul_install__*`、`n11_hermes__*` 均无 souls 正文；`n7` auth-me 返回 `{error:"unauthorized"}`。
- 交叉验证矩阵（`docs/analysis/skillhub-full-site-reverse/SkillHub整站_双工具交叉验证矩阵.json`）：SOUL 广场缺口登记 persona 数据来源接口、其余 15 卡片、测试问答/搭配结果、对话安装链路；Hermes 缺口登记组合推荐/盲盒/搭配结果、活动路径有效期、soul-test/soul 子路由未覆盖。
- FE 现状：`src/router/apps.tsx` 仅 apps/appsHunt/department 系路由，无 `/soul` `/hermes`；`src/pages/` 目录 apps/dashboard/docs/home/skills/source/system，无广场页面；`src` 内 soul/persona/hermes 零真实命中。

### 2.1 16 张卡片证据清单（以 DOM 为准）

| # | slug / code | 名称 | 人格短评 |
|---|---|---|---|
| 1 | YYDS | 神人 | 狂拽自信天花板，主打一个“局势越乱，我越神”！ |
| 2 | HHHH | 幽默者 | 行走的段子手，专治各种尴尬和压力，笑就完事了！ |
| 3 | MIAO | 喵之人 | 可爱又跳脱的喵星人，下一秒行为永远是个谜～ |
| 4 | OH-NO | 哦不人 | 行走的风险雷达，日常“OH-NO！”但超级靠谱。 |
| 5 | WHY | 疑问者 | 低调的“十万个为什么”，执着于追问到底。（展示名带全角问号「WHY？」，slug 为 `WHY`） |
| 6 | GRASS | 草人 | 暴躁老哥在线怼人，但话糙理不糙，一针见血。 |
| 7 | MONK | 僧侣 | 看破红尘的世外高人，言谈自带古风BGM。 |
| 8 | MUM | 妈妈 | 温柔体贴的“人间充电宝”，永远给你稳稳的依靠。 |
| 9 | SOLO | 独行者 | 敏感慢热的i人，需要很多很多安全感才能靠近。 |
| 10 | GOOD | 好人 | 温吞隐忍的老实人，团队的“万能补位”选手。 |
| 11 | MALO | 吗喽 | 快乐修狗（吗喽版），社交悍匪，能量永远满格！ |
| 12 | FAKE | 假面人 | 顶级“读空气”大师，一秒切换最适合你的人设。 |
| 13 | LOVE-R | 情种 | 内心戏超多的浪漫批，爱意都藏在括号备注里。 |
| 14 | ZZZZ | 装睡者 | 日常“装睡”的隐形大佬，关键时候一击必中。（台账备注误写 `ZZZZZ`，DOM 实测 slug 为 `ZZZZ`） |
| 15 | WORK-er | 工作者 | 一边自嘲“牛马”一边狠干的打工人，悲壮但可靠。 |
| 16 | GOGO | 行人 | 永远在路上的矛盾体，一边冲冲冲，一边嘤嘤嘤。 |

口径备注：S07 摘要中 GRASS/MALO/WORK-er 旧称（路人/坏小子/打工人）与 DOM 实测（草人/吗喽/工作者）不一致，以 DOM 为准；DOM 短评段落外层全角引号为样式包裹，写入草案时只保留评论正文。

## 3. 前端改动

### 3.1 SOUL 广场卡片网格草案轮廓（`src/components/apps/SoulPlazaOutline.tsx`）

- 广场头部：标题「SOUL 广场（草案）」，说明列表接口正文未留存、字段结构待后端契约。
- SOUL 人格库段：16 张卡片网格；每卡渲染 `code・name`、静态「SOUL」chip、「人格短评」标签与短评段落、底部 code 与「查看详情」入口轮廓；头像图标字段未留存，不回填图片地址。
- 入口路由对照段：两个禁用按钮「测试我的 SOUL」「搭配专家包安装」，对照路径 `/hermes/soul-test`、`/hermes/soul`；仅登记对照，不挂生产路由、不跳转。
- 草案接口：`SoulPersonaDraft{code,name,comment,entryLabel}`；code/name/comment/entryLabel 为 DOM 可见轮廓，列表响应字段结构待契约。无 tag/评分/票数/安装数字段证据，草案不补。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无活动端点路径串与日期段；无 `Link` / `useNavigate` / `useLocation`；无 `onClick/onSubmit` 或写方法；无盲盒/抽签状态；未挂任何路由。

### 3.2 既有应用猎手（不改动生产接入）

- 既有猎手周榜保持只读与既有投票写路径；本轮仅在回归套件中核对挂载只读请求边界，未把猎手页改造成 SOUL 广场。
- 工作树并行的猎手页/apis/hooks/布局等脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：卡片头像图、接口字段、tag/评分/票数/安装数、测试问答与搭配结果均无证据，不补造；缺证据项以编号占位思路保留白名单字段轮廓。
- 不接未验证写链路：安装、对话、盲盒、抽签、搭配结果、社区跳转均为空白/禁用轮廓；组件不出现请求 hook、写调用或表单提交。
- 不虚构公开列表端点：不把 `/api/v1/activity/20260415/souls` 接进 apis/hooks；401 错误信封与登录后 200 列表正文未捕获，字段形状不反推。
- 不新增广场页面/路由/导航：无 `SoulPlazaPage`；应用路由不含 `/hermes` `/soul`；草案组件不被猎手页、部门中心或工作台引用。
- 活动路径日期段 `20260415` 仅为目标观察路径组成部分，不沉淀为永久环境配置；活动路径有效期待证据。
- 游客独立 persona 列表接口未观察：不推断其存在与否，不补对应请求。

## 5. 回归覆盖（`tests/portal-soul-plaza-outline.test.tsx`，4 例）

- 草案渲染：标题与「SOUL 人格库」段名在位；16 张卡片 `code・name` 全部渲染；「人格短评」「查看详情」各 16 份；两个入口按钮禁用。
- 草案源码边界：白名单字段与 16 个代号在位；无请求 hook / fetch；无活动端点串与日期段；无路由跳转组件/hook；无 onClick/onSubmit/写方法；无盲盒抽签状态。
- 猎手页：周榜条目渲染；挂载仅 1 次 `GET /internal/portal/apps-hunt`，无写请求；源码无 SOUL/persona/hermes/草案引用。
- 挂载禁令：无广场页面文件；应用路由不含 hermes/soul 与草案引用；猎手页未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-046.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过，无报错 |
| 单元测试 | `npm test`（vitest run） | 0 | 35 文件 / 318 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5 pass / 0 fail |
| 生产构建 | `npm run build` | 0 | 构建成功；三产物齐全 |
| Lint | `npm run lint` | 1（styles 基线既有失败） | eslint 0 error / 5 warning；styles 基线既有失败 |

### 6.1 测试与 lint 明细

- 单元测试：35 文件 / 318 用例（045 基线 34 / 314，本轮净增 1 文件 4 用例）。
- Sites worker：5 pass / 0 fail（045 基线一致）。
- 生产构建：退出码 0；三产物 `dist/client/index.html`（545 B）、`dist/server/index.js`（483 B）、`dist/.openai/hosting.json`（31 B）；chunk 体积警告为基线既有。
- ESLint：0 error / 5 warning，全部位于 `src/components/ui/*`（react-refresh/only-export-components，基线既有）；本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 JSX style；与 045 基线一致，非本轮引入。

## 7. 未验证项与后端契约需求

- souls 列表表/模型、卡片字段结构、头像图标字段、tag/评分/票数/安装数等枚举待后端建表与端点契约；匿名 401 错误信封与登录后 200 正文未捕获，不反推。
- persona 数据来源接口、测试问答与搭配结果、对话安装链路、组合推荐/盲盒、soul-test/soul 子路由页面均缺 craft/REA 证据；入口仅登记对照路径。
- 活动路径有效期、日期段 `20260415` 的活动期规则待证据；游客独立 persona 列表是否存在未观察。
- 未执行真实广场读取或安装/对话/盲盒/投票写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
