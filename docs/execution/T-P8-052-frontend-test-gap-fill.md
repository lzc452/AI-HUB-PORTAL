# T-P8-052 前端测试补齐（契约投影 / 错误码 / 分页形状）

| 项 | 值 |
|---|---|
| 任务编号 | T-P8-052 |
| record_id | `reczz28dTW1rg0sY` |
| 阶段 | P8 测试部署回归 |
| 状态 | 盘点既有单元/MSW/E2E 覆盖与缺口；仅为真实缺口补契约/投影/边界用例；不重复计数既有覆盖；后端仓储/状态机集成测试与真实 E2E 归另一伙伴/环境 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | 本轮不依赖后端端点；被测对象为本仓既有 apis/hooks/store/schemas 静态契约投影；PLATFORM 仓只读，不改 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标（PORTAL 侧）：

1. 盘点既有单元 / MSW / E2E 覆盖与缺口；
2. 为契约投影、错误码、分页形状补契约测试；
3. 为既有 / 新增前端组件补渲染 / 权限 / 空态用例；
4. 非法参数回落、401 三分支、乐观更新回滚纳入用例；
5. 保留既有测试约定，结果实测留痕。

本机裁决（只改 PORTAL）：

- 盘点以 `tests/` 全部 `.test.tsx` 的 describe/it 标题 + apis/hooks/store/schemas 源码符号双向映射为准；已被专属套件断言的行为不计入本轮缺口，不重复造用例。
- 本轮只新增 1 个纯 vitest + MSW 契约测试文件；不连真实后端、不触发真实写链路、不新增前端页面或组件、不挂生产路由。
- 后端仓储 / 状态机集成测试（`apps/api/test`、`packages/server/src/*.test.ts`、`packages/contracts`、`packages/testing/src`）由另一伙伴负责，PORTAL 侧只登记缺口归属，不补写、不伪造。
- `real.e2e` 需真实库与账号；测试容器缺失时降级跳过并留痕，本轮不跑 E2E。

## 2. 覆盖盘点矩阵

### 2.1 既有覆盖（本轮不重复计数）

| 模块 / 行为 | 既有套件 | 已断言要点 | 本轮处置 |
|---|---|---|---|
| apiFetch 成功解析统一响应 | `portal.test.tsx` | 200 JSON 正文返回 | 不重复 |
| apiFetch 400 字段级 issues | `portal.test.tsx` | 合法 issues 透传、点路径拆分、数组保留、traceId 透传 | 不重复；本轮补非法条目剔除 |
| apiFetch 401 默认弹窗分支 | `portal.test.tsx` | 派发 `portal:unauthorized` 并抛 ApiError | 不重复 |
| 401 分支一：actor 匿名探测 | `portal-adapter-boundary.test.tsx`、`auth-guard-flow.test.tsx` | 合法匿名 401 不派发事件 | 不重复 |
| 401 分支二：写端点未授权 | `auth-guard-flow.test.tsx`、`portal.test.tsx` | 写动作 401 派发 unauthorized 一次、不派发 session-invalid | 不重复 |
| 401 分支三：公开读匿名重试成功 | `portal.test.tsx` | 重试一次、派发 session-invalid、不派发 unauthorized | 不重复 |
| 401 分支三：公开读重试仍失败 | `portal.test.tsx` | 仅重试一次、抛错、不派发 unauthorized | 不重复 |
| 会话失效恢复接线 | `portal.test.tsx` | `handleUnauthorized`/`handleSessionInvalid` 失效 actor 查询、弹窗口径 | 不重复 |
| 204 注销分支 | `portal.test.tsx` | logout 204 返回 undefined | 不重复；本轮补通用 204 分支 |
| 详情投影 overview 回退链 / tags / customTagNames / securityStatus 白名单 | `portal-detail.test.tsx`、`portal-evaluation.test.tsx`、`portal-plugins.test.tsx`、`portal-mcps.test.tsx`、`portal-versions.test.tsx`、`portal.test.tsx` | 详情模型字段投影与回退 | 不重复 |
| 评论排序白名单与回复树 | `portal-comments.test.tsx` | `new` 白名单、hot/非法回落、父子树组装 | 不重复 |
| schema 分页 / 排序 / 文本回落与 q/query 别名 | `portal-list-query.test.tsx`、`portal.test.tsx`、`catalog-categories.test.tsx` | 非法分页 / 枚举回落默认值、不抛 ZodError | 不重复 |
| 收藏乐观补丁 / 在途取消 / 失败快照回滚 / 失效重取 | `portal-favorite-mutation.test.tsx` | 三形态乐观更新、失败回滚、取消 | 不重复 |
| MCP 连接 / 健康枚举回落、tools 守卫、configTemplate/authentication 兜底 | `portal-mcps.test.tsx` | 枚举白名单与空态 | 不重复 |
| 专家包分页信封 / 参数透传 / 成员 href / 批量 missing / 匿名不弹窗 | `portal-skill-packages.test.tsx` | 列表与详情契约对齐 | 不重复 |
| Dashboard 概览 / Stars / 评论 / 发布动作 / `publishErrorGuidance` 分桶 | `portal.test.tsx` | counts 映射、recent href、edit/refresh/null 分桶、兜底文案 | 不重复 |
| 通知 api / hooks / 页面 / 铃铛 | `notifications.test.tsx`、`portal-notification-outline.test.tsx` | 读链路、空态、匿名门槛、按需拉取 | 不重复 |
| 登录 / 登录选项 / DingTalk 回调 / 登录信封 | `portal.test.tsx` | envelope 构造、回调路径、失败回退 | 不重复 |
| 发布草稿 schema / 截图预校验 / 状态机解析与时间线 | `portal-publish-constraints.test.tsx`、`portal-publish-status-flow.test.tsx`、`portal-publish-gate.test.tsx` | 字段约束、游客拦截、状态文案 | 不重复 |
| 导航分组 / 精选批量成员 / 作者入口可见性 / 文件树 / 指南 / 文档安全渲染 | `portal-nav.test.tsx`、`portal-featured-area.test.tsx`、`portal-author-actions.test.tsx`、`portal-skill-files.test.tsx`、`portal-guide.test.tsx`、`docs-content.test.tsx` | 视图与读链路边界 | 不重复 |
| 9 个 P6/P7 隔离草案组件 | 对应 `*-outline.test.tsx` | 渲染轮廓 / 权限禁用 / 空态 / 无请求 hook / 无挂载路由 | 不重复 |

