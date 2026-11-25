# T-P4-033 作者侧动作入口轮廓登记前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P4-033 |
| record_id | `reczz28dTVtqHOzX` |
| 阶段 | P4 发布审核 |
| 状态 | 登记版本历史 / 评测报告 / 更新 / 下架四个作者侧入口轮廓；归属与兜底权限按本机闸门渲染；未验证回写路径保持禁用轮廓，不接写调用、不伪造成功、不进入审核端视角 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `0afc3fc8ca29d9890735200cd365280fc7032618`（033 权限闸门后端基线；仅测试/证据，无生产源码改动）；闸门对照 `portal.service.ts` 与 `contracts/identity.ts` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标：登记作者侧卡片动作入口轮廓（版本历史 / 评测报告 / 更新 / 下架）；核对本机 API 层封装与无 UI 调用方现状；起草入口可见性草案；更新 / 下架 / 撤回回写路径标待确认；审核队列页待后端契约先行。

本机裁决：

- 入口只做轮廓登记与可见性派生；公开只读入口对游客可见，归属入口按 owner 与兜底权限渲染。
- 未验证回写路径的入口保持禁用状态，不挂写调用、不弹登录窗、不渲染成功回执；审核端动作（批准 / 要求修改 / 遗留发布）不进作者侧入口。

## 2. 对照来源（只读）

- BE 权限边界（`portal.service.ts` + 033 证据文档 §3）：
  - 建草稿：`application.create`；提交审核 / 更新草稿：`requireOwned`，非 owner 抛 `PORTAL_RESOURCE_OWNER_REQUIRED`。
  - 批准 / 驳回修改：`application.review` 且非自审（审核端，作者侧排除）。
  - 发布（原生）：owner 或 `application.publish`；发布（应用遗留）：owner 或 `application.manage`。
  - 下架（原生）：owner；下架（应用）：owner 或 `application.manage`。
- FE 封装现状（`src/apis/dashboard.ts`）：`updatePublishDraft`（PUT）、`submitPublishDraft` 由发布页向导调用；审核四封装在 `src/` 内零调用方，
  登记为「契约已实现（无 UI 消费）」，本轮不接入。
- 评测报告：023 基线裁决本机无评测表 / 契约 / 端点；本切片只登记禁用轮廓入口，不补分数、评语、雷达或评级。

## 3. 前端改动

### 3.1 入口登记与可见性解析（`src/apis/author-actions.ts`，新增）

- `AUTHOR_ACTION_PERMISSION_CODES`：登记本机观察到的 `application.create / update / review / publish / manage` 权限码。
- `AUTHOR_ACTION_DESCRIPTORS` 四入口：
  - `version-history`：public，站内跳转既有版本页签；
  - `report`：public，`pending-outline`，评测报告轮廓；
  - `update`：owner，站内跳转既有草稿续编；
  - `withdraw`：owner，`pending-outline`，兜底权限 `application.manage`。
- `describeAuthorAction(descriptor, context)`：owner 判定为 `actorEmployeeId === ownerEmployeeId`；owner 或持有兜底权限（含 `*`）才可见归属入口；公开入口恒可见。模块不发请求、不引用审核端封装。

### 3.2 轮廓组件（`src/components/dashboard/AuthorActionOutline.tsx`，新增）

- 按描述符渲染入口：link 入口为既有站内 `Link`；`pending-outline` 入口为禁用 `Button`，无 `onClick`、无 mutation、无登录弹窗触发。
- 更新入口跳转 `/dashboard/publish?type=…&resourceId=…`（既有草稿续编路由，GET 导航）；版本历史入口跳详情 `?tab=versions`。
- 下架条目附权限说明：需资源所有者；应用下架另可由持有 `application.manage` 的管理员执行。
- 组件不导入 `approvePublish / requestChangesPublish / publishLegacy / withdrawPublish`，不进入审核端视角。

### 3.3 详情视图接入（`src/components/common/ResourceDetailView.tsx`）

- 读取 `useCurrentActor()`，把 `detail` 与 `actor.data ?? null` 传入 `AuthorActionOutline`；公开详情页仅渲染公开轮廓，作者入口按归属派生。

### 3.4 文案（`src/apis/static-data.ts`）

- 新增 `authorActionsTitle / actionVersionHistory / actionReport / actionUpdate / actionWithdraw / reportPending / updateNote / withdrawPending / withdrawPermission`。
- 代码标识符不使用评测域英文词（023 源码护栏禁止 `evaluation` 等 token）；中文标签「评测报告」保留在 copy。

### 3.5 未改动项

- 既有草稿 / 版本 / 提交 / 收藏 / 评论链路、认证门槛与脏数据保护未改动。
- 未新增下架 / 更新写调用，未补审核队列页，未恢复被禁的审核端动作入口。

## 4. 边界与禁区

- 下架走平台状态机，不假设作者可单方撤回；应用兜底为 `application.manage`，非 owner 无权限不渲染归属入口。
- 评测报告读端点未登记：入口仅为禁用轮廓，不展示五维分数、评语、雷达或综合评级，不把安全扫描冒充评测。
- 审核端动作（批准 / 要求修改 / 遗留发布）属 `application.review / publish / manage` 审核视角，作者侧不登记、不调用。
- 未捕获的目标更新 / 下架端点路径与响应不编造；本轮不执行真实写操作。

## 5. 回归覆盖（`tests/portal-author-actions.test.tsx`，8 例）

- 解析层：四入口键登记；公开入口对游客 / 非作者 / 作者均可见；归属入口仅 owner 可见；`application.manage` 兜底放行非 owner 下架入口，更新无兜底；`*` 通配视同持有兜底权限。
- 视图层：作者见四入口，版本历史 / 更新为跳转链接（href 断言），评测报告 / 下架为禁用按钮；非作者无兜底权限仅见公开两入口；游客同口径；审核端动作标签（审核通过 / 要求修改 / 遗留发布 / 批准）不渲染。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-033.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 24 文件 / 247 用例全部通过（含本轮新增 8 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：24 个测试文件 / 247 用例全部通过（032 基线 23 文件 239 用例，净增 1 文件 8 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 更新 / 下架 / 撤回的目标端点方法、路径、响应体：未捕获，待后端或受控环境证据；前端轮廓不构造请求样本。
- 各状态下按钮可见性 / 置灰规则：后端未登记配置，本轮以前端 owner + 兜底权限草案承接，后续契约对齐。
- 评测报告读模型与五维口径：待评测表 / 端点契约；当前仅禁用轮廓。
- 审核端认领 / 驳回理由 / 队列详情：属审核控制台契约，不在门户作者侧范围。
- 真实 PG 装配、浏览器 E2E、SSR/SEO、真实 `.env/.secrets/` 凭据未跑；本轮不执行真实写操作。
