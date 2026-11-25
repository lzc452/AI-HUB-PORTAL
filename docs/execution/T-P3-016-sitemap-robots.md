# T-P3-016 sitemap/robots 路由登记对齐

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-016 |
| record_id | `reczz28dTVlnCF7o` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 门户 sitemap / robots 静态草案与打包校验就位；域名基准为内部占位，正式部署域名待确认 |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 计划 1–2（本仓承担 FE / 部署切片） |
| 负责人 | 前端测试伙伴 |
| 模块 | 路由登记 |
| 环境 | 1399-IT-100158；Node v22.23.2；runtime / 真实联调未验证 |

## 1. 操作目标

提供可访问的 `/sitemap.xml` 与 `/robots.txt` 静态草案；清单以目标 §4.1 登记的 19 条 loc 为参考基线，仅收录本机已上线的公开路由；保留 CSR 壳回退语义；404 回退行为与本机 worker 语义一致。SSR / CSR 形态仅登记，不反推后端。

## 2. 对照来源（只读）

- 目标证据：`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/sitemap.xml`、`robots.txt`；报告 §4.1（行 509-531）、§4.2（行 533-548）。
- 本机打包：`worker/index.js`、`scripts/prepare-sites-build.mjs`、`deploy/nginx.conf`、`tests/sites-worker.test.mjs`。
- 本机路由：`src/router/apps.tsx`、`skills.tsx`、`source.tsx`、`docs.tsx`。

## 3. 目标 19 条参考基线处置对照

| # | 目标 loc | 归属口径 | 本机 sitemap 处置 |
|---|---|---|---|
| 1 | `/` | 保留 | 收录 `/` |
| 2 | `/skills` | 保留 | 收录 `/skills` |
| 3 | `/skillpay` | 排除模块 | 不收录 |
| 4 | `/skillspackage` | 保留（本地路径 `/skillpackage`，术语「技能包」） | 收录 `/skillpackage` |
| 5 | `/soul` | 排除模块 | 不收录 |
| 6 | `/mcp` | 保留 | 收录 `/mcp` |
| 7 | `/contest` | 排除模块 | 不收录 |
| 8 | `/contest/skills` | 排除模块 | 不收录 |
| 9 | `/contest/winners` | 排除模块 | 不收录 |
| 10 | `/enterprise-zone` | 排除模块 | 不收录 |
| 11 | `/tutorials` | 保留 | 收录 `/tutorials` |
| 12 | `/updates` | 保留 | 收录 `/updates` |
| 13 | `/about` | 保留 | 收录 `/about` |
| 14 | `/docs/verify-signature` | 未观察到本机路由 | 不收录 |
| 15 | `/areas/618` | 排除运营专区 | 不收录 |
| 16 | `/areas/gaokao` | 排除运营专区 | 不收录 |
| 17 | `/areas/miniprogram` | 排除运营专区 | 不收录 |
| 18 | `/areas/featured` | 排除运营专区 | 不收录 |
| 19 | `/hermes` | 排除模块 | 不收录 |

本机自有公开列表 / 落地页（目标 sitemap 未列，按本机路由补登）：`/apps`、`/apps-hunt`、`/department-zone`、`/plugins`。动态详情路由（`:userId/:slug` 等）与受保护 dashboard 路由不收录。

## 4. 产物草案

### 4.1 `public/sitemap.xml`

- urlset namespace 遵循 `http://www.sitemaps.org/schemas/sitemap/0.9`。
- 共 11 条 loc：`/`、`/skills`、`/apps`、`/skillpackage`、`/plugins`、`/mcp`、`/apps-hunt`、`/department-zone`、`/tutorials`、`/updates`、`/about`。
- `changefreq` / `priority` 参照目标 §4.1 分级；`lastmod` 无可靠构建日期证据，暂不填写。
- 域名基准 `https://ai-hub.internal/` 为内部草案占位（沿用 fixtures 内部域名约定），正式部署域名确认后整体替换。

### 4.2 `public/robots.txt`

```text
User-agent: *
Disallow:
Sitemap: https://ai-hub.internal/sitemap.xml
```

- 三行规则与目标 robots 基线一致：全开放爬取、空 Disallow、Sitemap 指针。
- 未追加 `Disallow: /dashboard/`：目标基线为空 Disallow，dashboard 由路由鉴权守卫兜底，不在 robots 层额外收口。

### 4.3 打包与回退核对

- Vite `public/` 默认拷贝到 `dist/client/`；`scripts/prepare-sites-build.mjs` 在既有 `index.html` / `worker/index.js` / `.openai/hosting.json` 校验基础上，追加校验 `dist/client/sitemap.xml`、`dist/client/robots.txt` 就位。
- `worker/index.js` 保留既有语义：静态资产先走 `env.ASSETS.fetch`；仅当响应 404、`accept: text/html`、方法为 GET/HEAD 时回退 `/index.html`；非 HTML 404 与写请求不回退壳。sitemap / robots 作为静态资产直通，不进 SPA 回退。
- `deploy/nginx.conf`：`location /` 的 `try_files $uri $uri/ /index.html` 先命中根目录静态文件，sitemap / robots 按静态文件下发，未命中的未知前端路由再回退 `index.html`；`/healthz` 与 `/assets/` 既有规则不变。本轮未改 nginx 配置。

## 5. 执行步骤对照

1. 登记目标 19 条路由与 robots 规则 —— §3、§4.2。
2. 核对本机 SPA try_files 回退 —— §4.3 worker / nginx 语义。
3. 生成 sitemap 清单草案 —— §4.1。
4. 核对 nginx 静态缓存与 healthz —— §4.3，既有规则保留。
5. SSR / CSR 形态仅登记不反推后端 —— 本仓为纯 SPA（`createBrowserRouter`），不据此推断后端渲染。

## 6. 验收标准对照

- [x] sitemap / robots 可访问：构建后位于 `dist/client/`，worker 静态直通（`tests/sites-worker.test.mjs` 用例）。
- [x] 清单以 §4.1 19 条为参考基线：§3 逐条标注保留 / 排除 / 本机补登。
- [x] 404 回退行为与本机 worker 语义一致：未知 HTML 路由回退壳，非 HTML / POST 404 保持 404（既有 + 新增测试覆盖）。
- [ ] 正式部署域名与 sitemap 绝对 URL：待确认，当前为内部占位。

## 7. 校验命令与结果

- 专属校验脚本：`docs/execution/tools/check-T-P3-016.mjs`（纯 Node，只读扫描 sitemap loc 白名单、排除模块缺席、robots 三行规则、worker 回退语义、打包脚本校验）。
- 站点测试：`tests/sites-worker.test.mjs`，新增 `/sitemap.xml`、`/robots.txt` 静态直通用例与打包产物断言。

## 8. 风险与边界

- 不得把 CSR 空壳字节数当后端渲染证据：本仓 sitemap / robots 为静态草案，页面渲染形态未做 SSR 验证。
- 清单不得补入未观察路由：脚本 + 测试双重校验排除模块与未登记路径。
- 本任务未连后端、未跑真实 E2E / 爬虫联调；sitemap 相对部署域名的正确性待域名确认后复核。

## 9. 未完成 / 保留项

- 正式公开域名、`lastmod` 日期策略：待部署配置确认后补登。
- 目标 `/docs/verify-signature` 与邻接详情路由：本机无对应页面，不补死链。
- nginx 对 sitemap / robots 的独立缓存头策略：当前沿用 `location /` 规则，未单独调优。