### 2.2 本轮登记并补齐的真实缺口

| 编号 | 缺口 | 源码依据 | 用例位置（`tests/portal-contract-adapter.test.tsx`） |
|---|---|---|---|
| G1 | 错误码回落：问题体无 `code` 时回落 `PORTAL_REQUEST_FAILED` | `common.ts` `toApiError` | 「500 空问题体回落…」「仅 message 无 detail…」 |
| G2 | 错误文案优先级：`detail ?? message ?? fallbacks.requestFailed`；traceId 透传/缺省 | `common.ts` `toApiError` | 同上两条 |
| G3 | issues 归一化：null / 非对象 / 缺 code / 缺 message 剔除；字符串路径按 `.` 拆分并滤空段；数组保留；空段路径不带 `path` 键 | `common.ts` `normalizeApiIssues` / `normalizeIssuePath` | 「issues 非法条目剔除…」 |
| G4 | 写保护头：csrf cookie 存在时带 `x-csrf-token`；`x-request-nonce` / `x-request-timestamp` 仅 POST/PUT/PATCH/DELETE 设置；GET 不带写保护头；无 csrf cookie 时写方法仍设 nonce/timestamp 但不设 csrf | `common.ts` `apiFetch` 头组装 | 「写方法携带 csrf…」「无 csrf cookie…」 |
| G5 | 列表投影 href 按资源类型分流：mcp `/mcp/<slug>`；app/skill/plugin `/<segment>/<owner>/<slug>` | `common.ts` `resourceHref` / `mapPortalResource` | 「href 按资源类型分流…」 |
| G6 | 列表投影元数据回落：metadata 缺失/非对象时 iconUrl、owner.avatarUrl、departmentName 为 null；tags 优先 `tags`，空回退 `customTagNames` | `common.ts` `mapPortalResource` | 「metadata 缺失或非对象时…」 |
| G7 | `currentVersionId` 仅 app 类型挂载；skill/plugin/mcp 输出不带该键 | `common.ts` `mapPortalResource` | 「currentVersionId 仅 app 类型挂载…」 |
| G8 | 分页形状：`fetchResourceList` 展开 envelope 的 total/page/pageSize，items 经 mapItem 投影；未提供的查询参数不进 queryString | `common.ts` `fetchResourceList` / `queryString` | 「fetchResourceList 展开分页信封…」 |
| G9 | `queryString` 省略 `undefined` 与空串，保留数字/布尔，空参数返回空串 | `common.ts` `queryString` | 「queryString 省略 undefined 与空串…」 |
| G10 | 204 通用分支返回 undefined（注销分支既有覆盖，通用 `apiFetch` 分支未直连断言） | `common.ts` `apiFetch` | 「204 通用分支返回 undefined」 |

### 2.3 未补缺口与归属

| 缺口 | 归属 | 说明 |
|---|---|---|
| 后端仓储 / 状态机集成测试（`apps/api/test`、`packages/server/src/*.test.ts`、`packages/contracts`、`packages/testing/src`） | 另一伙伴 | PORTAL 仓不补；本轮不跨仓改测试 |
| 真实 E2E（`real.e2e`） | 环境 / 后续切片 | 需真实库与账号；`tests/e2e/portal.spec.ts` 本轮禁跑 |
| 测试容器内用例 | 环境 | 容器缺失时降级跳过并留痕，不伪造通过 |
| 047 / 051 草案组件 | 待确认 | 台账注明待确认，本轮不补 |
| 覆盖率量化门槛 | 台账备注 | 无强制覆盖率门槛；本轮以真实缺口为准，不追求覆盖率数字 |

