# Handoff checkpoint — 2026-08-28 16:20

## 已完成（带证据）

- PortalResourceItem、ActorContext、Dashboard/部门/技能包/App Hunt DTO 适配已实现；`hasVoted`、技能条目 owner、内容 summary 已消费 v1.1 契约。
- fixtures 默认关闭、ApiError 保留 `issues`、发布缓存失效和 401 路由恢复已有实现。
- `npm run typecheck`、`npm run lint`、`npm test -- --run`（30/30）、`npm run build`、`npm run test:sites`（4/4）有通过证据；lint 只有 5 个既有 shadcn Fast Refresh warning。
- Fixture Playwright desktop/mobile 分别 10/10 通过；后续按用户要求不再运行 E2E。

## 当前 Wave

- 真实联调适配已完成，当前仅需后端测试环境做浏览器冒烟验收。

## 未完成/阻塞

- 后端 `127.0.0.1:3000` 当前不可用，无法验证真实 Cookie、密码登录、扫描和 `in_review` 状态；不连接生产数据库。
- 审核队列查询和审核 UI 仍不在 Portal 一期范围，继续由外部控制台消费已有生命周期 API。

---

# Handoff checkpoint — 2026-11-24 19:50（W0/P0 复刻基线工作包）

## 已完成（带证据，均为 PORTAL 仓独立提交）

- 分支 `feature-doubao-work-develop`，基点 `7447bd9e233b82641323a1535781389f5e9de77e`；本轮 4 个提交逐任务隔离，索引干净，既有工作树改动全部保留。
- T-P0-001（`reczz28dTVgHKcWv`）证据基线与 X01/X02 排除登记；commit `cd240f0d731221ab875a537d3242df5cc92206dc`；`node docs/execution/tools/check-T-P0-001.mjs` 退出码 0。
- T-P0-002（`reczz28dTVgHJwRK`）本机只读基线与未验证边界；commit `16a6e70f7caaa2e2de02f6e562cdcb64469de278`；`node docs/execution/tools/check-T-P0-002.mjs` 退出码 0；快照哈希本地重算一致，历史基线 HEAD 与当前 HEAD 分列。
- T-P0-003（`reczz28dTVgHLhUf`）追踪链建账；commit `7c08d4529232407402a97d18e4b31cd257bf74ff`；`node docs/execution/tools/check-T-P0-003.mjs` 退出码 0；跨表引用 189 条闭环。
- T-P0-004（`reczz28dTVgHO1Iw`）可复用资产盘点；commit `cfdd1403fb04a7da69cf7b71d421c8711ffbdd01`；`node docs/execution/tools/check-T-P0-004.mjs` 退出码 0；PLATFORM 仓无新增产物。
- 执行记录与脚本目录：`docs/execution/`（每任务一 md + 一 `tools/check-T-P0-00X.mjs`）。

## 当前 Wave

- P0 基线与保护 4 项已闭环；下一 Wave 为 P1 契约与数据（任务台账 4 项），启动前先复核 plan-data 契约锚点与 PLATFORM contracts 现状。

## 未完成/阻塞（保持原状态，未伪装完成）

- runtime 全程未验证：未运行 dev/build/test/迁移/真实后端联调；快照不含 node_modules/dist 与未跟踪条目。
- 台账遗留缺口：W-02（T-P5-040 未挂接 08 G 表）、W-04（MAP-M23/A-034 挂接 054/055 未对齐）、W-01（MAP-M13 表名 platform_users 应为 employees/user_sessions）、W-03/W-05/W-06；均属后续 Wave，本包未改台账数据。
- 待确认 8 条、阻塞 1 条（T-P8-053）状态未变；AGENTS.md 禁恢复关注/实名/API Key 页面与台账草案任务冲突，需授权方拍板；老 research/design-refs 不含 P6/P7 新模块视觉证据；10-14 审计 P0 现状未复核。
- 记忆文件 `.ai-memory/20261124/daily.md`、本 handoff 为本地留存，未 `git add`；后续提交注意继续隔离。

