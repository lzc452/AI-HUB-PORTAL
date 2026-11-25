# T-P7-048 Hermes 两步装配落地页与 Soul 轮播草案前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P7-048 |
| record_id | `reczz28dTVzD8ngy` |
| 阶段 | P7 SOUL/Hermes 广场 |
| 状态 | 登记公开 Hero、两步流程（选择 Soul→选择技能包）、Soul 轮播代号/名称/短评/封面占位/人设解读入口、抽取次数槽位与组合推荐登录边界；不伪造封面/推荐组合/抽取状态；抽取/保存/安装不写；第二步仅路径对照 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `d24eb2b798c8a8823a5994dd47cff6f277440642`（048 BE 证据草案 commit，仅 docs + 静态校验脚本，无生产源码改动）；BE server 源码零命中 hermes/activity/soul/combinations/draw-state/persona；本机无活动端点 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记落地页公开口径与组合推荐登录边界；
2. 对齐两步流程与轮播字段；
3. 登记 16 种 Soul、每日 3 次盲盒说明文案；
4. 起草路由与轮播组件；
5. 组合推荐结果未取得，保留不补。

本机裁决（只改 PORTAL）：

- 目标 `GET /api/v1/activity/20260415/combinations?page=1&pageSize=1` 游客观察 401，响应体 `{"error":"unauthorized"}`；登录浏览器路径状态 ok，但响应正文未留存，推荐组合信封与字段不可反推。`GET /api/v1/activity/20260415/draw-state` 观察 ok，正文未留存，剩余次数/计数周期/归属字段不可反推。
- 落地页公开 Hero、两步步骤条、轮播字段与抽取次数槽位在隔离轮廓组件中渲染；卡片证据复用 T-P7-046 soul-square DOM 16 卡清单；封面图 URL 未留存，占位不回填；人设解读入口禁用。
- 抽取、保存组合、安装专家包等写链路均不实现；组件不发起推荐请求，不投影推荐组合，不接本地持久化。
- 第 2 步技能包选择页属后续切片（050），本轮只登记路径对照，不抢先实现页面与勾选保存链路；未新增装配页面与生产路由。

## 2. 对照来源（只读）

- 台账 `reczz28dTVzD8ngy`：目标 combinations 游客 401、登录正文未留存；draw-state 本机无；风险口径：`/hermes` 不与排除模块混淆；活动日期段不得当永久配置；soul-test/soul 子路由 craft 未覆盖。
- PLATFORM 证据草案 `docs/execution/T-P7-048-hermes-assembly-outline.md`（commit `d24eb2b`）：
  - Hero 标题「组装你的」+ Hermes Agent 标识；副标题「以灵魂塑造独特个性，用技能解锁多元能力，打造只属于你的 AI 搭子（可无缝适配 Hermes、OpenClaw 等多款智能体平台）」。
  - 两步流程：1 选择 Soul → 2 选择技能包；落地页停在第 1 步；底部主按钮「下一步：选择技能包」。
  - 提示条「16 种 Soul 人设，定义 AI 的说话方式与思考逻辑。每日 3 次盲盒抽取，解锁你专属 AI 搭子的独特灵魂。」；按钮「速查！你的 AI 搭子「人格出厂设定」」跳转测试页。
  - 轮播：上一页/下一页，首屏左侧上一页 disabled；卡片代号・名称、人格短评、封面图、人设解读入口；后排灰色占位；可见样本 YYDS・神人、MIAO・喵之人、MUM・妈妈。
  - 抽取控件「抽取Soul卡（0/3）」；W07 抽取被宿主确认等待超时阻断，未发抽取请求，盲盒归属与剩余计数未验证。