## 3. 前端测试改动

### 3.1 新增契约测试（`tests/portal-contract-adapter.test.tsx`）

- 纯 vitest + MSW；不引入新依赖；不渲染组件、不挂路由；不调用真实生产写链路。
- 夹具：`dto(overrides)` 构造 `PortalResourceItemDto` 默认值，逐项覆盖类型 / metadata / currentVersionId。
- 错误信封用例经 `apiFetch` 真实走 MSW 响应 → `toApiError` 投影，断言 ApiError 形状、code/message/traceId/issues。
- 请求头用例在 MSW handler 内读取 `request.headers`，比对 csrf/nonce/timestamp；cookie 在 finally 内清理。
- 列表投影用例直接调用导出的纯函数 `mapPortalResource`；分页形状用例经 `fetchResourceList` 走 MSW 信封，断言信封字段展开与逐项投影、查询参数省略。
- 约定对齐既有套件：请求断言用 pathname / searchParams 比对；无默认 actor handler；不拼完整 URL 判等分页查询串。

### 3.2 未改动生产源码

- 本轮无 `src/` 生产文件改动；未发现需要最小等价修复的源码 bug。
- 首轮分页用例曾误用 DTO 上不存在的 `href` 字段断言（测试侧笔误），已在同一测试文件内最小修正为经 `mapPortalResource` 投影后取 href；源码零改动。
- 工作树并行脏改动（69 项量级）留工作树，不进本轮暂存；`.ai-memory/` 不入提交。

## 4. 边界与禁区

- 不重复计数：既有套件已断言的行为不另起用例；本轮用例只覆盖 2.2 表登记的缺口。
- 不伪造后端：测试数据为 MSW 夹具，不代表真实响应信封；不新增对未观察端点的请求。
- 不触发真实写链路：用例内 POST/PUT 仅用于断言请求头组装，handler 返回夹具 JSON/204，不连真实服务。
- 不补后端集成测试与真实 E2E；不把降级跳过的用例记为通过。
- 不顺手重构：既有测试文件、源码、schema、hooks 本轮一律不改；发现 bug 只做最小等价修复并单列（本轮无源码 bug）。

## 5. 回归覆盖清单

- 错误码与文案：500/502 空体回落 `PORTAL_REQUEST_FAILED` + 「请求失败」；message 优先于兜底；traceId 透传或缺省。
- issues 归一化：非法 4 类条目剔除；字符串点路径拆段滤空；数组路径保留；无路径不带键。
- 请求头：POST 带 csrf token + nonce + timestamp；PUT 无 cookie 不设 csrf 但保留 nonce/timestamp；GET 三者皆无。
- 列表投影：四类资源 href 分流；metadata null 回落；tags 回退；currentVersionId 门控。
- 分页与查询串：信封 total/page/pageSize 展开；items 投影；undefined/空串省略；数字/布尔保留；空参数返回空串。
- 204：通用分支返回 undefined。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-052.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过，无报错 |
| 单元测试 | `npm test`（vitest run） | 0 | 39 文件 / 341 用例全部通过 |
| Sites worker | `npm run test:sites` | 0 | 5 pass / 0 fail |
| 生产构建 | `npm run build` | 0 | 构建成功；三产物齐全 |
| Lint | `npm run lint` | 1（styles 基线既有失败） | eslint 0 error / 5 warning；styles 基线既有失败 |

### 6.1 测试与 lint 明细

- 单元测试：39 文件 / 341 用例（基线 38 文件 / 330 用例，本轮净增 1 文件 / 11 用例）。
- Sites worker：5 pass / 0 fail（与基线一致）。
- 生产构建：退出码 0；三产物 `dist/client/index.html`（545 B）、`dist/server/index.js`（483 B）、`dist/.openai/hosting.json`（31 B）；chunk 体积警告为基线既有。
- ESLint：0 error / 5 warning，全部位于 `src/components/ui/*`（react-refresh/only-export-components，基线既有）；本轮新增测试文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 JSX style；与基线一致，非本轮引入。

## 7. 未验证项与后续需求

- 覆盖率语句 / 分支百分比未量化：台账无强制覆盖率门槛，本轮以缺口清单为准；如需量化覆盖率需接入 coverage 工具并跑全量。
- 后端仓储 / 状态机集成用例、真实 E2E 与容器内用例归属另一伙伴 / 环境。
- 047 / 051 草案组件覆盖待台账确认后再补。
- 本轮未执行真实目录读取、登录写库、SSR/SEO 与真实 PG 装配；`.env/.secrets/` 凭据未跑。
