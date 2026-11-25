# T-P6-045 我的参赛空态与赛果阶段状态前端草案

| 项 | 值 |
|---|---|
| 任务编号 | T-P6-045 |
| record_id | `reczz28dTVzD7EGu` |
| 阶段 | P6 企业扩展与大赛 |
| 状态 | 登记 my-entries 空态文案与权限上下文；赛果阶段投稿/投票控件禁用；登记规则文案与合规提示轮廓；外链社区发帖仅入口轮廓；不接投稿/投票写、不伪造我的条目 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `c4e517c8b7b920839c88bd62f67fa6337061a349`（045 BE 证据草案 commit，仅 docs + 护栏脚本，无生产源码改动）；BE server 源码零命中 contest/my-entries；既有 `apps-hunt` 周榜投票模型 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：

1. 登记空态文案与权限上下文；
2. 核对赛果阶段无投票/点赞控件；
3. 登记规则：每账号每季最多 5 个、不可重复提交、两赛道、7 类禁止内容；
4. 投稿/投票回写属范围内排除/未触发，不实现；
5. 外链社区发帖仅登记入口。

本机裁决（只改 PORTAL）：

- 目标 `GET /api/v1/contest/my-entries` 浏览器观察为 401，正文未留存；本机无该端点。本机 `AppsHuntPage` 周榜投票与大赛我的参赛不同构，既有猎手页保持只读与既有投票写路径，不被草案替换。
- 空态、权限上下文、规则轮廓与阶段控件在隔离轮廓组件中渲染；组件不接读端点，不接投稿/投票/点赞写链路，不渲染编造的我的参赛条目。
- 未新增我的参赛页面与路由；草案组件未被任何路由、猎手页或工作台挂接。

## 2. 对照来源（只读）

