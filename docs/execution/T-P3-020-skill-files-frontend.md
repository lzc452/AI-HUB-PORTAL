# T-P3-020 前端技能文件树清单与单文件预览适配

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-020 |
| record_id | `reczz28dTVoVbvl5` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 技能文件清单 / 单文件预览接本机公开只读端点；扁平文件名渲染，二进制与扫描未通过不外流；目录分组 / 签名下载 / 校验结论未实现 |
| 分支 | `feature-doubao-work-develop` |
| 后端契约提交 | PLATFORM `702a6eab719aec123755e91725087b5cc8c39dcb` |
| 环境 | 1399-IT-100158；Node v22.23.2；后端运行时 / 真实联调未验证 |

## 1. 操作目标

把详情页「代码」页签的技能文件树从离线 fixture 内嵌内容切到清单 + 单文件预览两条本机公开只读端点；节点身份与字段按后端 `portal_skill_files` 投影对齐；预览头展示大小 / MIME / 版本 / 扫描状态 / SHA-256 / 截断标记；二进制、扫描未通过、超限截断时不外流内容。App / Plugin / MCP 无文件端点契约，沿用既有 fixture 内嵌节点，不补目录树或下载链路。

## 2. 对照来源（只读）

- 后端契约：PLATFORM 仓提交 `702a6eab719aec123755e91725087b5cc8c39dcb`；后端基线 `docs/execution/T-P3-020-skill-files-baseline.md`（字段表 / 可见性 / 路径守卫 / 文本判定 / 扫描门禁 / 256 KiB 截断 / 禁区）。
- 台账任务：NDJSON 第 20 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）；目标端点 `/api/v1/skills/<slug>/files`、`/file`（302 跟随）为旧仓参考，本机落点见 §3。
- 本机现状：`src/components/common/{ResourceCodeViewer,SkillCodeViewer}.tsx`、`src/components/common/ResourceDetailView.tsx`、`src/apis/skills.ts`、`src/apis/fixtures.ts`、`src/types/common.ts`、`src/hooks/skills.ts`、`src/hooks/keys.ts`。

## 3. 后端契约要点（702a6ea）

### 3.1 本机落点与响应形状

- 清单：`GET /internal/portal/skills/:ownerEmployeeId/:slug/files?version=` → `{ items: PortalSkillFileItemDto[], total: number }`；空树 `{ items: [], total: 0 }`。
- 预览：`GET /internal/portal/skills/:ownerEmployeeId/:slug/file?path=&version=` → `PortalSkillFilePreviewDto`。
- 两条路由均 `@OptionalAuth` + null actor 委托；匿名可访问，`allowAnonymousRetry: true`。

### 3.2 字段投影

| 后端列 / 字段 | 前端页面模型 | 说明 |
|---|---|---|
| `skill_file_id` | `fileId` | 节点身份 |
| `name`（表内扁平文件名） | `path` | 表无目录层级列，前端按扁平文件名展示 |
| `size_bytes` | `sizeBytes` | 数字，预览头按 B / KB / MB 格式化 |
| `sha256` | `sha256` | 字符串或 `null`；只回传短值展示，不做完整性校验 |
| `mime_type` | `mimeType` | 文本 / 二进制判定依据之一 |
| `scan_status` | `scanStatus` | `pending / passed / failed` 白名单收敛 |
| 版本关联 | `version` | 版本标签字符串 |
| `language` | `language` | Markdown / json / typescript / javascript / text / undefined |
| `binary` | `binary` | 二进制标记 |
| `truncated` | `truncated` | 256 KiB 超限截断标记 |
| `content` | `content` | 文本解码字符串；二进制 / 扫描未通过 / 超限外均可能为 `null` |

### 3.3 可见性与异常边界

