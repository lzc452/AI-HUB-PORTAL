# T-P3-021 前端评论列表两层结构 / 排序 / 输入区轮廓适配

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-021 |
| record_id | `reczz28dTVoVb5uy` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 评论两层树组装、`sort=new` 排序回落、输入区 0/500 计数与表情/图片轮廓对齐；发表/回复/点赞/图片上传写链路保持 W04 未验证 |
| 分支 | `feature-doubao-work-develop` |
| 后端契约提交 | PLATFORM `4fc5319fae512a841e3a9ccd5901e0c974c37bf6` |
| 环境 | 1399-IT-100158；Node v22.23.2；后端运行时 / 真实联调未验证 |

## 1. 操作目标

对齐详情页评论段：后端返回两层扁平列表 + `parentComment` 预览，前端按 `parentComment.commentId` 组装父评论 + 一层楼中楼回复；排序仅透传 `sort=new`（最新优先），缺省回落后端默认最早优先，`hot` 无点赞/评分列证据不接；输入区渲染 0/500 字计数与表情、图片两个轮廓控件（未接线）；游客聚焦输入框触发全局登录弹窗。发表、回复、点赞、图片上传属 W04 停止点，本轮不补写闭环。

## 2. 对照来源（只读）

- 后端契约：PLATFORM 仓提交 `4fc5319fae512a841e3a9ccd5901e0c974c37bf6`；后端基线 `docs/execution/T-P3-021-comments-read-baseline.md`（表结构 / 投影字段 / 排序白名单 / 可见性 / 匿名只读 / 写边界 / 缺口登记）。
- 台账任务：NDJSON 第 21 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）；目标端点 `/api/v1/skills/<slug>/comments?sort=hot|new&offset=&limit=&namespace=` 为旧仓参考，本机落点见 §3。
- 本机现状：`src/components/common/ResourceDetailView.tsx`（Comments 段）、`src/apis/common.ts`（`mapPortalComment` / `mapResourceCommentTree` / `listResourceComments` / `createResourceComment`）、`src/hooks/common.ts`、`src/hooks/keys.ts`、`src/types/common.ts`、`src/apis/static-data.ts`。

## 3. 后端契约要点（4fc5319）

### 3.1 本机落点与响应形状

- 读：`GET /internal/portal/:resourceType/:resourceId/comments?sort=new`；`@OptionalAuth()` + null actor 委托，匿名只读，`allowAnonymousRetry: true`。
- 写：`POST /internal/portal/:resourceType/:resourceId/comments` 仍 `@CurrentActor()`，匿名 401；本轮不改写链路。
- 响应为扁平数组；两层树由前端按 `parentComment.commentId` 组装，后端不返回 `replies{total,preview}` 包裹。

### 3.2 字段投影（既有读模型，无新增）

| 后端列 / 字段 | 前端页面模型 | 说明 |
|---|---|---|
| `comment_id` | `commentId` | 楼层 / 楼中楼标识 |
| `body` | `body` | 评论正文 |
| `author` | `author` | 作者员工与姓名 |
| `parent_comment_id` / `parentComment` | `parentCommentId` | 父级预览仅回 `commentId/body/author` |
| `created_at` | `createdAt` | ISO 字符串 |
| 派生 | `replies` | 前端树组装结果 |

### 3.3 排序、可见性与边界

- 排序：白名单仅 `sort=new`（`created_at desc`）；未传排序沿用后端 `created_at asc`。`hot` 无点赞 / 评分 / 热度分列，不实现；非法排序值由后端 ValidationPipe 归 400，前端归一化时不把白名单外值拼进查询串。
- 可见性：读前先 `findResourceById` 校验；不存在 / 未发布 / 不可见抛 404 ProblemDetails，评论读取不绕过资源可见性。
- 隐藏过滤：SQL 固定 `hidden_at is null`；作者自删 / 隐藏不进公开列表，公开页不自删入口。

### 3.4 无证据字段（不建模型、不发请求）