- 台账 `reczz28dTVzD7EGu`：目标 `GET /api/v1/contest/my-entries`（browser ok/http_get 401，正文未留存）；本机无。
- S07 大赛 DOM 摘要（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/browser-use/dom/S07-contest-soul-hermes.md`）：
  - 我的参赛 Skills：「每期每账号最多上传 5 个 Skill，不可重复提交相同作品」；当前「暂无参赛作品」；外链「去虾友会社区发帖拉票」（未进入）。
  - 两大赛道：创意脑洞赛道 / 实用刚需赛道。
  - 作品合规提示：7 类禁止内容（价值观/公序良俗/恶意代码/隐私/不实信息/抄袭/造假）。
  - 参赛流程：创作 → 提交 → 完成（等待审核）。
  - 赛果阶段：页面未见投票/点赞控件；「发布参赛 Skill」disabled，投稿通道已关闭。
- joined 轮廓：`n13_..._joined.json` `{joined: false, slug}`；joined 状态端点正文不反推为条目字段。
- BE 现状（PLATFORM `c4e517c8`）：server 源码零命中 `contest` / `my-entries` / `final-awards`；既有 `portal_app_hunt_*` 表与 `apps-hunt` 读/投票端点不等同大赛我的参赛模型。
- FE 现状：
  - `src/pages/apps/AppsHuntPage.tsx`：猎手周榜条目、票数与投票按钮；投票按钮仅 `periodStatus === "active"` 可用，其余状态禁用；`useHuntVoteMutation` 写 `/internal/portal/apps-hunt/votes`。
  - `src/router/apps.tsx`：`apps-hunt` 路由；无 `/contest` 路由。

## 3. 前端改动

### 3.1 我的参赛空态与阶段状态草案轮廓（`src/components/apps/ContestMyEntriesOutline.tsx`）

- 我的参赛 Skills 段：空态「暂无参赛作品」；权限上下文说明我的参赛为登录后视角，未登录访问返回 401、正文未留存；不发起 my-entries 请求，不伪造条目。
- 参赛规则段：规则条目「每期每账号最多上传 5 个 Skill」「不可重复提交相同作品」；两赛道 chips 创意脑洞赛道 / 实用刚需赛道；7 类禁止内容 chips 价值观/公序良俗/恶意代码/隐私/不实信息/抄袭/造假；流程轮廓 创作 → 提交 → 完成（等待审核）。
- 阶段状态段：赛果阶段样本状态槽位；「发布参赛 Skill」禁用；「去虾友会社区发帖拉票」禁用入口轮廓（外链地址待契约，不跳转、不请求）；说明赛果阶段不呈现投票/点赞控件。
- 草案接口：`ContestMyEntryDraft{slug,name,track,status,submittedAt}`（my-entries 正文未留存，字段为待契约轮廓）；`ContestRulesDraft{maxEntriesPerAccount,duplicateSubmissionAllowed,tracks,prohibitedContent}`。
- 组件内无 `apiFetch` / `useQuery` / `useMutation` / `fetch`；无大赛端点路径串；无 `onClick/onSubmit` 或写方法；未挂任何路由。

### 3.2 既有应用猎手（不改动生产接入）

- 保留既有期次/条目/票数/已投状态渲染与登录后投票写路径；本轮仅在回归套件中核对挂载只读请求边界，未把周榜改造成我的参赛页。
- 工作树并行的猎手页/apis/hooks 脏改动不进本轮暂存。

## 4. 边界与禁区

- 不起造真实数据：我的参赛条目、投稿状态、票数均不编造；空态如实标注待后端契约。
- 不接未验证写链路：投稿、投票、点赞、社区跳转均为禁用/空态轮廓；组件不出现请求 hook、写调用或表单提交。
- 不冒充同构模型：apps-hunt 周榜投票与大赛我的参赛是两套模型；字段不交叉投影，历史周期不等同参赛周期。
- 不新增我的参赛页面/路由/导航：无 `ContestMyEntriesPage`；路由不含 `/contest`；草案组件不被猎手页、部门中心或工作台引用。
- my-entries 401 正文未留存：不反推条目列表字段、状态枚举或错误信封；不申请第二账号查看其他角色视角。
- 规则文案以 S07 观察为证据登记；规则口径（上限计数周期、重复判定、禁止内容细则）待后端契约。

## 5. 回归覆盖（`tests/portal-contest-my-entries-outline.test.tsx`，4 例）

- 草案渲染：空态「暂无参赛作品」、401/登录后视角上下文、两条规则、两赛道、7 类禁止内容、流程轮廓、赛果阶段状态、两个禁用按钮（发布参赛 Skill / 社区发帖入口）。
- 草案源码边界：条目与规则白名单字段在位；证据 401 / 暂无参赛作品登记；无请求 hook / fetch；无 my-entries 端点串；无 onClick/onSubmit/写方法；无猎手投票写链路。
- 猎手页：期次名、条目渲染；挂载仅 1 次 `GET /internal/portal/apps-hunt`，无写请求；源码无大赛域字段与草案引用。
- 挂载禁令：无我的参赛页面文件；应用路由不含 contest 路径与草案引用；猎手页未挂草案组件。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-045.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过，无报错 |
| 单元测试 | `npm test`（vitest run） | 0 | 34 文件 / 314 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5 pass / 0 fail |
| 生产构建 | `npm run build` | 0 | 构建成功；三产物齐全 |
| Lint | `npm run lint` | 见 §6.1 | eslint 0 error / 5 warning；styles 基线既有失败 |

### 6.1 测试与 lint 明细

- 单元测试：34 文件 / 314 用例（044 基线 33 / 310，本轮净增 1 文件 4 用例）。
- Sites worker：5 pass / 0 fail（044 基线一致）。
- 生产构建：退出码 0；三产物 `dist/client/index.html`（545 B）、`dist/server/index.js`（483 B）、`dist/.openai/hosting.json`（31 B）；chunk 体积警告为基线既有。
- ESLint：0 error / 5 warning，全部位于 `src/components/ui/*`（react-refresh/only-export-components，基线既有）；本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 JSX style；与 044 基线一致，非本轮引入。

## 7. 未验证项与后端契约需求

- 大赛我的参赛表/模型、条目状态枚举、投稿审核状态、赛道划分字段待后端建表与端点契约；既有 `portal_app_hunt_*` 表不能等同大赛表。
- `GET /api/v1/contest/my-entries` 本机未实现；401 错误信封与登录后 200 列表正文未捕获，字段形状不反推。
- 规则口径：每账号每季 5 个上限的计数周期、重复提交判定、7 类禁止内容细则、社区外链地址与目标待证据。
- 未执行真实大赛读取或投稿/投票/点赞写库；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