- S07 DOM 摘要（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/browser-use/dom/S07-contest-soul-hermes.md`）：`/hermes/soul` 装配落地页；`/hermes/skills?matchedSoul=YYDS` 技能包选择页（行业筛选/搜索/组合卡片归 050 切片）；接口 combinations、draw-state、skillsets。
- REA bodies：`n11_hermes__api_v1_activity_20260415_combinations_page_pageSize.json` 与 `n11_hermes__api_v1_auth_me.json` 均返回 `{"error":"unauthorized"}`；无 combinations 推荐正文、无 draw-state 正文。
- craft hermes-page 目录：DOM/a11y 为未注水壳页，可渲染字段以 n11/S07e 与 BE 草案登记为准。
- FE 现状：`src/router/apps.tsx` 仅 apps/appsHunt/department 系路由，无 `/hermes` `/soul`；`src/pages/` 无装配页；`src` 内 hermes/combinations/draw-state 零生产命中（046/049 已提交隔离草案除外）。

## 3. 前端改动

### 3.1 Hermes 装配草案轮廓（`src/components/apps/HermesAssemblyOutline.tsx`）

- Hero 段：标题「组装你的 Hermes Agent」；副标题登记 Hermes/OpenClaw 适配口径；说明落地页公开可浏览、组合推荐为登录后视角、匿名 401 正文未留存。
- 两步流程段：步骤槽位「1 选择 Soul」（当前步）→「2 选择技能包」；主按钮「下一步：选择技能包」禁用；注明第 2 步属后续切片，仅路径对照。
- Soul 轮播段：「16 种 Soul 人设」说明条与「每日 3 次盲盒抽取」文案；「速查！你的 AI 搭子「人格出厂设定」」禁用入口；上一页/下一页禁用控件（首屏上一页初始 disabled）；16 张卡片槽位：封面占位「封面图未留存」、代号・名称、人格短评、禁用「人设解读」入口。
- 抽取控件段：「抽取Soul卡（0/3）」禁用次数槽位；注明次数状态接口正文未留存，剩余次数/周期/归属留白；W07 阻断未发请求，不视为已消耗。
- 权限边界段：combinations 匿名 401 与 `{"error":"unauthorized"}`；登录后推荐信封/字段/排序未留存，不投影推荐结果；落地页其余公开区块匿名可访问性未逐项回放。
- 路由对照段：`/hermes/soul`（装配落地页）、`/hermes/skills?matchedSoul=<SOUL>`（技能包选择，050 路径对照）、`/hermes/soul-test`（测试页对照）；仅登记对照，不挂生产路由、不跳转。
- 草案接口：`HermesSoulCardDraft{code,name,comment,coverUrl,interpretationLabel}`；`HermesRouteSlot{label,route,note}`；coverUrl 恒为 null，解读抽屉正文待证据。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无活动端点路径串与日期段；无 combinations/draw-state 装配；无 `Link` / `useNavigate` / `useLocation`；无 `onClick/onSubmit` 或写方法；无 localStorage/sessionStorage；未挂任何路由。

### 3.2 既有应用猎手（不改动生产接入）

- 既有猎手周榜保持只读与既有投票写路径；本轮仅在回归套件中核对挂载只读请求边界，未把周榜改造成 Hermes 装配页。
- 工作树并行的猎手页/apis/hooks/布局等脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：封面图地址、推荐专家包组合、抽取剩余次数、人格解读正文、排序规则均无证据，不补造；缺证据字段保留可空白名单占位。
- 不接未验证写链路：抽取盲盒、保存组合、勾选技能包、安装专家包、对话均为禁用/空占位轮廓；组件不出现请求 hook、写调用、表单提交或本地持久化。
- 不冒充同构模型：专家包目录（skillsets）与 Hermes 组合推荐不是同一数据面；不把周榜条目或专家包目录投影成推荐组合。
- 不抢先做 050：第 2 步技能包选择页（行业筛选、搜索、组合卡片、复选保存）不在本轮实现，仅登记目标路径对照。
- 不新增装配页面/路由/导航：无 `HermesAssemblyPage`；应用路由不含 `/hermes` `/soul`；草案组件不被猎手页、部门中心或工作台引用。
- 「每日 3 次」是页面说明文案；计数周期（自然日/活动期）、清零规则、跨设备归属未验证，不当后端计数规则已确认。
- 活动路径日期段 `20260415` 仅为目标观察路径组成部分，不沉淀为永久环境配置；活动路径有效期待证据。
- 游客 401 仅证明 combinations 需要登录；不推断其他接口权限；不申请第二账号查看其他角色/设备抽取视角。

## 5. 回归覆盖（`tests/portal-hermes-assembly-outline.test.tsx`，4 例）

- 草案渲染：Hero 标题与 OpenClaw 适配；两步步骤与禁用主按钮；16 种 Soul/每日 3 次说明；上一页/下一页禁用；样本卡 YYDS/MIAO/MUM；16 份人设解读入口与封面占位；抽取 Soul 卡（0/3）禁用；三个路由对照槽位。
- 草案源码边界：卡片与路由白名单字段在位；无请求 hook/fetch；无活动端点串/日期段/combinations/draw-state；无路由跳转组件/hook；无 onClick/onSubmit/写方法；无本地存储；无伪造封面 URL。
- 猎手页：周榜条目渲染；挂载仅 1 次 `GET /internal/portal/apps-hunt`，无写请求；源码无 Hermes 域字段与草案引用。
- 挂载禁令：无装配页面文件；应用路由不含 hermes/soul 与草案引用；猎手页未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-048.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过，无报错 |
| 单元测试 | `npm test`（vitest run） | 0 | 37 文件 / 326 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5 pass / 0 fail |
| 生产构建 | `npm run build` | 0 | 构建成功；三产物齐全 |
| Lint | `npm run lint` | 1（styles 基线既有失败） | eslint 0 error / 5 warning；styles 基线既有失败 |

### 6.1 测试与 lint 明细

- 单元测试：37 文件 / 326 用例（049 基线 36 / 322，本轮净增 1 文件 4 用例）。
- Sites worker：5 pass / 0 fail（049 基线一致）。
- 生产构建：退出码 0；三产物 `dist/client/index.html`（545 B）、`dist/server/index.js`（483 B）、`dist/.openai/hosting.json`（31 B）；chunk 体积警告为基线既有。
- ESLint：0 error / 5 warning，全部位于 `src/components/ui/*`（react-refresh/only-export-components，基线既有）；本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 JSX style；与 049 基线一致，非本轮引入。

## 7. 未验证项与后端契约需求

- combinations 登录后响应信封、推荐组合字段与排序规则、分页参数待后端契约；匿名 401 信封与登录后 200 正文未捕获，结构不反推。
- draw-state 响应字段、剩余抽取次数、计数周期、归属与清零规则未留存；不建抽取/计数路由。
- 16 Soul 完整清单与详情归 046/047；人设解读抽屉/详情正文未展开，字段待证据；轮播后排未加载卡片不补造短评。
- 技能包勾选/保存/安装闭环、组合推荐排序、专家包搭配结果未触发；技能包选择页归 050 切片。
- 落地页公开 vs 推荐登录切分仅 combinations 见 401；其他接口权限未逐项回放；活动路径有效期、其他账号/设备抽取视角未观察。
- 未执行真实推荐读取或抽取/保存/安装写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
