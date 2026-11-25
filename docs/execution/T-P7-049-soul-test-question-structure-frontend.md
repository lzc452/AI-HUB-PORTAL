# T-P7-049 SOUL 性格测试题目结构草案前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P7-049 |
| record_id | `reczz28dTVzD9ib5` |
| 阶段 | P7 SOUL/Hermes 广场 |
| 状态 | 登记进度 1/15、上一题初始 disabled、单选每题 A/B/C（末题 A–D）控件轮廓；结果页 YYDS・神人 样本轮廓与查看 Soul 信息入口；匿名登录闸门提示；题库/选项/答案映射/pick 信封/持久化/续答/重置删除未留存，不实现写链路 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `57472fd339d899678cbd3c6c6473a9aefa292d69`（049 BE 证据草案 commit，仅 docs + 静态校验脚本，无生产源码改动）；BE server 源码零命中 soul/activity/souls-pick/draw-state/combinations/persona；本机无 souls 端点 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记题量、进度、上一题状态与选项数轮廓；
2. 起草单选答题流程与进度控件；
3. 登记结果页 YYDS・神人 轮廓与查看 Soul 信息入口；
4. 刷新重置 1/15 观察保留；
5. 题库题面/选项/结果映射未保留，服务端持久化/外露/重置删除控件未验证。

本机裁决（只改 PORTAL）：

- 目标 `POST /api/v1/activity/20260415/souls/pick`（W06 提交状态 ok，持久化未验证）与 `GET /api/v1/activity/20260415/souls` 本机无端点；pick 请求体字段、响应信封、答案→persona 映射未留存。草案只渲染结构控件与空占位，不虚构 15 题内容。
- 结果页 YYDS・神人 为 W06 单次样本结果，草案明确标注非当前用户实时结果；SOUL 设定解读、推荐原因正文未留存，占位待契约；查看 Soul 信息为入口轮廓，详情字段归人格库卡片轮廓（046/047）。
- 未新增测试页面与路由；目标入口 `/hermes/soul-test` 仅登记路径对照，未获证据前不挂生产路由、不跳转。
- pick 提交、结果持久化、续答、重置/删除、安装链路均不实现；组件不发起任何写请求，不接入本地存储。

## 2. 对照来源（只读）

- 台账 `reczz28dTVzD9ib5`：目标 `POST /api/v1/activity/20260415/souls/pick`（W06 ok，持久化未验证）；`GET /souls`；本机无。风险口径：不得把刷新重置当持久化失败结论；答案值不落盘、不反推。
- PLATFORM 证据草案 `docs/execution/T-P7-049-soul-test-outline.md`（commit `57472fd3`）：
  - 题目结构：进度 1/15，共 15 题；「上一题」初始 disabled；单选推进；每题 3 选项 A/B/C，末题 A–D；题面/选项文案/答案值未留存。
  - 结果页：persona YYDS・神人；含「SOUL 设定解读」「推荐原因」两段；「查看 Soul 信息」入口；刷新回到 1/15 仅为页面观察，不判定服务端持久化成败。
  - 登录边界：匿名访问 `/hermes/soul-test` 被闸门拦截，提示「请先登录后再进行 Soul 性格测试」+ 登录按钮；匿名 401 正文未留存。
- S07 DOM 摘要（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/browser-use/dom/S07-contest-soul-hermes.md`）：标题「AI 搭子 Soul 人格测试」；副标题「先来了解一下你的灵魂画像」；进度 `1 / 15`；上一题初始 disabled；每题 3 选项 A/B/C；未选择选项、未提交答案、未生成结果；进入页面观察到 `/activity/20260415/combinations`、`/activity/20260415/draw-state`，属装配/盲盒上下文拉取，不是答题提交接口。
- REA bodies（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/`）：`n7b_soul_test__api_v1_auth_me.json` 返回 `{error:"unauthorized"}`；无 souls/pick、无测试结果正文。
- 交叉验证矩阵：SOUL 测试问答/搭配结果、对话安装链路、组合推荐/盲盒、soul-test/soul 子路由均为缺口；活动路径有效期待证据。
- FE 现状：`src/router/apps.tsx` 仅 apps/appsHunt/department 系路由，无 `/hermes` `/soul`；`src/pages/` 无测试页；`src` 内 soul-test/persona/hermes 零真实命中（`static-data.ts` 一处 "Personal" 子串为误命中；046 `SoulPlazaOutline` 为已提交隔离草案）。

## 3. 前端改动

### 3.1 测试题目结构草案轮廓（`src/components/apps/SoulTestOutline.tsx`）