`likeCount`、`liked`、`auditStatus`、`replyCount`、`rootId`、`nextCursor`、`namespace`、评分 / 热度分、`offset/limit` 游标分页：后端无列 / 无读模型证据，前端类型与投影均不出现。

## 4. 前端改动

- `src/types/common.ts`：新增 `PortalCommentSort = "new"`；`ResourceComment` 保持 `commentId/body/author/parentCommentId/createdAt/replies`，无证据字段不扩列。
- `src/apis/common.ts`：`normalizeCommentSort` 归一化（仅 `new` 进查询串，`hot` / 非法值 / 缺省回落）；`listResourceComments(type, id, sort?)` 按白名单拼 `?sort=new`，仍启用匿名重试；`createResourceComment` 写封装原样保留，不补点赞 / 上传端口。
- `src/hooks/common.ts` + `src/hooks/keys.ts`：`useResourceComments(type, id, sort?)` 接收排序；queryKey 纳入排序维度，缺省回落 `default`。
- `src/components/common/ResourceDetailView.tsx`：评论段补「最新优先 / 最早优先」排序切换；输入区字数上限对齐 500，渲染 `0 / 500` 计数；表情、图片两个轮廓按钮禁用未接线；文本框 `onFocus` 接 `requireLogin()`，匿名聚焦触发全局登录弹窗；评论项不渲染点赞控件。
- `src/apis/static-data.ts`：补充表情 / 图片 / 最新优先 / 最早优先文案锚点。

## 5. 边界与禁区

- 不接 `hot` 热门排序：无点赞 / 评分 / 热度分列，待后端评分契约。
- 不实现游标 / 分页（`offset/limit/nextCursor`）：本机评论读模型无分页证据。
- 不投影 `likeCount/liked/auditStatus/replyCount/rootId/namespace`；可见口径仅 `hidden_at is null`，不把审核状态搬上公开页。
- 发表 / 回复 / 点赞 / 图片上传保持 W04 未验证：轮廓按钮禁用，不发写请求、不接上传回调、不做计数乐观更新。
- 不实现作者自删公开入口；该入口仅属管理控制台范围。

## 6. 回归覆盖（`tests/portal-comments.test.tsx`，8 例）

- 两层组装：父评论 + 一条楼中楼回复按 `parentComment` 嵌套；空列表回落空树，不伪造楼层或回复计数。
- 排序：`sort=new` 请求带 `sort=new`；缺省请求不带排序参数；`hot/latest/undefined` 归一化回落。
- 无证据字段剥离：DTO 夹带 `likeCount/liked/auditStatus/replyCount/rootId/nextCursor/namespace` 时页面模型均不出现。
- 输入区轮廓：两层评论可见；`0 / 500` 计数；表情 / 图片按钮禁用；无点赞按钮。
- 排序切换：最新优先发 `sort=new`；最早优先回落不带排序参数。
- 游客拦截：匿名聚焦输入框打开登录弹窗，不直接进入写链路。

## 7. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-021.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 见 §7.1 |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §7.1 | 区分基线既有与新增 |

### 7.1 测试与 lint 明细

- `vitest run`：12 文件 / 125 用例通过（新增 `portal-comments.test.tsx` 8 例）。
- `lint`：eslint 0 error / 5 warning，均为 `src/components/ui/*` react-refresh 基线既有告警；`lint:styles` 唯一失败为 `HomePage.tsx` 既有内联 style 基线问题；本任务新增 / 修改文件无新增告警。

## 8. 未验证项与缺口

- 发表 / 回复 / 点赞 / 图片上传写链路：W04 停止点保留，本轮未验证，不当已实现。
- 后端运行时鉴权 / 委托 / 审计落库、真实 PostgreSQL 评论样本与隐藏 / 回复关系，离线环境未验证。
- `sort=hot`、游标分页、回复计数 / 预览包裹、命名空间：待后端契约。
- 真实联调 / DB 背靠背；E2E、SSR / SEO 未覆盖。
