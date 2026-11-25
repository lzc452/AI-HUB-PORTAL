# T-P3-026 使用指南文档结构与章节顺序前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-026 |
| record_id | `reczz28dTVrBDZJJ` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 指南读链路既有；本轮对齐受控章节草案与锚点白名单，章节顺序/排除锚点/安全清理/404/匿名回归 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | **无 026 专属后端提交**；端点为既有 `GET /internal/portal/docs/:pageKey`（PLATFORM `portal.controller.ts:526-537`，白名单 `tutorials|about|updates`，`@OptionalAuth`，未知 pageKey 抛 `PORTAL_CONTENT_PAGE_NOT_FOUND`），对照 PLATFORM 当前基线 `fec71cf0a2646b96ab3b2c641c2ae35bb60a8766` |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；后端运行时 / 真实联调未验证 |
| 预备提交 | 悬空预备提交 `f5396d0ecee5ae7e30beb06a79cd64de89146ed6` 仅作内容预备，不计完成；其 docs 投影/空态/基础渲染护栏已吸收进既有 HEAD，本轮按任务口径补齐章节与锚点回归 |

## 1. 操作目标

台账目标域为 `/tutorials` 使用指南的章节结构与顺序、标题锚点与侧边目录。后端证据确认指南无独立业务 API，正文经既有 `GET /internal/portal/docs/:pageKey` 受控出口下发；前端复用 Markdown GFM + rehype-sanitize 渲染与站点级目录。本轮把章节对照登记为受控草案：发布准备 → 注册实名 → API Token → CLI 安装 → 连接服务 → 准备发布 → 更新 → 对话发布 → FAQ → 快捷入口；范围内主锚点 `#publish-via-cli` 登记对照，X01 排除模块锚点 `#trace-evaluation`（评测）、`#team-register-manage`（团队入驻）、`#skillpay-overview`（SkillPay）不复制进本指南。

## 2. 对照来源（只读）

- 后端证据：PLATFORM `portal.controller.ts:526-537` 与 `portal.service.ts` 文档读出口；白名单硬编码 `tutorials|about|updates`，无内容管理写端点。
- 基线文档：`docs/analysis/AI-HUB-PORTAL_SkillHub复刻_代码审计与迁移验收风险终版.md` §4.3.10（标题结构、无页内 `#anchor` 链接实证、现有前端实现与差距）；M11 章节顺序与排除锚点口径。
- 旧仓壳证据：`docs/analysis/.../evidence/rea/evidence/network/p0_shells/tutorials.html`（CLI/Agent 章节轮廓）。
- 台账任务：NDJSON 第 26 行（`tblQdf8fIgzCU4pi_20261124_182111_303.ndjson`）。

## 3. 前端改动

### 3.1 章节登记（`src/pages/docs/guide-outline.ts`，新增，仅 lazy 指南页引用）

- `GUIDE_CHAPTERS`：10 个章节按 M11 顺序登记 `anchor + label`；范围内主锚点 `publish-via-cli`。
- `GUIDE_IN_SCOPE_ANCHOR = "publish-via-cli"`。
- `EXCLUDED_GUIDE_ANCHORS = ["trace-evaluation", "team-register-manage", "skillpay-overview"]`；`isExcludedGuideAnchor` 守卫。
- 登记仅作离线 fixture 草案与回归核对；本机未接入标题 slug 插件与页内锚点跳转，不据此实现锚点导航。

### 3.2 离线演示数据（`src/apis/fixtures.ts`）

- `fixtureDocs.tutorials.markdown` 草案按 10 章节顺序重写；注册实名、API Token 仅作文档轮廓，不恢复独立实名认证页或 API Key 管理页；CLI 命令标注为文档示例、未在本机执行；正文不含排除模块锚点、`/dashboard/keys`、SkillPay 或企业专区入口。

### 3.3 未改动项

- `src/apis/docs.ts`：既有 `getContentPage` 公开读 + `allowAnonymousRetry` 保留；未新增写端点、未扩展 pageKey 白名单。
- `MarkdownContent`：既有 `remark-gfm` + `rehype-sanitize` 保留；未接入 `remark-slug`/`rehype-slug`，未回填页内锚点 id。
- 站点级 `docsNavigation` 侧边目录维持现状；未新增页面内标题级 TOC 与锚点跳转。

## 4. 边界与禁区

- 不恢复被禁页面/功能：独立实名认证页、API Key 管理页、企业专区、SkillPay、评测报告入口、大赛状态请求均不在指南内登记。
- CLI 真实安装/登录/发布命令不在本机执行，指南文案与测试不宣称命令已验证通过。
- 不实现指南内容管理写端点、草稿发布、多语言与版本化；不做 SSR/预渲染（既有 CSR 缺口）。
- 排除模块锚点只在排除清单登记，不出现在章节表、fixture 正文或指南链接中。

## 5. 回归覆盖（`tests/portal-guide.test.tsx`，8 例）

- 章节登记：`GUIDE_CHAPTERS` 标签顺序等于 M11 十章；主锚点 `publish-via-cli` 为首章锚点；排除锚点不进入章节表。
- fixture 草案：二级标题按登记顺序排列；排除锚点、`/dashboard/keys`、`skillpay`、`enterprise-zone` 不出现在受控正文。
- 读链路：匿名读取 `GET /internal/portal/docs/tutorials` 不触发登录弹窗；未知 pageKey 返回 404 信封 `PORTAL_CONTENT_PAGE_NOT_FOUND`；文档 404 进入错误态并保留重试入口，不弹窗。
- 渲染安全：GFM 标题按顺序渲染；`<script>` 与 `javascript:` 链接被 sanitize 清理；受控草案渲染时不出现排除模块锚点链接。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-026.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 17 文件 / 171 用例全部通过（含本轮新增 8 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：17 个测试文件 / 171 用例全部通过（含本轮 `tests/portal-guide.test.tsx` 8 例；025 基线为 16 文件 163 例）；既有 `tests/docs-content.test.tsx` 保留 GFM/不安全链接/脚本清理、加载/空/异常/正常态与目录导航断言。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 页内锚点跳转行为：旧仓实证未观察到 `#anchor` 链接；本机未接 slug 插件，章节锚点仅作登记对照，跳转未实现、未验证。
- 指南 SSR/预渲染、`og:*`/canonical/sitemap：现有 CSR SPA 缺口，本轮不补。
- 指南正文以真实后端受控文档为准；fixture 草案为离线轮廓，不代表线上文案。
- 实名/Token 入口形态以后续登录与凭证契约为准；本轮仅保留文档轮廓。
- CLI 安装/登录/发布命令未在本机执行；命令行工具可用性、内网连通性未验证。
- 指南多语言、版本化、草稿发布流程；内容管理写端点属后台能力，不在读者侧模块口径内。
- 真实 PG 文档种子样本、E2E、SSR/SEO 未跑。