---

## 返修追加 — 2026-11-24 20:15（T-P0-002 validation-fix）

- 缺陷：`check-T-P0-002.mjs` 原将执行时点 HEAD 断言为等于当前 HEAD，后续提交即失败。已改为登记 HEAD 为固定证据值，`git cat-file -t` 验存在、`git merge-base --is-ancestor` 验为当前 HEAD 祖先；历史基线 HEAD、当前分支、快照 SHA256/文件数仍照常核验。
- 返修提交：`4287b8f15e82852b22d2e3897c71d11d663b7488`（仅含 002 md + 脚本）；原提交 `16a6e70f7caaa2e2de02f6e562cdcb64469de278` 保留，未 rebase/amend/reset。
- 提交后 HEAD `4287b8f` 下四脚本 001/002/003/004 两轮重跑均退出码 0；飞书 002 状态「已完成」，提交记录并列 original 与 validation-fix 双 hash，已回读一致。

---

## Handoff checkpoint — 2026-11-24 19:53（W1/P1 契约与数据门户切片）

### 已完成（PORTAL 仓独立提交，逐任务隔离）

- T-P1-005 `reczz28dTVgHKhv5`: commit `108b4b3fea9a546d1509417f1f96ab49e290293a`；双信封/双分页/契约入口复核；专属脚本退出 0。
- T-P1-007 `reczz28dTVjCOvvu`: commit `af3b09dd2e70c667de7d870e517c3fb117f6155d`；双 wire 证据 + 适配层边界 + 1 例匿名 401 测试；专属脚本退出 0；全量 test 56/56。
- T-P1-008 `reczz28dTVjCMxxe`: commit `8d353b3a7e6d986ae21cdfe5e6c75c3fd4e3253a`；目录契约草案 + 替换边界；专属脚本退出 0。
- 提交后门禁：typecheck 0、test 56/56、build 0；lint 仅基线既有 5 warning + HomePage style 失败，无新增。

### 未完成/阻塞（不得标完成）

- T-P1-006 纯后端，门户仓不处理。
- BE 委托 ApplicationService 与 Outbox/审计落库运行时生效性：门户仓不可验证，unverified。
- 目标 `/api/v1/auth/me` 已登录响应体字段未留存；`LOGIN_RATE_LIMITED` 是否入契约码集合待 contracts/后端对齐。
- 信封 `details/fieldErrors/type/title` 未投影；目标 13 分类映射与目录端点待后端契约，静态枚举暂不替换；生产链路分类筛选上送/过滤归 T-P3-018。
- 未跑真实 E2E、未连生产服务/数据库；不主张运行时或真实联调已验证。

### 恢复入口

- 首读：`docs/execution/T-P1-005/007/008` 三份 md；门禁日志在 agent artifacts `logs/p1-final-*.txt`。
- 命令：`npm run typecheck` / `npm test` / `npm run lint` / `npm run build`；专属脚本 `docs/execution/tools/check-T-P1-00{5,7,8}.mjs`。
- 保护：禁止 reset/checkout/clean/stash；既有工作树改动与未跟踪条目保持；`.ai-memory` 不入提交。

---

## Handoff checkpoint — 2026-11-24 本轮收尾（P0 + P1 部分）

### 最终代码与飞书一致状态