- 不存在 / 未发布 / 不可见：清单为空或单文件 404 ProblemDetails（`PORTAL_RESOURCE_NOT_FOUND`）。
- 非法路径（空、`/`、`\`、NUL、`.`、`..` 段）：400（`PORTAL_FILE_PATH_INVALID`），不触达仓储。
- 文本判定：MIME 属 `text/*`、json/xml/yaml，或扩展名 `md/markdown/txt/json/js/ts/tsx/jsx/yaml/yml/xml/csv/log/sh/py/sql`；其余按二进制。
- 扫描门禁：仅 `passed` 的文本读取存储解码；`pending / failed` 不读存储，`content = null`。
- 截断：文本预览内存上限 256 KiB，超限取上限内字节，`truncated = true`；不落盘、不回外流、不触发下载。

## 4. 前端改动

- `src/types/common.ts`：新增 `PortalSkillFileItemDto` / `PortalSkillFilePreviewDto` DTO 与 `SkillFileItem` / `SkillFilePreview` 页面模型。
- `src/apis/skills.ts`：`listSkillFiles(owner, slug, version?)` 清单投影；`getSkillFilePreview(owner, slug, path, version?)` 预览投影；均启用匿名重试；fixture 分支离线保留。
- `src/apis/fixtures.ts`：`fixtureSkillFiles` 把既有内嵌 fixture 目录扁平展开为清单；`fixtureSkillFilePreview` 按 path 取内嵌文本，未命中按不可预览处理。
- `src/hooks/skills.ts` + `src/hooks/keys.ts`：`useSkillFilesQuery` 清单常驻；`useSkillFilePreviewQuery` 按选中 path 门控启用；key 集中在 `keys.ts`。
- `src/components/common/SkillCodeViewer.tsx`（新增）：扁平清单侧栏；选中后拉预览；预览头渲染路径、大小、MIME、版本、扫描状态、SHA-256 短值与截断标记；`binary || content == null` 时渲染占位，不进语法高亮；复制按钮仅在有文本内容时可用。
- `src/components/common/ResourceDetailView.tsx`：技能类型代码页签走 `SkillCodeViewer`（清单端点驱动）；App / Plugin / MCP 仍走既有 `ResourceCodeViewer` fixture 内嵌节点。
- `src/apis/static-data.ts`：补充文件树空态 / 二进制 / 不可预览 / 截断 / SHA-256 / 大小后缀文案。
- `scripts/check-style-architecture.mjs`：同属 `react-syntax-highlighter` API 对接的新组件加入内联 style 白名单。

## 5. 边界与禁区

- 不实现目录层级 / 分组展开：表无目录列证据，`path` 即文件名。
- 不实现 302 签名 URL / 存储跟随 / 下载按钮；预览经后端内存读取，签名链路未验证。
- 不做 sha256 完整性校验结论展示；短值原样回显。
- 不触达上传、下载计数、安装、收藏、评论、投票等写端口；不调用 recommendations / token-usage / starred 无契约子端点。
- 不回填目标目录 / 分类，不新增 migration、写库 SQL、权限码或存储桶约定；旧版本下载行为不补。

## 6. 回归覆盖（`tests/portal-skill-files.test.tsx`，11 例）

- 清单直连投影：`fileId/path/sizeBytes/sha256/mimeType/scanStatus/version`；URL 命中本机清单端点；无 recommendations / token-usage / starred 请求。
- 预览直连投影：`language/binary/truncated/content`；`path` 进入查询串。
- 正常清单 + 预览：扁平渲染文件名，选中后文本与元信息头（大小 / MIME / 版本 / 扫描 / SHA-256）可见。
- 超限截断：预览头「内容已截断」标记，正文仍渲染截断后内容。
- 二进制：`content = null`，渲染二进制占位，不进高亮。
- 扫描未通过：`content = null`，渲染暂不可预览占位，不暴露下载或校验结论。
- 空树：空态，不发预览请求。
- 清单 404：进入错误态，不渲染文件清单。
- 预览 400（非法路径）：预览区错误态，清单仍可见。
- 匿名 401：重试一次仍 401 后落错误态，不弹登录弹窗。
- 离线 fixture：清单扁平展开字段齐全，预览回传内嵌文本。

## 7. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-020.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 11 文件 / 117 用例通过（新增 11） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 1（基线既有） | eslint 0 error / 5 warning（均 `src/components/ui/*` react-refresh）；`lint:styles` 唯一失败为 `HomePage.tsx` 既有内联 style；新增文件无新增告警 |

## 8. 未验证项与缺口

- 后端运行时鉴权 / 委托 / 审计落库、真实 PostgreSQL 样本数据与 `storage_key` 可读取性，离线环境未验证。
- 真实联调 / DB 背靠背；清单召回口径与版本标签匹配。
- 目录层级 / 分组展开：表无目录列，前端暂按扁平文件名渲染。
- 302 签名 URL、存储跟随链路、下载按钮行为未验证，后端只提供内存预览。
- 其余文件类型支持范围未观察，不预声明；sha256 完整性校验结论属后续契约。
- E2E、SSR / SEO、唤起协议（提示词复制 / Zip / 本地 Agent 入口）、分享海报未覆盖。
