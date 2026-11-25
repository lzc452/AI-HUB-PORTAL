# T-P3-029 验签公开文档签名轮廓与 about/updates 404 占位前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-029 |
| record_id | `reczz28dTVrBDXOP` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 七字段白名单轮廓 + 受控空态预留；about/updates 404 占位保留标题；本机无签名数据面/端点/公钥入口，不新增假 API |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | 锁定提交 `fec71cf0a2646b96ab3b2c641c2ae35bb60a8766`；基线文档 `AI-HUB-PLATFORM/docs/execution/T-P3-029-doc-signature-placeholder.md`；文档路由 `GET /internal/portal/docs/:pageKey` 既有 `@OptionalAuth()` 匿名只读 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |

## 1. 操作目标

台账目标域为验签公开文档签名轮廓，以及 about/updates 占位页。后端基线裁决：

- 本机**无**文档签名表/列/读取端点/公钥分发入口；审计 schema、契约层、控制器/服务/仓储/投影均未发现签名数据面。
- 目标侧签名响应体七字段：`content_hash`、`hash_version`、`key_id`、`payload`（JSON 字符串信封）、`signature`、`signed`（布尔）、`signed_at`（epoch 毫秒）；仅登记字段轮廓，样本哈希/签名/时间戳不落入本机代码。
- about/updates 为已登记文档占位，404 属占位语义，不断言页面已被后端删除，不补下线/移除状态字段。

## 2. 对照来源（只读）

- 后端证据：PLATFORM 提交 `fec71cf0`；`scripts/p3-029-doc-signature-placeholder-baseline.test.mjs` 7 例静态断言；anonymous e2e 签名端点未注册 404、未登记 pageKey 404、updates 占位匿名可读。
- 基线文档：`T-P3-029-doc-signature-placeholder.md` §2 证据对照、§3 鉴权边界、§4 边界禁区。
- 台账任务：NDJSON 第 29 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）。
- 本机既有：026 提交 `0ee6b98` 落地的文档链路 `getContentPage` / `useContentPageQuery` / `ContentPageView`；路由白名单 `tutorials/about/updates`。

## 3. 前端改动

### 3.1 签名轮廓预留（`src/pages/docs/verify-signature-outline.ts`、`src/components/docs/SignatureOutlineSection.tsx`，新增）

- 白名单模块逐项登记七字段键名、中文标签与说明；不含示例哈希/签名/时间戳样本。
- 轮廓组件只渲染字段轮廓与受控空态：不取数、不发签名/公钥请求、不导入密钥材料；不固化样本值，不下「验签通过/签名有效」结论；本轮不挂入任何页面。
- 应用制品 `artifactSignature`（上传链路）与登录挑战 `JwkPublicKey` 属独立域，未被文档签名链路复用或交叉投影。

### 3.2 占位标题与 404 分支（`src/pages/docs/doc-page-titles.ts`、`src/pages/docs/ContentPageView.tsx`）

- 新增已登记 pageKey 占位标题表：`tutorials → 使用指南`、`about → 关于我们`、`updates → 更新日志`。
- `ContentPageView` 区分 404：`ApiError.status === 404` 进入占位态，保留标题与侧目录，正文为占位空态文案；非 404 错误仍走 `ErrorState` 重试。
- 占位文案只表述「内容暂未发布、是否上线以后端文档装配为准」，不出现「已删除/下线」断言。

### 3.3 文案与集成报告

- `src/apis/static-data.ts`：`copy.docs` 补占位标题/说明、签名空态/标题/说明文案。
- `src/apis/API-INTEGRATION-REPORT.md`：docs 行补 404 占位语义；登记目标签名端点为未注册预留草案，七字段白名单与禁区边界。

### 3.4 未改动项

- 未新增签名读取函数/路由/fixture 签名数据；未登记 `jwks`/公钥读取端点；未注册 `/docs/verify-signature` 页面路由。
- 未接密钥材料、未执行验签命令、未补 about/updates 正文段落或 SEO 推断。

## 4. 边界与禁区

- 不生成真实签名；不伪造 `content_hash/hash_version/key_id/payload/signature/signed/signed_at` 任一值；不把应用制品 `artifactSignature` 当文档签名。
- 不推断公钥分发路径，不登记公钥端点；不宣称当前签名可验。
- 不把 about/updates 的 404 占位断言为后端已删除页面；不补下线/移除状态字段。
- 签名数据模型、`payload` 信封版本口径、`hash_version` 语义在本机无落地，待后端契约或受控环境证据就绪后再接公开只读。

## 5. 回归覆盖（`tests/portal-doc-signature.test.tsx`，9 例）

- 白名单：七字段键序与基线一致，标签/说明非空；字段值不含示例哈希/签名/时间戳样本。
- 轮廓：渲染七字段键与受控空态；不含「验签通过/签名有效/已验证」措辞；渲染后不产生签名或 jwks 请求。
- 占位：about 404 保留「关于我们」标题与空态、无告警、不出现「已删除」、匿名不弹窗；updates 404 保留「更新日志」。
- 非 404（500）仍进入错误态并保留重试入口；未登记 pageKey 返回 404 信封按错误边界处理；匿名读取已登记文档不弹窗。
- 适配既有 `tests/portal-guide.test.tsx`：原 404 错误态断言改为占位标题断言，另补 500 错误态用例。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-029.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 20 文件 / 199 用例全部通过（含本轮新增 9 例；指南套件净增 1 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：20 个测试文件 / 199 用例全部通过（028 基线 19 文件 189 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 签名表/契约：目标侧签名数据模型、`payload` 信封结构版本口径、`hash_version` 语义在本机无落地；待后端契约或受控环境证据就绪后再实现公开只读。
- 公钥入口：未捕获公钥分发地址；验签命令可执行性、签名算法与密钥轮换口径未核验，本轮不登记校验交互。
- about/updates 后端配置：页面是否下线以后端 `portal_content_pages` 装配与配置为准；当前仅确认路由已登记、占位组件保留标题。
- 目标签名响应体样本值属外部站点演示数据，未写入本机任何 fixture 或测试断言。
- 轮廓组件尚未接入任何页面；真实 PostgreSQL 装配、E2E、SSR/SEO 未跑。