- 两仓均为 `feature-doubao-work-develop`。PORTAL HEAD `8d353b3a7e6d986ae21cdfe5e6c75c3fd4e3253a`；PLATFORM HEAD `d3839e33b8f6e4c74c64696bc82573118e7a400f`。
- 飞书 55 项最终回读：已完成 7、待确认 8、未开始 39、阻塞 1、进行中 0。已完成 T-P0-001/002/003/004 与 T-P1-005/006/007；T-P1-008 恢复未开始并登记部分草案，其他任务未改。
- T-P1-005：PORTAL `108b4b3fea9a546d1509417f1f96ab49e290293a` + PLATFORM `037b079b4de9fc400485127af3e3b8996bfa1b54`；主控重跑门户校验 PASS、后端静态 8/8。
- T-P1-006：PLATFORM `aa2a25d8637184cc5eb520a34b72537f84bfe406`；静态 4/4、database 纯单元 361/361；未连库、未迁移。
- T-P1-007：PORTAL `af3b09dd2e70c667de7d870e517c3fb117f6155d` + PLATFORM `d3839e33b8f6e4c74c64696bc82573118e7a400f`；门户全量 56/56、后端定向 71/71；主控合并静态复核 17/17。
- T-P0-002 另有可重复校验返修 `4287b8f15e82852b22d2e3897c71d11d663b7488`；原提交与返修均已写入飞书。

### 未完成与恢复入口

- T-P1-008：PORTAL 部分草案提交 `8d353b3a7e6d986ae21cdfe5e6c75c3fd4e3253a`，专属校验 PASS；PLATFORM 尚有未提交草案 `docs/execution/T-P1-008-category-contract-baseline.md` 与 `scripts/p1-008-category-contract-baseline.test.mjs`，跨端契约/端点未验收，整体未完成，禁止直接标完成。下一步先审查这两份未提交草案、运行专属校验并按任务验收决定是否纳入独立提交。
- P2–P8 未启动。待确认 8 项与 T-P8-053 阻塞项保持原状态；关注/实名/API Key 页面与 AGENTS.md 禁令冲突仍需产品确认。
- 未做真实后端 E2E、数据库背靠背、迁移、生产部署或真实写链路。PORTAL lint 仍有基线既有 HomePage style 失败和 5 条 Fast Refresh warning；不得表述为全仓 lint 全绿。
- 用户既有修改/未跟踪文件全部保留；`.ai-memory` 与本收尾记录未纳入任务提交。禁止 reset/checkout/clean/stash。

---

## Handoff checkpoint — 2026-11-25 T-P1-008 前端收尾

### 提交与状态

- PORTAL 分支 `feature-doubao-work-develop`；T-P1-008 前端提交 `de6af83c0d5f974cc64a4d3a7d757d8cb6ea2b49`（父 `8d353b3a7e6d986ae21cdfe5e6c75c3fd4e3253a`）；record_id `reczz28dTVjCMxxe`。
- 分类选项已从静态 `resourceCategories` 切换到 `GET /internal/portal/categories` 适配层；冻结契约 `{count, items:{categoryId,name,isHot}[]}`，无 resourceType 参数。
- 15 个本任务文件入提交；`tests/catalog-categories.test.tsx` 9 例。

### 门禁结果（工作树实测）