- 头部：标题「AI 搭子 Soul 人格测试（草案）」、副标题「先来了解一下你的灵魂画像」；登记登录后视角与匿名 401 正文未留存上下文。
- 登录闸门段：提示「请先登录后再进行 Soul 性格测试」+ 禁用「登录」按钮；登录动作沿用全局登录弹窗口径，草案不触发登录请求。
- 答题流程段：进度槽位「1 / 15」、「共 15 题 · 单选题」；题面空占位（题面/选项文案待题库契约，不补全 15 题）；常规选项 A/B/C 结构槽位；末题 A–D 标记；「上一题」初始 disabled、「下一题」禁用；登记 pick 提交/持久化/续答/重置删除控件未实现。
- 结果轮廓段：样本标记「W06 单次样本结果 · 非当前用户实时结果」；persona「YYDS・神人」；「SOUL 设定解读」「推荐原因」两段占位；「查看 Soul 信息」禁用入口；说明刷新回 1/15 不判定持久化成败。
- 路由对照段：`/hermes/soul-test` 对照登记，不挂生产路由、不跳转。
- 草案接口：`SoulTestQuestionDraft{index,total,prompt,optionCodes}`；`SoulTestResultDraft{personaCode,personaName,interpretation,recommendation,entryLabel}`；字段为待契约轮廓，全部可空。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无活动端点路径串与日期段；无 souls/pick、draw-state、combinations 装配；无 `Link` / `useNavigate` / `useLocation`；无 `onClick/onSubmit` 或写方法；无 localStorage/sessionStorage；未挂任何路由。

### 3.2 既有应用猎手（不改动生产接入）

- 既有猎手周榜保持只读与既有投票写路径；本轮仅在回归套件中核对挂载只读请求边界，未把周榜改造成 SOUL 测试页。
- 工作树并行的猎手页/apis/hooks/布局等脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：15 题题面、选项文案、答案值、答案→persona 映射、解读/推荐原因正文、详情字段均无证据，不补全；缺证据字段保留可空白名单占位。
- 不接未验证写链路：pick 提交、结果持久化、续答、重置/删除、安装、盲盒抽取、对话均为禁用/空占位轮廓；组件不出现请求 hook、写调用、表单提交或本地持久化。
- 不冒充当前用户结果：YYDS・神人 是 W06 单次样本，草案显著标注非实时结果；16 种 persona 分布不反推。
- 不新增测试页面/路由/导航：无 `SoulTestPage`；应用路由不含 `/hermes` `/soul`；草案组件不被猎手页、部门中心或工作台引用。
- 刷新重置 1/15 仅作前端观察登记：不据此宣告服务端已存/未存结果，不推断续答能力与跨设备保留。
- 活动路径日期段 `20260415` 仅为目标观察路径组成部分，不沉淀为永久环境配置；活动路径有效期待证据。
- 匿名 401 错误信封未留存：不反推错误码、不申请第二账号查看其他角色视角；答题频次/限流/重复提交约束未观察，规则待后端契约。

## 5. 回归覆盖（`tests/portal-soul-test-outline.test.tsx`，4 例）

- 草案渲染：登录提示与禁用登录按钮；进度 1/15、题量与单选标记；A/B/C 选项槽位与末题 A–D；上一题/下一题禁用；结果样本 YYDS・神人、两段占位、查看 Soul 信息入口与样本标记。
- 草案源码边界：题目与结果白名单字段在位；无请求 hook/fetch；无活动端点串/日期段/pick/draw-state/combinations；无路由跳转组件/hook；无 onClick/onSubmit/写方法；无本地存储。
- 猎手页：周榜条目渲染；挂载仅 1 次 `GET /internal/portal/apps-hunt`，无写请求；源码无 SOUL 测试域字段与草案引用。
- 挂载禁令：无测试页面文件；应用路由不含 hermes/soul 与草案引用；猎手页未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-049.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过，无报错 |
| 单元测试 | `npm test`（vitest run） | 0 | 36 文件 / 322 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5 pass / 0 fail |
| 生产构建 | `npm run build` | 0 | 构建成功；三产物齐全 |
| Lint | `npm run lint` | 1（styles 基线既有失败） | eslint 0 error / 5 warning；styles 基线既有失败 |

### 6.1 测试与 lint 明细

- 单元测试：36 文件 / 322 用例（046 基线 35 / 318，本轮净增 1 文件 4 用例）。
- Sites worker：5 pass / 0 fail（046 基线一致）。
- 生产构建：退出码 0；三产物 `dist/client/index.html`（545 B）、`dist/server/index.js`（483 B）、`dist/.openai/hosting.json`（31 B）；chunk 体积警告为基线既有。
- ESLint：0 error / 5 warning，全部位于 `src/components/ui/*`（react-refresh/only-export-components，基线既有）；本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 JSX style；与 046 基线一致，非本轮引入。

## 7. 未验证项与后端契约需求

- souls/pick 请求体字段、答案编码、pick/souls 响应信封、答案→persona 映射规则待后端契约；匿名 401 信封与登录后 200 正文未捕获，结构不反推。
- 15 题题面与选项文案、题库表结构、选项编码、上一题回退规则未留存；不录入本机题库。
- 服务端答题结果持久化、刷新后结果是否可读、能否续答、跨设备保留、结果重置/删除控件、答题频次/限流/重复提交约束均未观察；不宣告已存/未存。
- 组合推荐/盲盒/搭配结果、对话安装链路、soul-test/soul 子路由页面、活动路径有效期缺 craft/REA 证据；入口仅登记对照路径。
- 未执行真实答题读取或提交/抽取/保存写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
