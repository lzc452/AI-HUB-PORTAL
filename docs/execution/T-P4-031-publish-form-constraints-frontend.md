# T-P4-031 发布表单字段与约束对齐前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P4-031 |
| record_id | `reczz28dTVrBCWo6` |
| 阶段 | P4 发布审核 |
| 状态 | 对齐既有 Zod 草稿约束；截图上传在客户端按 BE screenshot 策略预校验（类型/体积）并回填字段级错误；技能包文件约束与上传方式仅登记草案，未接线上传链路 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | BE 基线 PLATFORM HEAD `c52e621027429ac138df0db70caba2c71a15e6f5`（T-P4-030 发布页游客认证边界证据对齐）；截图策略对照 `packages/server/src/application/upload-policy.ts` screenshot kind（10 MB、png/jpeg/webp、禁 SVG）；发布草稿/版本/提交端点在类级 `@Authenticated()` 之下；本任务无 031 专属后端 commit |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为发布表单字段与约束。基线裁决：

- 对齐普通发布表单已有客户端约束：slug 仅小写字母/数字/连字符；显示名称必填；描述、标签、版本号、变更说明按既有 Zod 规则校验；版本号默认 `1.0.0`。
- 非法 slug、超量/非白名单截图在前端拦截并给出字段级提示；拒绝发生在创建上传会话之前，不发起上传请求，不伪造扫描或发布成功结果。
- 目标轮廓中本机尚无通道的规则（技能包须含 SKILL.md、最多 200 文件、总计 ≤10.00 MB；本地上传/GitHub 导入页签）仅登记为客户端草案；未观察到的服务端校验规则不补。

## 2. 对照来源（只读）

- 台账记录：record `reczz28dTVrBCWo6`；执行步骤 1–6（上传方式页签、文件约束、slug 规则、名称/图标/概述/分类/描述/版本/变更说明、字段级 issues 回填、GitHub 导入未测试）。
- 后端策略：`upload-policy.ts` screenshot kind `maxSizeBytes = 10 MB`，`allowedMimeTypes = image/png / image/jpeg / image/webp`，`svgAllowed = false`；attachment/artifact 等其他 kind 策略不在本发布向导截图链路内复用。
- 本机既有：`publishDraftSchema`（`src/schemas/dashboard.ts`）已含 slug/name/description/tags/version/changelog/repositoryUrl 正则与长度约束；`ISSUE_FIELD_MAP` 把服务端 issues.path 映射回表单字段；发布页六步向导与三段式上传链路。
- 风险口径：服务端文件校验（类型/体积/密文扫描/重复 slug）结果不可见；`_meta.json`/`_skillhub_meta.json` 是否被接受或剥离未验证；GitHub 导入分支未走查。

## 3. 前端改动

### 3.1 约束草案模块（`src/apis/publish-constraints.ts`，新增）

- `SCREENSHOT_UPLOAD_POLICY`：10 MB 上限，MIME 白名单 png/jpeg/webp，对齐 BE screenshot kind。
- `validateScreenshotUpload({ fileName, mimeType, sizeBytes })`：纯函数，返回字段级错误文案或 `null`；不发起请求、不导入密钥、不产出扫描结论。
- `SKILL_BUNDLE_POLICY`：`requiredEntry = SKILL.md`、`maxFiles = 200`、`maxTotalBytes = 10 MB`；目标轮廓草案，当前非 App 上传步骤仍为占位。
- `PUBLISH_UPLOAD_SOURCES`：本地上传 `ready: true`，从 GitHub 导入 `ready: false`（未走查，不接端点）。

### 3.2 发布页预校验（`src/pages/dashboard/PublishPage.tsx`）

- `uploadFiles` 在创建上传会话前逐文件调用预校验；任一文件被拒即 `form.setError("screenshotAssetIdsText", …)` 回填字段级原因、toast 提示并 `return`，不进入三段式上传。
- 文件选择器 `accept` 收窄为 `image/png,image/jpeg,image/webp`；上传步骤提示改用约束文案。
- 既有守卫、脏数据保护、草稿/版本/提交链路未改动；未登录分支仍由 030 AuthGuard 拦截。

### 3.3 文案（`src/apis/static-data.ts`）

- `uploadNote` 对齐「截图支持 PNG、JPEG、WebP，单张不超过 10 MB」；新增 `uploadRejected` 字段级拒绝提示。

### 3.4 未改动项

- 未收紧或放宽既有 Zod 规则（版本号正则沿用基线；未把 `v1.0.0` 等字母前缀判为非法）。
- 未新增技能文件上传、GitHub 导入、分类二级多选、图标裁剪或概述可选化等本机无契约的字段/链路。
- 未执行真实发布、上传、提交或审核动作。

## 4. 边界与禁区

- 本地预校验通过不代表服务端 MIME/魔数/ClamAV 扫描通过；不在前端渲染「扫描通过」结论。
- 技能包 200 文件 / 10 MB / SKILL.md 为目标轮廓草案，未接入上传计数或打包校验；GitHub 导入保持未就绪轮廓，不拼端点、不伪造分支结果。
- 重复 slug、密文扫描、`_meta.json` 接受/剥离等服务端规则在本机不可见，前端不预判、不报错冒充服务端判定。
- 分类「1 主 ≤3 副」、概述非必须、图标预设/自定义等目标轮廓条目在本机草稿模型与 BE DTO 中无对应证据，本轮不落地为表单控件。

## 5. 回归覆盖（`tests/portal-publish-constraints.test.tsx`，24 例）

- Schema：合法 native 草稿通过且版本默认 `1.0.0`；非法 slug（大写/空格/下划线/尾连字符/双连字符/中文等）定位 slug 字段；非法版本号定位 version；名称/说明/变更说明过短各自定位字段；非法仓库 URL 定位 repositoryUrl。
- 截图预校验：png/jpeg/webp 达标通过；gif/svg 类型拒绝；超过 10 MB 拒绝；空/NaN 体积拒绝；策略常量与 BE screenshot kind 对齐。
- 草案轮廓：技能包 SKILL.md/200 文件/10 MB 常量登记；本地上传就绪、GitHub 未就绪；拒绝文案与 10 MB 提示已登记。
- 登录后可见与无写请求：沿用 030 守卫回归（`tests/portal-publish-gate.test.tsx`），已登录放行 Outlet；本轮新增代码不在挂载期发草稿/版本/提交/上传请求。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-031.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 22 文件 / 228 用例全部通过（含本轮新增 24 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：22 个测试文件 / 228 用例全部通过（030 基线 21 文件 204 用例，净增 1 文件 24 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增/改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 服务端规则：重复 slug 唯一性、密文/魔数扫描结果、`_meta.json`/`_skillhub_meta.json` 接受或剥离、技能包服务端计数/体积校验，本机不可见，待后端契约或受控环境证据。
- 目标轮廓未落地：技能文件上传通道、GitHub 导入分支、分类二级多选、概述可选、图标预设/自定义裁剪、非 App 资产关联；均无本机草稿模型或端点证据。
- 真实 PG 装配、浏览器 E2E、SSR/SEO、真实 .env/.secrets/凭据未跑；本轮未执行真实发布/上传/提交。