- `node docs/execution/tools/check-T-P1-008.mjs` → 0 PASS。
- `npm run typecheck` → 0；`npx vitest run` → 0（4 文件 65 例）；`npm run build` → 0。
- `npm run lint` → 1 为基线既有：eslint 0 error / 5 warning（ui/* react-refresh），lint:styles 仅 HomePage.tsx 内联 style；无新增问题。

### 保留边界与未验证

- 列表 `categoryId` 上送归 T-P3-018，本轮未实现；未回填目标 13 分类；未知 categoryId 不做映射；fixture 仅离线态。
- 未验证：后端运行时鉴权/委托/目录/审计/Outbox 落库生效性、真实分类全集与映射、真实联调/DB 背靠背/E2E；响应形状若后端调整需复核 `src/apis/catalog.ts` 投影。
- keys.ts 其余 key 定义属用户既有未跟踪重构，未混入本提交；static-data.ts / ResourceListView.tsx 的既有脏 hunk 仍在工作树未暂存。`.ai-memory` 未入提交；禁止 reset/checkout/clean/stash。


---

## Handoff checkpoint — 2026-11-25 T-P2-009 文档渲染审计收尾

### 提交与状态

- PORTAL 分支 `feature-doubao-work-develop`；T-P2-009 提交 `63035dc1121ee50bc714a6f112365a032eae4dba`（父 `de6af83c0d5f974cc64a4d3a7d757d8cb6ea2b49`）。
- 口径偏差：计划台账 T-P2-009(`reczz28dTVjCPzDN`)是登录守卫(G-01 受控)；本轮委派为文档渲染/页面语义核对，关联 T-P3-026 `reczz28dTVrBDZJJ`、T-P3-029 `reczz28dTVrBDXOP`。守卫模块未触碰。
- 5 个本任务文件入提交；`tests/docs-content.test.tsx` 6 例。

### 门禁结果（工作树实测）

- `node docs/execution/tools/check-T-P2-009.mjs` → 0 PASS。
- `npm run typecheck` → 0；`npm test` → 0（5 文件 71 例）；`npm run test:sites` → 0（4 例）；`npm run build` → 0。
- `npm run lint` → 1 为基线既有：eslint 0 error / 5 warning（ui/* react-refresh），lint:styles 仅 HomePage.tsx 内联 style；无新增问题。

### 保留边界与未验证

- 页内章节锚点 slug、内部链接接 Router、外部链接 target/rel：无证据形态，归 T-P3-026；XLSX/PPT/PDF 附件预览与下载回退：门户无既有表面，未新增；about/updates 404 占位归 T-P3-029。
- 未验证：文档正文结构/章节顺序/锚点、链接目标行为、二进制附件回退形态、后端 docs 运行时鉴权与落库、真实联调/DB 背靠背/E2E；DTO 字段若调整需复核 `src/apis/docs.ts` 投影。
- ContentPageView 用户既有排版重构 hunk、MarkdownContent/DetailTabs/hooks/docs 脏改动仍在工作树未暂存；`.ai-memory` 未入提交；禁止 reset/checkout/clean/stash。

---

## Handoff checkpoint — 2026-11-25 T-P2-009 真正守卫切片收尾

### 提交与状态

- PORTAL 分支 `feature-doubao-work-develop`；真正 T-P2-009(`reczz28dTVjCPzDN`) 提交 `7d475a31929885889e8d40d2ac6511efd71f63ef`，父 `f5396d0ecee5ae7e30beb06a79cd64de89146ed6`。
- 前置 amend：误派生文档渲染提交已改名 `f5396d0e`（T-P3-026 预备，不计完成），树与 63035dc 相同；`docs/execution/T-P2-009-content-render-audit.md`、`check-T-P2-009.mjs`、`tests/docs-content.test.tsx`、`src/apis/docs.ts`、`ContentPageView.tsx` 路径暂留，后续 026 复用。
- 本提交 4 文件：`src/apis/session.ts`、`tests/auth-guard-flow.test.tsx`、`docs/execution/T-P2-009-guard-login-gate.md`、`docs/execution/tools/check-T-P2-009-guard.mjs`。

### 门禁结果（工作树实测）

- `node docs/execution/tools/check-T-P2-009-guard.mjs` → 0 PASS。
- `npm run typecheck` → 0；`npm test` → 0（6 文件 79 例，新增 8）；`npm run test:sites` → 0（4/4）；`npm run build` → 0。
- `npm run lint` → 1 为基线既有：eslint 0 error / 5 warning（ui/* react-refresh），lint:styles 仅 HomePage.tsx 内联 style；无新增问题。

### 保留边界与未验证

- 守卫/补发/三分支/触发点已核对就位；唯一源码改动：handleUnauthorized 弹窗已开时保留原 onSuccess/returnTo，不二次覆盖。
- 微信/手机/团队通道未实测，归 T-P2-011/014，未实现；useRequireLogin pending 竞态观察未复现，留 T-P2-010 复核。
- 未验证：后端运行时鉴权/委托/审计落库、真实联调/DB 背靠背/E2E。
- session.ts 用户 key relocation hunk、其余 74 条脏改动仍在工作树未暂存；`.ai-memory` 未入提交；禁止 reset/checkout/clean/stash。
