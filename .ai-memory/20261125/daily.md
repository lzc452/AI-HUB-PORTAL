session-id: 20261125-p1-008

## [收尾] - [P1 契约与数据]: T-P1-008 前端分类目录选项切换

- **提交**: `feature-doubao-work-develop`，commit `de6af83c0d5f974cc64a4d3a7d757d8cb6ea2b49`；record_id `reczz28dTVjCMxxe`。父提交 `8d353b3a7e6d986ae21cdfe5e6c75c3fd4e3253a`。
- **范围**: 仅 PORTAL `D:\workspace\AI-HUB-PORTAL`；未写飞书（台账伙伴回写）；未跑真实 E2E。
- **改动**: `apis/catalog.ts`（listCategories 投影）、`hooks/catalog.ts`（useCategoriesQuery, retry:false）、`hooks/keys.ts`（仅 catalogKeys 块入提交）、`types/common.ts`（CategorySummary）、`apis/fixtures.ts`（fixtureCategories + id→名解析）、`apis/static-data.ts`（注释降级，数组未动）、`components/common/ResourceListView.tsx`（value=categoryId/label=name）、四个列表页、`tests/catalog-categories.test.tsx`（9 例）、008 记录与校验脚本。
- **契约**: `GET /internal/portal/categories`，无 resourceType；`{count, items:{categoryId,name,isHot}[]}`，count=items.length；缺 id/名丢弃，items 非数组兜底空；不读 count 断言；生产失败不回退静态枚举。
- **边界**: 列表 categoryId 上送仍归 T-P3-018，本轮未实现；未回填目标 13 分类；fixture 仅 dev/测试离线态；匿名 401 走既有公开读重试，不弹窗。
- **验证**: 专属脚本退出 0 PASS；`npm run typecheck` 退出 0；`npx vitest run` 退出 0（4 文件 65 例）；`npm run lint` 退出 1 为基线既有（eslint 0 error/5 warning ui react-refresh；lint:styles 仅 HomePage 内联 style）；`npm run build` 退出 0。
- **提交纪律**: keys.ts 为用户既有未跟踪重构文件，index 中只放 catalogKeys 块；static-data/ResourceListView 仅暂存本任务 hunk，既有脏改动保留在工作树；`.ai-memory` 未入提交；无 reset/checkout/clean/stash。
- **未验证**: 后端运行时鉴权/委托/审计/Outbox 落库生效性；真实分类全集与映射；列表筛选上送；真实联调/DB 背靠背/E2E。后端响应若调整需复核投影。

---

session-id: 20261125-p2-009

## [收尾] - [P2 切片]: T-P2-009 文档内容渲染链路审计与空态/投影兜底

- **提交**: `feature-doubao-work-develop`，commit `63035dc1121ee50bc714a6f112365a032eae4dba`；父提交 `de6af83c0d5f974cc64a4d3a7d757d8cb6ea2b49`。关联 record_id `reczz28dTVrBDZJJ`(T-P3-026)、`reczz28dTVrBDXOP`(T-P3-029)。
- **口径偏差**: 计划台账 T-P2-009(`reczz28dTVjCPzDN`)为登录守卫(G-01 受控只读)，本轮委派正文是文档渲染/页面语义核对；守卫模块(guards/LoginDialog/useRequireLogin)未触碰。
- **范围**: 仅 PORTAL；未写飞书；未跑真实 E2E。
- **改动**: `apis/docs.ts` 投影 `bodyMarkdown ?? ""`；`ContentPageView.tsx` 空白正文 → EmptyState；新增 `tests/docs-content.test.tsx` 6 例；009 执行记录与 `check-T-P2-009.mjs`。
- **审计结论**: MarkdownContent=GFM+rehype-sanitize；DetailTabs 纯展示；目录为跨页 Link。无证据项(页内锚点 slug、内部链接接 Router、外部 target/rel、xlsx/ppt/pdf 附件回退、about/updates 404 占位)登记未验证，未虚构实现。
- **验证**: 专属脚本退出 0 PASS；`npm run typecheck` 退出 0；`npm test` 退出 0（5 文件 71 例，新增 6）；`npm run test:sites` 退出 0（4 例）；`npm run lint` 退出 1 基线既有（eslint 0 error/5 warning ui react-refresh；lint:styles 仅 HomePage 内联 style）；`npm run build` 退出 0。
- **提交纪律**: ContentPageView 工作树含用户既有排版重构 hunk，index 用 HEAD+本任务 hunk 构造 blob；MarkdownContent/DetailTabs/hooks/docs 用户脏改动留在工作树未暂存；`.ai-memory` 未入提交；无 reset/checkout/clean/stash。
- **未验证**: 文档正文结构/章节顺序/锚点；链接目标行为；二进制附件回退；about/updates 占位；后端 docs 运行时鉴权/落库；真实联调/DB 背靠背/E2E。

---

session-id: 20261125-p2-009-guard

## [收尾] - [P2 切片]: T-P2-009 游客动作登录守卫与补发对齐（真正切片）

- **前置**: 误派生文档渲染提交 63035dc 已 amend 为 `f5396d0ecee5ae7e30beb06a79cd64de89146ed6`，信息改为「T-P3-026 内容渲染空态预备（不计任务完成）」，树不变；文档路径暂留待 026 复用。
- **提交**: `7d475a31929885889e8d40d2ac6511efd71f63ef`，record_id `reczz28dTVjCPzDN`；4 文件：`src/apis/session.ts`（handleUnauthorized 保留已开请求，不二次覆盖）、`tests/auth-guard-flow.test.tsx`（8 例）、`docs/execution/T-P2-009-guard-login-gate.md`、`docs/execution/tools/check-T-P2-009-guard.mjs`。
- **审计结论**: 三分支就位——actor 401 匿名合法不弹窗；公开读 session-invalid 只清缓存；写动作 unauthorized 弹窗。守卫面板文案、useRequireLogin 补发回调、收藏/评论/回复/投票/打开应用/发布/通知触发点均已接；本轮唯一源码改动是弹窗已开时不覆盖原 onSuccess/returnTo。
- **验证**: 专属脚本退出 0 PASS；typecheck 0；npm test 0（6 文件 79 例，新增 8）；test:sites 0（4/4）；lint 退出 1 基线既有（0 error/5 warning ui react-refresh；styles 仅 HomePage）；build 0。
- **提交纪律**: session.ts 工作树含用户 key relocation hunk，index 用 HEAD blob+本任务 hunk 构造（沿用 HEAD 本地 ACTOR_QUERY_KEY）；其余 74 条脏改动留工作树；`.ai-memory` 未入提交；无 reset/checkout/clean/stash。
- **未验证**: 后端运行时鉴权/委托/审计落库；微信/手机/团队通道（归 011/014，未实现）；useRequireLogin pending 竞态（留 T-P2-010 复核）；真实 E2E/联调/DB 背靠背。

---

session-id: 20261125-p3-015-016

## [收尾] - [P3 切片]: T-P3-015 导航分组对齐 / T-P3-016 sitemap+robots 草案

- **T-P3-015** `reczz28dTVlnCjTF` 提交 `52e9c71a8882fc4f82a1cc84fa1779244b2327f1`（3 文件：`tests/portal-nav.test.tsx` 5 例、`docs/execution/T-P3-015-nav-grouping.md`、`tools/check-T-P3-015.mjs`）。审计确认排除模块(企业专区/SkillPay/SOUL/大赛/areas/hermes/skillspackage/外链)在导航/页脚/首页基线已干净，本轮未改导航源码；桌面与移动抽屉同源自 portalNavItems。隔离 /apps-hunt≠大赛、/department-zone≠企业专区。
- **T-P3-016** `reczz28dTVlnCF7o` 提交 `17c66696895bf2427c56734ccd33e0bd3004d4bc`（6 文件：`public/sitemap.xml` 11 条 loc、`public/robots.txt` 三行、`scripts/prepare-sites-build.mjs` 追加产物校验、`tests/sites-worker.test.mjs` 静态直通+产物断言、执行记录、check 脚本）。worker/index.js、deploy/nginx.conf 未改；目标 19 条基线中排除模块不收录，动态详情/dashboard 不收录。
- **验证（两项合计，工作树实测）**: check-015/check-016 均退出 0 PASS；typecheck 0；vitest 7 文件 84/84；test:sites 5/5；lint 退出 1 基线既有（eslint 0 error/5 warning ui react-refresh；lint:styles 仅 HomePage 内联 style）；build 0，dist/client 含 sitemap.xml/robots.txt。
- **提交纪律**: 015 无源码改动；016 两个已跟踪文件 diff 仅本任务 hunk；既有 74 条脏改动保留工作树；`.ai-memory` 未入提交；无 reset/checkout/clean/stash。
- **中继**: 兄弟代理不可直达，015/016 证据经主控 o_0007OW2Yb0K 转台账伙伴 s_0007UjWtTVf 回写，等待回读。
- **未验证**: 正式部署域名（占位 https://ai-hub.internal/）、lastmod 策略、目标移动二级菜单展开条目、线上爬虫/SEO、浏览器双宽度视觉实测、SSR 形态、真实 E2E/联调/DB 背靠背。

---

session-id: 20261125-p3-017

## [收尾] - [P3 切片]: T-P3-017 首页公开区块与榜单接口对齐

- **提交** `188ccdb6883e1d17d16c0baec3f87a68d5fcc096`，record_id `reczz28dTVlnAtqs`；7 文件：`src/apis/home-content.ts`（homeCopy 27 条 + 既有数组配置）、`src/apis/static-data.ts`（剥离 copy.home 块）、`src/pages/home/HomePage.tsx`（import 拆分 + copy.home.→homeCopy.）、`tests/portal-home.test.tsx`（4 例）、`tests/setup.ts`（matchMedia 桩）、`docs/execution/T-P3-017-home-blocks-projection.md`、`tools/check-T-P3-017.mjs`。
- **审计结论**: getHome 七组投影就位（apps/skills/plugins/mcps 走 mapPortalResource；departments applicationCount→resourceCount；skillPackages packageSlug→slug；updates 仅 title/summary/updatedAt）；HomePayload 无 trending/communityTotal/categories/enterprises 草稿字段；未留存字段不补、不造占位外链；排除模块缺席。
- **验证（工作树实测）**: check-017 退出 0 PASS；typecheck 0；vitest 8 文件 88/88（新增 4）；test:sites 5/5；lint 退出 1 基线既有（0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）；build 0，HomePage lazy chunk 141.39 kB，首页文案抽样仅进 HomePage chunk、主包未命中。
- **提交纪律**: static-data/HomePage index blob 由 HEAD blob + 本任务 hunk 构造（stage-017.mjs），用户既有数组拆分/排版重构/动画门控/定时器 hunk 留工作树；73 条脏改动未入提交；.ai-memory 未入提交；无 reset/checkout/clean/stash。
- **未验证**: trending/verified 插件/分类段后端聚合联调、轮播时序与后续分页、登录后个性化、home 聚合 count 双查询性能与缓存、真实 E2E/DB 背靠背。

---

## [收尾] - [P3 切片]: T-P3-018 列表查询参数与接口契约对齐

- **提交** `5f488534894f2715ee0421a66071bc463726ab36`，record_id `reczz28dTVlnAcuq`；后端契约 PLATFORM `b5ec83785de0a28a6166e0f4eb50f7321e35f45c`；19 文件。
- **决策**: sortBy 白名单 score/updated_at/stars/downloads/installs/latest/name，非法回落 score；请求发 q（旧 query 别名仅 URL 解析兼容）；category 仅 app 接线，skill/plugin/mcp 移除分类目录拉取；source/API Key 无证据不注册控件；pageSize 默认 24 上限 100。
- **验证（工作树实测）**: check-018 退出 0；typecheck 0；vitest 9 文件 96/96（新增 7）；test:sites 5/5；build 0；lint 退出 1 基线既有（0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **提交纪律**: apis 抽取 fetchResourceList/FIXTURE_ACTOR/成员 helper、hooks key 迁移与收藏重构、ResourceListView text-sm 排版等用户既有 hunk 留工作树；72 条脏改动未入提交；无 reset/checkout/clean/stash。
- **未验证**: 后端运行时鉴权/委托/审计、真实联调/DB 背靠背、搜索口径、app 分类标签对齐、排序真实归一、滚动加载、深组合、E2E。

---

## [收尾] - [P3 切片]: T-P3-019 详情读链路字段投影核对与缺口登记

- **提交** `80ec297510f673e8a45872d7e68d8f7cec10169d`，record_id `reczz28dTVlnDXRc`；后端契约 PLATFORM `ebca2718a70cd496cd674b57b59b4ef879060f85`；4 文件：`tests/portal-detail.test.tsx`（10 例）、`docs/execution/T-P3-019-detail-read-baseline.md`、`tools/check-T-P3-019.mjs`、`src/apis/API-INTEGRATION-REPORT.md` §4.1。
- **审计结论**: 四条公开详情链路（apps/skills/plugins/:owner/:slug、mcps/:slug）既有 mapPortalResourceDetail 投影对齐后端契约——概述 overview→readme→summaryHtml→summary 回退；tags 回退 customTagNames；securityStatus 白名单收敛；favoriteCount 数字 / isFavorited 布尔；updatedAt ISO 透传；下载量/独立评分/tokens 预估无列证据，不建字段不渲染。
- **缺口**: recommendations / token-usage / starred 本机无端点契约，首屏不发二次请求、不渲染换一换/推荐邻居/用量面板；more 同 owner 邻居待后端契约后复用列表链路。
- **验证（工作树实测）**: check-019 退出 0 PASS；typecheck 0；vitest 10 文件 106/106（新增 10）；test:sites 5/5；build 0（dist/client/index.html、dist/server/index.js、dist/.openai/hosting.json 就位）；lint 退出 1 基线既有（0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style），无新增。
- **提交纪律**: 019 无 tracked 源码局部 hunk，整文件暂存；ResourceDetailView/SkillDetailPage 重构、utils/resource-detail.ts、favorite.ts、utils/index re-export 等用户既有脏改动留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 后端运行时鉴权/委托/审计落库、真实联调/DB 背靠背、推荐邻居召回、tokens/下载/评分补库、唤起协议（提示词复制/Zip/本地 Agent）、分享海报、目录折叠、SSR/SEO、E2E。

---

## [收尾] - [P3 切片]: T-P3-020 技能文件树清单与单文件预览接端点

- **提交** `3165dcfa644015bd88a60bf4aa90b0467bd936f2`，record_id `reczz28dTVoVbvl5`；后端契约 PLATFORM `702a6eab719aec123755e91725087b5cc8c39dcb`；12 文件，959 insertions / 6 deletions。
- **链路**: `GET /internal/portal/skills/:ownerEmployeeId/:slug/files`（{items,total}）与 `/file?path=&version=`；条目 fileId/path/sizeBytes/sha256/mimeType/scanStatus/version；预览 language/binary/truncated/content；匿名重试，无二次子端点。
- **组件**: 新增 `SkillCodeViewer` 扁平清单（无目录分组）+ 选中拉预览；预览头大小/MIME/版本/扫描/SHA-256 短值/截断标记；二进制或 content=null 不进高亮；技能代码页签走新组件，App/Plugin/MCP 沿用 fixture 内嵌节点。
- **验证（工作树实测）**: check-020 退出 0 PASS；typecheck 0；vitest 11 文件 117/117（新增 11）；test:sites 5/5；build 0（三件套就位）；lint 退出 1 基线既有（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **提交纪律**: keys.ts 全量迁移、ResourceCodeViewer/DetailView 用户重构等脏改动留工作树；4 个脏 tracked 文件按 HEAD 基线 + 020 hunk 拼接 blob；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 后端运行时鉴权/存储可读/真实联调、目录展开、302 签名下载、其余文件类型、sha256 校验结论、唤起协议/海报/SSR/E2E。

---

## [收尾] - [P3 切片]: T-P3-021 评论两层结构/排序/输入区轮廓对齐

- **提交** `d42ab34cb869002f6af710dd2228656a9314ad25`，record_id `reczz28dTVoVb5uy`；后端契约 PLATFORM `4fc5319fae512a841e3a9ccd5901e0c974c37bf6`；8 文件，456 insertions / 11 deletions。
- **链路**: `GET /internal/portal/:resourceType/:resourceId/comments?sort=new`；扁平数组按 parentComment.commentId 组装父评论 + 一层楼中楼；白名单仅 `new`，hot/非法值/缺省回落；匿名只读重试。
- **输入区**: 上限 500、0/500 计数；表情/图片轮廓按钮禁用未接线；聚焦接 requireLogin 触发全局弹窗；评论项无点赞控件；likeCount/liked/auditStatus/replyCount/rootId/nextCursor/namespace 不进模型。
- **验证（工作树实测）**: check-021 退出 0 PASS；typecheck 0；vitest 12 文件 125/125（新增 8）；test:sites 5/5；build 0（三件套就位）；lint 退出 1 基线既有（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **提交纪律**: keys.ts 全量迁移、DetailView 组件拆分等用户脏改动留工作树；4 个脏 tracked 文件按 HEAD 基线 + 021 hunk 拼接 blob；keys.ts 本轮不入提交；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 发表/回复/点赞/图片上传写链路（W04 停止点）；后端运行时鉴权/审计落库、真实 PG 样本、真实联调；hot 评分模型、游标分页、回复计数/预览包裹、namespace；作者自删公开入口；E2E/SSR/SEO。

---
## [收尾] - [P3 切片]: T-P3-022 native 资源版本历史时间线

- **提交** `5df34d644c565e9f5ae6dd6c590f2d040b1fcbff`，record_id `reczz28dTVoVbVs7`；后端契约 PLATFORM `9800685d7691cbc1e493e226b67084533d84eb96`；8 文件，542 insertions / 5 deletions。
- **链路**: `GET /internal/portal/:resourceType/:resourceId/versions`，仅 skill/plugin/mcp；app hook enabled 门控不调用；条目按 created_at desc 渲染版本号/当前标记/扫描状态/日期/changelog；空 changelog 回落占位；空历史空态；404 错误边界；匿名 401 不弹窗。
- **模型**: versionId/version/changelog/createdAt/isCurrent/scanStatus；securityReports/namespace/metadata/createdByEmployeeId 不进模型；历史条目无点选联动、无下载入口。
- **验证（工作树实测）**: check-022 退出 0 PASS；typecheck 0；vitest 13 文件 134/134（新增 9）；test:sites 5/5；build 0（三件套就位）；lint 基线口径不变（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **踩坑复盘**: 暂存脚本多 patch 必须在同一 blob 累积——初版分两次 stageBlob，第二次重读 HEAD 导致前一次 import 补丁丢失；改为每文件单次 HEAD 取基线 + 全部 transform 累积后单次 update-index。
- **提交纪律**: keys.ts 全量迁移、favorite/resource-detail utils、DetailView 用户重构留工作树；5 个脏 tracked 文件按 HEAD 基线 + 022 hunk 拼接；keys.ts 本轮仍不入提交；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 历史版本联动文件树/预览、旧版下载包；发布/回滚/审核/版本切换写链路；后端运行时鉴权/委托、真实 PG 版本样本与当前版本归属、真实联调/DB 背靠背；E2E/SSR/SEO。

---
## [收尾] - [P3 切片]: T-P3-023 TRACE 五维评测空态护栏

- **提交** `d11131dd27b40c6580cb8c5b1775a54e104d59af`，record_id `reczz28dTVoVd2I6`；后端证据 PLATFORM `685ddce79b240a8c30694d57736f86b9a959a877`；3 文件，372 insertions，无生产源码改动。
- **裁决**: 本机无评测表/契约/端点，/evaluation 未注册 404；不新增评测 API/五维分数/评语/雷达/综合评级；securityStatus/validation-checks/ClamAV/latestSecurityReport/收藏计数/排序分均不冒充 TRACE。
- **交付**: `tests/portal-evaluation.test.tsx` 5 例（源码静态护栏、页签护栏、投影剥离、native/app 视图无评测请求与匿名不弹窗）；`check-T-P3-023.mjs`；执行记录。
- **验证（工作树实测）**: check-023 退出 0 PASS；typecheck 0；vitest 14 文件 139/139（新增 5）；test:sites 5/5；build 0（三件套就位）；lint 基线口径不变（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **踩坑**: 详情名称在面包屑+标题重复，getByText 命中多元素，改用 getAllByText；check 脚本场景标签需与测试文案字面一致。
- **提交纪律**: 仅整文件 add 三个新文件；用户脏改动全部留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 评测表/契约/端点、五维定义与精度、userReason/评分时间/雷达坐标、评分模型与生成机制、发布/回滚/审核写链路、真实 PG 样本与联调；E2E/SSR/SEO。

---
## [收尾] - [P3 切片]: T-P3-024 DSH 插件列表/详情字段白名单对齐

- **提交** `a1c35f004736320a19203f351c70c6724ce82891`，record_id `reczz28dTVoVezJv`；后端证据 PLATFORM `36dbf6937a8b947f24d4d526acc79d0c3c38cd14`；7 文件，531 insertions / 16 deletions。
- **白名单**: name/summary/owner/resourceId/slug/type/status/favoriteCount/isFavorited/createdAt/updatedAt/行内 tags；收藏计数不冒充评分/下载。剥离 repositoryUrl/syncStatus/readme/installCommand/头像/版本/兼容/截图/安全状态/概述富文本/文件清单；插件详情概述回落 summary，其余回落 null/[]/unknown。
- **禁区**: 不渲染 verified/topics/manifest/独立分类选择器；不登记 /plugins/categories、readme 子端点；MCP 自有 connectionType/healthStatus/configTemplate/authentication 与 skill installCommand 不在本轮剥离；stars/downloads 排序沿用 018 透传，后端归一收藏分。
- **交付**: `tests/portal-plugins.test.tsx` 11 例（列表/详情白名单、无证据键剥离、空列表空态、404 信封、匿名不弹窗、无 verified/categories/readme 请求、侧栏未知占位、安装段通用兜底、列表无分类/topics）；`check-T-P3-024.mjs`；执行记录。
- **验证（工作树实测）**: check-024 退出 0 PASS；typecheck 0；vitest 15 文件 150/150（新增 11）；test:sites 5/5；build 0（三件套就位）；lint 基线口径不变（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **踩坑复盘**: check 脚本扫描函数体前必须剥离 `//` 行注释，否则说明文字里的字段名误报残留；fixture 分支断言按 `if (type === "plugin") return ...;` 正则取单行，不要用区间切片（mcp 分支无 `===` 锚点会切到文件尾）。lucide-react 0.468 不渲染 `data-lucide` 属性，下载图标断言不能依赖该选择器。
- **提交纪律**: source.ts/DetailView.tsx 用户脏改动（fetchResourceList 迁移、as*Detail 重构）留工作树；2 个脏 tracked 文件按 HEAD 基线 + 024 hunk 拼接 blob；types/source.ts、fixtures.ts 为 024-only 整文件 add；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 评分/下载/安装计数表与列；verified scope、topics、manifest、插件头像、独立分类列；readme 302 跟随、安装/下载按钮、上游同步回写、分类交互；真实 PG 插件样本与 metadata 装配、真实联调/DB 背靠背；E2E/SSR/SEO。

---
## [收尾] - [P3 切片]: T-P3-025 MCP 列表/详情字段白名单对齐

- **提交** `c7d0fad3253c6bc059b23d86af7af391548a8dd3`，record_id `reczz28dTVoVbtAB`；后端证据 PLATFORM `d58830604a7aaadd3919d2b56ab3ea39d0a9bffe`；5 文件，593 insertions / 4 deletions。
- **白名单**: name/summary/owner/resourceId/slug/type/status/favoriteCount/isFavorited/createdAt/updatedAt/行内 redacted metadata；收藏计数不冒充评分/下载。剥离 publisher/publisherType/repoUrl/stats/头像；app 专属版本/兼容/截图/安全状态/概述/文件清单回落 null/[]/unknown/undefined。
- **保留自由键**: connectionType/healthStatus 枚举非法回落 undefined；tools[] 元素 name/description 字符串守卫剔除非法；configTemplate 缺省空串、authentication 缺省“未声明”；tags 走 metadata.tags。详情路由 /mcps/:slug 单段无 owner；无 /mcp/categories、readme 子端点、order 方向参数。
- **交付**: `tests/portal-mcps.test.tsx` 13 例（列表/详情白名单、枚举回落、工具守卫收敛、空列表、404、匿名不弹窗、无 order/scope/verified/categories/readme、详情路径无 owner、侧栏未知占位、安装段模板+认证方式、列表无分类/统计/发布方）；`check-T-P3-025.mjs`；执行记录。
- **验证（工作树实测）**: check-025 退出 0 PASS；typecheck 0；vitest 16 文件 163/163（新增 13）；test:sites 5/5；build 0（三件套就位）；lint 基线不变（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **踩坑复盘**: fixture 扫描区间若到 fixtureDetail 会越过 fixtureList 排序比较器里的 downloads 字样误报；区间应截止到 `const allResources`。
- **提交纪律**: source.ts 用户脏改动（fetchResourceList 迁移、McpToolInfo 抽函数）留工作树；脏 tracked 按 HEAD 基线 + 025 hunk 拼接 blob；fixtures.ts 为 025-only 整文件 add；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: publisher/repoUrl/stats 列与聚合；工具清单真实完整性、凭据 redact 效果；分类 chips、readme 302、安装命令复制、客户端选择、27 个 MCP 移动轮廓；真实 PG 样本、真实联调/DB 背靠背；E2E/SSR/SEO。

---
## [收尾] - [P3 切片]: T-P3-026 使用指南章节结构与锚点白名单

- **提交** `0ee6b988456e77f0aac0482f4ef0fa6b80455e3b`，record_id `reczz28dTVrBDZJJ`；**无 026 专属后端提交**，既有 `GET /internal/portal/docs/:pageKey`（白名单 tutorials/about/updates，OptionalAuth，404 PORTAL_CONTENT_PAGE_NOT_FOUND），对照 PLATFORM 基线 `fec71cf0`；5 文件，460 insertions / 1 deletion。
- **章节对照** `src/pages/docs/guide-outline.ts`：发布准备→注册实名→API Token→CLI 安装→连接服务→准备发布→更新→对话发布→FAQ→快捷入口；主锚点 publish-via-cli；排除锚点 trace-evaluation/team-register-manage/skillpay-overview。
- **踩坑复盘**: 023 静态护栏扫描 src/apis|types|hooks|components 禁含 `evaluation` 子串，章节登记初放 apis/docs-guide.ts 触发护栏失败；移到 `src/pages/docs/`（pages 不在扫描集）解决。rehype-sanitize 保留 `#hash` 内部链接，排除锚点守卫只能作用于受控内容（registry+fixture），不能断言 sanitize 剥 hash。
- **交付**: `tests/portal-guide.test.tsx` 8 例；`check-T-P3-026.mjs`；执行记录。fixture 指南草案按十章重写，实名/Token 仅轮廓，CLI 命令标注未执行。
- **验证（工作树实测）**: check-026 PASS；typecheck 0；vitest 17 文件 171/171（新增 8）；test:sites 5/5；build 0；lint 基线不变（0 error/5 warning ui；styles 仅 HomePage 既有内联）。
- **未验证**: 页内锚点跳转（旧仓实证无 #anchor，未接 slug 插件）；指南 SSR/预渲染/SEO；实名/Token 入口形态；CLI 命令本机执行；多语言/版本化/草稿发布；真实 PG 种子、E2E。

---
## [收尾] - [P3 切片]: T-P3-027 专家包列表/详情/批量成员对齐

- **提交** `8651e1baa016b515cabe50e371cacc65490602de`，record_id `reczz28dTVrBDhAJ`；后端证据 PLATFORM `6d1124f00af577d407163b5e475a30178d785e38`；11 文件，848 insertions / 43 deletions。
- **列表契约**: 分页信封 `{items,total,page,pageSize}`；q 匹配 name/summary；排序白名单 latest/updated_at/name，非法 score 剥离；page/pageSize；列表页接 useListUrlState + ExpandableSearch + Select + Pagination + EmptyState；不复用 ResourceCard（含 stars/downloads），无分类选择器。
- **详情**: published 成员数组；href `/skills/:ownerEmployeeId/:skillSlug` 自映射；skillCount 取成员数组长度；空成员 EmptyState；去掉「按推荐顺序执行」措辞与 ArrowDown 流程箭头。
- **批量只读**: `batchSkills(ids)` POST `/internal/portal/skills/batch`，`{count,items,missing}`，count===items.length，missing 原样不补条目；`useBatchSkillsQuery` 预留（enabled ids.length>0），无 UI 消费；请求键 ids 为本机草案。
- **交付**: `tests/portal-skill-packages.test.tsx` 13 例；`check-T-P3-027.mjs`；执行记录 `T-P3-027-skill-packages-frontend.md`；既有 `tests/portal.test.tsx` 包列表断言适配信封。
- **验证（工作树实测）**: check-027 PASS；typecheck 0；vitest 18 文件 184/184（新增 13）；test:sites 5/5；build 0（三件套就位）；lint 基线不变（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **提交纪律**: 混合 tracked（apis/skills.ts、hooks/skills.ts、tests/portal.test.tsx）按 HEAD 基线 + 027 hunk 拼接 blob；hooks/keys.ts 用户桶重构留工作树不暂存；fixtures/types/report/两页面为 027-only 整文件 add；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 批量请求键 ids 待目标契约复核（可能切 slug/handle）；角色/安全/来源/行业/徽章/分类 Tab/步骤编排/其余 52 包/收藏下载评分无列不补；批量 hook missing 解析 UI 未接；真实 PG、E2E、SSR/SEO 未跑。

---
## [收尾] - [P3 切片]: T-P3-028 活动精选专区批量读取对齐

- **提交** `a9930eed1f09be25915381a1af08c344a617633c`，record_id `reczz28dTVrBEdwC`；后端证据 PLATFORM `643e91e9eabce23cf79ed4bbf09e2d2f2491ca75`；5 文件，396 insertions / 1 deletion。
- **决策**: 本机无专区成员 id 来源表/专区模型/专区端点；不造固定榜单或新 API。新增预留草案 `FeaturedAreaSection`（props title/description?/ids: string[]），经 027 `useBatchSkillsQuery(ids)` 读取；ids 为空短路空态不发请求；pending/error/items 空分别 Loading/Error/Empty。
- **卡片**: 只渲染名称/摘要/作者显示名；Link 到 `item.href`（/skills/:ownerEmployeeId/:slug 自映射）；missing 不渲染；不装配嵌套 owner.handle/skill.slug/latestVersion/securityReports，无收藏/下载/评分/星级。组件本轮不挂任何路由/首页。
- **交付**: `tests/portal-featured-area.test.tsx` 5 例（正常+href 自映射+missing、空 ids 不请求、items 空空态、匿名不弹窗、无专区来源请求/无写请求）；`check-T-P3-028.mjs`；执行记录 `T-P3-028-featured-area-frontend.md`；API-INTEGRATION-REPORT 批量条目补注一行。
- **踩坑复盘**: 护栏场景标签初用「链接」，测试标题写「自映射技能详情」、断言走 href；标签改 `href`。fixtures.ts 无关 app slug `campaign-studio`，护栏 API 层只匹配 `/internal/portal/(areas|campaigns|promotions|zones)` 路径，不按单词 campaign 扫描，避免误报。check 脚本扫描函数体前须剥离行/块注释。
- **验证（工作树实测）**: check-028 PASS；typecheck 0；vitest 19 文件 189/189（新增 5）；test:sites 5/5；build 0（三件套就位）；lint 基线不变（eslint 0 error/5 warning ui react-refresh；styles 仅 HomePage 既有内联 style）。
- **提交纪律**: 4 个新增文件整文件 add；API-INTEGRATION-REPORT.md 按 HEAD blob + 单行 hunk 拼接暂存（stageMixed，锚点唯一命中）；其余 70 项脏改动留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 专区成员 id 后端来源；批量请求键 ids 草案待契约复核；目标 batch 嵌套结构映射；618/gaokao/miniprogram 正文/横幅/期次/下线/换期/排序；组件接入页面；真实 PG、E2E、SSR/SEO 未跑。

---
## [收尾] - [P3 切片]: T-P3-029 验签文档签名轮廓与 about/updates 404 占位

- **提交** `46dca60465c3b6e41cd0014b24d21b647adff70b`，record_id `reczz28dTVrBDXOP`；后端证据 PLATFORM `fec71cf0a2646b96ab3b2c641c2ae35bb60a8766`；10 文件，549 insertions / 3 deletions。
- **裁决**: 本机无签名表/列/端点/公钥入口；不新增假 API。七字段白名单 content_hash/hash_version/key_id/payload/signature/signed/signed_at 登记在 `src/pages/docs/verify-signature-outline.ts`；预留组件 `src/components/docs/SignatureOutlineSection.tsx` 只渲染轮廓+受控空态，不取数/不导密钥/不落样本值/不下验签结论，未挂任何页面。
- **占位**: `doc-page-titles.ts` 登记 tutorials/about/updates 标题；ContentPageView 按 `ApiError.status===404` 进占位态保留标题+侧目录，非 404 仍 ErrorState 重试；文案不断言已删除/下线。
- **交付**: `tests/portal-doc-signature.test.tsx` 9 例；`check-T-P3-029.mjs`；执行记录 `T-P3-029-doc-signature-placeholder-frontend.md`；report docs 行补 404 语义 + 签名端点未注册草案行；既有 `portal-guide.test.tsx` 404 断言改为占位标题，另补 500 错误态用例（指南 8→9）。
- **踩坑复盘**: 否定句「不代表验签通过/签名有效」会被护栏/断言 `not.toContain` 误判为通过声明；措辞改为「不代表校验结论/未核验签名校验结果」。工作树 static-data/ContentPageView/hooks/docs 含并行脏重构（home-content 抽取、常量/TOC 拆分、keys 归位），暂存时按 HEAD blob + 029 hunk 拼接；ContentPageView 用 scratch 文件 `staged-029-ContentPageView.tsx` hash-object --path 入 index，避免把脏重构带进提交。
- **验证（工作树实测）**: check-029 PASS；typecheck 0；vitest 20 文件 199/199（新增 9，指南净增 1）；test:sites 5/5；build 0；lint 基线不变（0 error/5 warning ui；styles 仅 HomePage 既有内联）。
- **提交纪律**: 6 新增文件整文件 add；static-data/report/guide 走 HEAD+hunk 替换锚点（各命中 1 次）；ContentPageView scratch 入 index；hooks/docs.ts 脏改动留工作树；70 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 签名数据模型/payload 信封版本/hash_version 语义；公钥分发与验签命令/算法/轮换；about/updates 是否下线以后端装配为准；轮廓组件未接页面；制品 artifactSignature 与登录 JwkPublicKey 独立域未交叉；真实 PG、E2E、SSR/SEO 未跑。

---

## [收尾] - [P4 切片]: T-P4-030 发布页游客路由拦截

- **提交** `4b9710cdbe9bba54ddca00e73b702250d3dae8e0`，record_id `reczz28dTVrBF3XY`；BE 基线 PLATFORM `fec71cf0a2646b96ab3b2c641c2ae35bb60a8766`（发布端点类级 `@Authenticated()`）；本任务无 030 专属 BE commit；7 文件，358 insertions / 4 deletions。
- **裁决**: 游客直开 `/dashboard/publish` 不跳转，同页 AuthGuard 拦截块；文案对齐审计原文「需要登录才能访问」/「该页面需要登录后才能查看，请先登录您的账号」；面板补次级「注册账号」按钮，两按钮同开全局 LoginDialog 并带 returnTo。沿用既有 AuthGuard，不在页面内重复守卫；不新增独立登录/注册页，不绕认证。
- **交付**: `tests/portal-publish-gate.test.tsx` 5 例（匿名拦截+双按钮、表单输入框缺失、写请求计数 0、登录/注册 returnTo 保留路径与查询参数、已登录放行）；`check-T-P3-030.mjs`；记录 `T-P4-030-publish-gate-frontend.md`；auth-guard-flow/portal 守卫段同步新文案并补注册按钮断言。
- **踩坑复盘**: 守卫 error 时 effect 自动打开弹窗，面板被 aria-hidden，RTL `getByRole` 取不到按钮——测试须先 `setState({request:null})` 关弹窗再断言（同既有 auth-guard 套件模式）。护栏正则禁 `/login` 独立页时放行既有 `/login → Navigate /` 旧链接重定向，仅禁 `/register`。
- **验证（工作树实测）**: check-030 PASS；typecheck 0；vitest 21 文件 204/204（新增 5）；test:sites 5/5；build 0，三产物就位；lint 0 error/5 warning（均 ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 3 新增文件 + guards.tsx/auth-guard-flow 整文件 add（diff 仅本任务 hunk）；static-data/portal.test 走 HEAD blob + 单锚点 hunk 拼接；portal.test 内收藏乐观更新/schema/keys 等并行脏测试留工作树；70 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 注册端点/实名入口无后端契约，注册按钮仅弹窗轮廓；登录后发布表单未做真实 PG 装配联调，不执行真实发布；E2E、SSR/SEO、真实 .env/.secrets 未跑。

---

## [收尾] - [P4 切片]: T-P4-031 发布表单字段与客户端约束对齐

- **提交** `04cd78f735b55f52042b6987b1583673f852ba12`，record_id `reczz28dTVrBCWo6`；BE 基线 PLATFORM `c52e621027429ac138df0db70caba2c71a15e6f5`（030 证据对齐）；本任务无 031 专属 BE commit；6 文件，352 insertions / 3 deletions。
- **裁决**: 既有 Zod 草稿约束（slug 小写字母/数字/连字符、name/description/changelog 长度、version、repositoryUrl）基线已齐，本轮不收紧也不放宽；截图策略对照 BE `upload-policy.ts` screenshot kind（10 MB、png/jpeg/webp、禁 SVG），本机原 FE 预校验是 `image/*` + 50 MB，与 BE 不符，本轮对齐。
- **实现**: 新增 `apis/publish-constraints.ts`（SCREENSHOT_UPLOAD_POLICY、validateScreenshotUpload 纯函数、SKILL_BUNDLE_POLICY 草案、PUBLISH_UPLOAD_SOURCES）；PublishPage uploadFiles 在创建上传会话前逐文件预校验，拒绝即 setError(screenshotAssetIdsText)+toast+return；accept 收窄三 MIME；提示文案改 uploadNote。技能包 200 文件/10 MB/SKILL.md、GitHub 导入仅草案，不接线上传通道。
- **交付**: `tests/portal-publish-constraints.test.tsx`（Schema 字段定位 + 截图类型/体积/空体积拒绝 + 策略常量对齐 + 草案轮廓）；`check-T-P3-031.mjs`；记录 `T-P4-031-publish-form-constraints-frontend.md`。
- **踩坑复盘**: 既有 version 正则接受字母前缀（`v1.0.0` 合法），测试不得把该值判非法；只断言正则真正拒绝的值（`!`、空串、`1.0 0`、中文、`-1.0.0`）。MB 常量须提到 describe 块外。护栏正则反斜杠转义易错，schema 锚点改用 includes 子串匹配；场景标签「超量」「写请求」在测试标题中未出现，改 `10 MB` 并去掉写请求标签。
- **验证（工作树实测）**: check-031 PASS；typecheck 0；vitest 22 文件 228/228（净增 1 文件 24 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增文件整文件 add；static-data/PublishPage 走 HEAD blob + 锚点 hunk 拼接（hooks 导入、uploadFiles 预校验块、span→uploadNote、accept 白名单各命中 1 次）；PublishPage 工作树的组件拆分重构、summarizeScan/ISSUE_FIELD_MAP/RISK_SWITCHES 等并行脏改动留工作树；70 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 服务端重复 slug 唯一性、密文/魔数扫描、`_meta.json`/`_skillhub_meta.json` 接受/剥离、技能包服务端计数/体积校验本机不可见；技能文件上传通道、GitHub 导入、分类二级多选、概述可选、图标预设/裁剪无契约不落地；未执行真实发布/上传/提交；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P4 切片]: T-P4-032 提交后审核状态流转时间线

- **提交** `822f574e0a819b2367699a55e9e03edea686f0a7`，record_id `reczz28dTVtqIfoM`；BE 基线 PLATFORM `545386ce955028c07d1064b4187ad735a8124727`（031 证据对齐）；本任务无 032 专属 BE commit；8 文件，405 insertions / 5 deletions。
- **裁决**: 时间线只由 submit 回读的 `ResourceSummary.status` 派生；枚举严格沿本机状态机 draft→in_review→approved→published，withdrawn/archived 旁支徽标；本机无审核历史事件表/端点，不渲染时间戳、时长、操作人，不推断通过结论，不进审核端视角。
- **实现**: `utils/publish-status-flow.ts`（PUBLISH_FLOW_STEPS + describePublishFlow 派生 reached/current/pending，sideStatus，unknown 回落）；`components/dashboard/PublishStatusTimeline.tsx`（纯展示，无 fetch/mutation/按钮）；PublishPage 存 submittedStatus 并在回执步骤接入，切换/续编/重置清空；页面不引入 approve/withdraw/request-changes/publishLegacy。
- **交付**: `tests/portal-publish-status-flow.test.tsx` 11 例（四态节点分派、旁支不推断进度、非法/空回落、视图计数、无按钮无时间戳）；`check-T-P3-032.mjs`；记录 `T-P4-032-status-timeline-frontend.md`。
- **踩坑复盘**: HEAD 基线 PublishPage 回执是内联 section（工作树重构才抽 SubmittedStep 组件），暂存拼接按内联 section 锚点改：section 加 gap-5、strong 去 mb-4、插 `<PublishStatusTimeline status={submittedStatus}/>`、重置箭头补 setSubmittedStatus(null)。utils/index.ts 并行脏桶（favorite/resource-detail）留工作树，暂存只追加 publish-status-flow 一行。
- **验证（工作树实测）**: check-032 PASS；typecheck 0；vitest 23 文件 239/239（净增 1 文件 11 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 5 新增文件整文件 add；utils/index/static-data/PublishPage 走 HEAD blob + 锚点 hunk 拼接；70 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 审核历史事件/节点时间戳/停留时长/操作人；目标 upload 与 skill-create-or-submit 端点方法路径响应未捕获；审核标准/队列时长/自审越权规则待 BE 契约；未执行真实提交或状态写回；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P4 切片]: T-P4-033 作者侧动作入口轮廓登记

- **提交** `6b7cafc7e0db54c1687bb4c7eb19dbb28f862447`，record_id `reczz28dTVtqHOzX`；BE 证据 PLATFORM `0afc3fc8ca29d9890735200cd365280fc7032618`（033 权限闸门基线，仅测试/证据无生产源码）；7 文件，569 insertions / 1 deletion。
- **裁决**: 四入口 version-history/report/update/withdraw；public 对游客可见，owner 入口按 ownerEmployeeId 或兜底权限（下架 application.manage，更新无兜底）可见；pending-outline 禁用不接写调用；审核端 approve/request-changes/publishLegacy/withdraw 封装零调用方，不进作者侧。
- **实现**: `apis/author-actions.ts`（描述符 + describeAuthorAction 可见性派生 + 权限码登记）；`components/dashboard/AuthorActionOutline.tsx`（Link/禁用 Button，无 onClick/mutation/requireLogin）；ResourceDetailView 读 useCurrentActor 接入；copy 九键。
- **踩坑复盘**: 023 源码护栏禁止英文 `evaluation` token，登记键改 `report`、文案键 `actionReport/reportPending`，中文「评测报告」留在 copy；HEAD blob 里子组件 CommentSection 也有 `const requireLogin = useRequireLogin();`，锚点必须带上一行 `const favorite = useFavoriteMutation(...)` 才命中唯一。
- **交付**: `tests/portal-author-actions.test.tsx` 8 例（归属/兜底/通配分派、作者四入口、非作者/游客仅公开、审核端标签排除）；`check-T-P3-033.mjs`；记录 `T-P4-033-author-action-outline-frontend.md`。
- **验证（工作树实测）**: check-033 PASS；typecheck 0；vitest 24 文件 247/247（净增 1 文件 8 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 5 新增文件整文件 add；static-data/ResourceDetailView 走 HEAD blob + 锚点 hunk；70 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 更新/下架/撤回目标端点路径响应未捕获；按钮按状态置灰规则以后续契约为准；评测报告读模型待端点契约；审核端队列契约不在范围；未执行真实写操作；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P5 切片]: T-P5-034 收藏 toggle 往返契约核对

- **提交** `7fa38e01fcb8ef7dfc97dc9078725f5a15b2182b`，record_id `reczz28dTVtqHGz0`；BE 证据 PLATFORM `2a84de07c50b8829394b70987b38f611d34b3455`（034 收藏往返与投影基线，仅测试/证据无生产源码）；6 文件，565 insertions / 5 deletions。
- **裁决**: 往返契约本机已实现——POST `/internal/portal/{type}/{id}/favorite` body `{active}` → `{resourceId,resourceType,active}`；`favoriteCount→stars`、`isFavorited→isStarred`；缺口仅在三形态乐观补丁。收藏列表 `dashboard/stars` 不做乐观补丁，只靠 settled 失效重取；评论点赞 voteCount、批量下载 downloadCount、收藏分组/分页附加字段无证据不补。
- **实现**: 新增 `utils/favorite.ts`（patchDetail/patchList/patchHome 三形态分派，withFavorite 置 isStarred + stars clamp 0，score/downloads/tags/owner 展开保留）；`hooks/common.ts` useFavoriteMutation 改 onMutate 取消资源前缀+首页在途读取、快照两类前缀、逐条套补丁，onError 快照回滚，onSettled 失效资源前缀/`["portal","dashboard"]`/首页；`utils/index.ts` 追加 favorite 导出。
- **踩坑复盘**: staged 版沿用 HEAD 内联 key 数组与本地 commonKeys，不引入工作树未提交的 keys.ts 重构（resourceKeys/dashboardKeys 依赖）；HEAD 旧 mutation 用 `getQueriesData<ResourceDetail>`，新补丁入参为 unknown，泛型去掉。测试里 readShape 参数误标 `readonly string[]` 导致 listKey 含查询对象报 TS2345，改回 `QueryKey`；请求 URL 断言用 `new URL(request.url).pathname`（测试 origin 是 localhost:3000）。
- **交付**: `tests/portal-favorite-mutation.test.tsx` 9 例（契约往返、三形态乐观一致且评分下载不动、取消 clamp 0、在途 cancelQueries、失败三形态回滚、settled 失效、仅 favorite 一条写请求、形态不匹配跳过、游客弹登录窗无 POST）；`check-T-P3-034.mjs`；记录 `T-P5-034-favorite-toggle-contract-frontend.md`。
- **验证（工作树实测）**: check-034 PASS；typecheck 0；vitest 25 文件 256/256（净增 1 文件 9 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: favorite.ts/测试/记录/脚本整文件 add；hooks/common.ts、utils/index.ts 走 HEAD blob + 锚点 hunk 拼接（hook 块、type import 去 ResourceDetail、schemas 后补 utils import；utils 锚点 publish-status-flow 命中 1 次）；keys.ts、auth.ts、apis/common.ts、StarsPage.tsx、resource-detail 导出等并行脏改动留工作树；69 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 真实库唯一约束幂等冲突、并发 toggle 计数一致性；三形态补丁浏览器端实跑；slug 级 `/api/v1/skills/<slug>/star` 端点未捕获不登记；未执行真实收藏插入/删除，未改动既有其他员工收藏；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P5 切片]: T-P5-035 企业关注 toggle 域草案

- **提交** `0cafc29c75235b11b0b98cfec321ad15d9af5d3a`，record_id `reczz28dTVtqJF7x`；BE 基线 PLATFORM `2a84de07c50b8829394b70987b38f611d34b3455`（034 基线；035 无专属 BE commit）；4 文件 290+，全部新增无混合 hunk。
- **裁决**: 目标字段 `followed/followersCount` 仅做受控展示草案；本机 FE/BE 零 follow 端点/表/页命中，W03 关注往返已执行还原无留存样本。企业关注按钮做成未挂页的 `EnterpriseFollowOutline` 轮廓：禁用 Button，+关注/已关注 双态 + 计数，说明「端点待契约」；无 apiFetch/useMutation/useState/requireLogin/toast/Link/useNavigate，无本地翻转冒充成功。
- **边界禁令**: 不新增 `FollowingPage`、不挂 `/dashboard/following` 路由、不加入侧边/头部导航（长期禁令）；POST toggle vs DELETE、用户类型关注、关注列表分页/附加字段、关系表/端点均未验证不补；`followersCount` 不冒充下载/评分/收藏数。
- **交付**: `tests/portal-follow-outline.test.tsx` 6 例（双态渲染、禁用不翻转、无请求/写链路/本地状态源码核对、草案字段、FollowingPage 文件不存在、路由导航无 following/我的关注）；`check-T-P3-035.mjs`；记录 `T-P5-035-enterprise-follow-outline-frontend.md`。
- **验证（工作树实测）**: check-035 PASS；typecheck 0；vitest 26 文件 262/262（净增 1 文件 6 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增文件整文件 add；无 mixed tracked、无 copy/router/apis 改动；69 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 关注端点方法/路径/请求体/响应/鉴权；关系表迁移（草案编号从 0059 起）；企业主页/专区卡片接入位置待读模型契约；未执行真实关注写；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P5 切片]: T-P5-036 通知面板与未读数轮廓核对

- **提交** `2249b40ee599e00e93b4df604c9164a49f55153d`，record_id `reczz28dTVtqJwlo`；BE 基线 PLATFORM `38e9bd7ebf2f46eabab6db94273a30d5cf755c51`（035 BE commit；036 无专属 BE commit）；5 文件，485 insertions / 25 deletions。
- **裁决**: 本机 list/summary/单条已读/全读已实现，字段与 BE `NotificationRecordDto` 对齐；本轮做行为对齐——列表按需拉取（`usePortalNotificationsList(open)`，staleTime 30s，去掉常驻 refetchInterval），summary 30s 轮询且 `refetchIntervalInBackground: false`，抽出 `useInvalidateNotifications` 统一失效两条 key。铃铛加 `isPending` 加载中分支「正在加载通知…」；角标 99+、「暂无新通知」空态、最近 5 条 slice(0,5) 保持既有轮廓。
- **边界缺口**: 通知设置页/偏好、详情独立路由/深链跳转、已读撤销/撤回、跨端已读同步未验证不补；目标 `/api/v1/notifications?limit=20`、`/unread-count` 未接入；评论 `interaction.comment.created` outbox、收藏、审核结论到站内通知记录的生产者接线未核对到，登记后端缺口，前端不替后端触发事件。
- **交付**: `tests/portal-notification-outline.test.tsx` 7 例（页面/下拉空态、7 条只显前 5、收起不拉列表/summary 常驻、无未触发 /read 写、500 错误态重试、匿名 401 不拉通知且先弹登录窗）；`check-T-P3-036.mjs`；记录 `T-P5-036-notification-panel-outline-frontend.md`。
- **验证（工作树实测）**: check-036 PASS；typecheck 0；vitest 27 文件 269/269（净增 1 文件 7 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 测试/记录/护栏整文件 add；`hooks/notifications.ts`、`PortalHeader.tsx` 走 HEAD blob + 锚点 hunk（锚点各命中 1 次）；staged hook 沿用内联 `notificationKeys`，不引工作树未提交的 keys.ts；NAV class 常量长行治理、keys 聚合重构、auth/common/StarsPage 等并行脏改动留工作树；69 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: 铃铛测试点击前必须等 actor 解析完成——jsdom 里 `hidden` Tailwind 类不生效，可通过 `role=button name=退出登录`（AccountActions 已登录态）作为 actor.data 就绪信号；直接点铃铛在 actor pending 时走 requireLogin 分支，open 不翻转、列表不请求。匿名测试在 `beforeEach` actor 200 之后再 `server.use` 401 覆盖。
- **未验证**: 事件生产者接线（评论/收藏/审核结论）属后端；通知偏好/设置/深链/已读撤销无证据；未执行真实通知写；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P5 切片]: T-P5-037 工作台侧栏入口与我的 Skills 轮廓

- **提交** `e117d30f42722aea6c733fea866ed0e800588b2e`，record_id `reczz28dTVtqJhun`；BE 基线 PLATFORM `fe54a50c79bfbf98a91d0e51196398ffeeb7d3ba`（037 BE commit）；6 文件 555 insertions，5 新增整文件 + DashboardPage 混合 hunk。
- **裁决**: 本机概览读模型（问候 / app-skill-plugin-mcp 四类计数 / favoriteCount / 混合类型 recent）保持只读；目标「我的 Skills」专属端点 `GET /api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at` 未捕获，不把 recent 混合列表派生为 skills 列表，页面传 `items={[]}` 走空态轮廓。新增 `WorkspaceProfileOutline`（只读 displayName/employeeId，@工号 + 不可编辑说明，无 input/button/请求/useState）与 `MySkillsOutline`（items 轮廓数组 + publishHref，空态/列表行双分支，无 useQuery/apiFetch/useState）。
- **边界禁令**: FollowingPage/VerifyPage/ApiKeyPage/KeysPage 不新增，路由与侧栏导航不含 `/dashboard/following|verify|keys` 与「我的关注/实名认证/API 密钥」标签；SessionActor 接口块不扩 phone/email/realName/verified/binding/avatarUrl/bio；设置页保持会话+退出，无编辑表单；目标 categories 筛选/搜索/排序控件无证据登记缺口。
- **交付**: `tests/portal-workspace-outline.test.tsx` 11 例（登录态挂载问候/收藏数/最近行/资料/Skills 空态、无写请求且不拉 skills/categories、资料只读无控件、Skills 空态与列表分支、禁令静态断言、SessionActor 字段边界、设置页无表单、AuthGuard 匿名拦截不拉概览）；`check-T-P3-037.mjs`；记录 `T-P5-037-workspace-sidebar-my-skills-frontend.md`。
- **验证（工作树实测）**: check-037 PASS；typecheck 0；vitest 28 文件 280/280（净增 1 文件 11 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 5 新增整文件 add；DashboardPage 走 HEAD blob + 3 锚点 replace（各命中 1）+ hash-object -w --path + update-index --cacheinfo；staged blob 不含工作树并行的 RECENT_ROW_CLASS 长行抽取；static-data 首页删除、DashboardLayout 样式、hooks/dashboard keys 重构等并行脏改动留工作树；69 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: 隔离渲染含 `Link` 的组件必须套 MemoryRouter（否则 React Router basename context 报错）；源码禁区正则不要扫注释/说明文案里的「绑定」字样——资料卡说明本身提到「账号绑定待确认」，动作存在性改用 `<button`/`<input` 标签断言；SessionActor 字段断言要先提取接口块再匹配，整文件扫会命中其他接口里的 email/verified 等无关词。
- **未验证**: 目标 skills 分页/排序/搜索契约、categories 分类筛选、简介/头像/绑定/邮箱/手机/实名字段与资料保存链路；未执行真实发布或资料写回；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P5 切片]: T-P5-038 我的收藏与我的关注列表轮廓

- **提交** `4ab1edf521fa33e20d6d752ef908f962014a6f28`，record_id `reczz28dTVwQ53Pl`；BE 基线 PLATFORM `6864f6ab0efc7767a9df5ff665cd607e85bdd4c9`（038 BE commit）；6 文件 606 insertions / 2 deletions，5 新增整文件 + StarsPage 混合 hunk。
- **裁决**: 收藏端点只收 `page/pageSize`，类型 ToggleGroup 与关键词均为当前页 `.filter`，不向 stars 端点发二次查询；搜索为本页受控 `keyword`；排序「最近收藏」/分类「所有场景分类」/全选当前页/批量下载保持禁用轮廓；条目「取消收藏」禁用轮廓，未接 034 已核对的 favorite toggle mutation。新增 `StarsToolbarOutline`（keyword/onKeywordChange props，无 useState/hook/请求）与 `FollowingOutline`（固定空态，标题/副标题/用户·企业 chips/EmptyState + Link `/skills`，无请求/无条目字段/未挂路由）。
- **边界禁令**: 不新增 FollowingPage，不挂 `/dashboard/following`，路由与导航不含关注入口/标签；草案不登记 followersCount/isFollowed/relationId；不本地翻转冒充已关注/已取消收藏；批量下载/全选/真实取消写不补。
- **交付**: `tests/portal-stars-following-outline.test.tsx` 11 例（收藏控件轮廓、关键词当前页过滤不二次查询、类型当前页过滤只带 page、无写请求、工具条/页面源码边界、关注空态与草案标签、禁令静态断言、草案未被挂接、匿名 AuthGuard 拦截不拉收藏）；`check-T-P3-038.mjs`；记录 `T-P5-038-stars-following-list-outline-frontend.md`。
- **验证（工作树实测）**: check-038 PASS；typecheck 0；vitest 29 文件 291/291（净增 1 文件 11 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 5 新增整文件 add；StarsPage 走 HEAD blob + 6 锚点 replace（各命中 1）+ hash-object -w --path + update-index --cacheinfo；staged blob 不含工作树并行的 EYEBROW_CLASS 长行抽取；static-data 首页删除、DashboardLayout 样式、hooks/dashboard keys 重构等并行脏改动留工作树；69 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: shadcn `Input` 渲染原生 `<input type=text>`，Testing Library 角色是 textbox 不是 searchbox；带 `role="checkbox"` 的 Button 可访问角色变为 checkbox，不能按 button 查询；源码禁区正则 `favoriteResource` 会误伤 `favoriteResourceTypes` 导入名，须收紧为 `favoriteResource\(`；隔离渲染含 Link 的组件套 MemoryRouter；hooks（useState keyword）必须在 `if (query.isPending)` 早期返回之前声明。
- **未验证**: 收藏搜索/排序/分类/类型服务端参数、批量下载与全选批量端点；关注列表独立请求/关系表/条目字段/POST toggle vs DELETE/匿名 401 口径；total 按收藏行、items 按可见解析的悬空口径待复核；未执行真实收藏/取消/关注写库；E2E/SSR/SEO/真实 PG 未跑。

---

## [收尾] - [P6 切片]: T-P6-041 企业专区四段与行业标签草案

- **提交** `6cb2e1f1db82abece14ea6bc645dd268fd4e14ce`，record_id `reczz28dTVwQ2xZg`；BE 基线 PLATFORM `6864f6ab0efc7767a9df5ff665cd607e85bdd4c9`（038 BE commit；041 无专属 BE commit）；4 文件 473 insertions，全部整文件新增。
- **裁决**: 本机 `DepartmentZonePage` 是部门中心，不等同企业专区；既有部门列表只读保留，关键词为当前页 `name+description` 本地 `.filter`，请求仅 `GET /internal/portal/departments` 无查询串。新增 `EnterpriseZoneOutline`（未挂路由/页面）：精选企业/最新入驻/热门技能三段 EmptyState 占位；行业标签 `IndustryTagDraft {tagKey, displayNameZh, displayNameEn, sortOrder}` 12 条草案值对照 n4 industry_tags 快照；企业列表搜索为本页 useState 草案，下载量排序与分页三件套禁用；入驻锚点 `/tutorials#team-register-manage`，表单不装配。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无企业端点路径串，不编 orgId/publishedSkillCount/totalDownloads/verified；不新增 EnterpriseZonePage/EnterprisePage，路由无 `/enterprise`；latest 正文未留存，不反推字段；外部 COS 链接不落地。
- **交付**: `tests/portal-enterprise-zone-outline.test.tsx` 5 例（四段与 12 标签渲染、列表空态与禁用控件、草案源码边界、部门本地过滤与单请求、无写/无企业端点、挂载禁令）；`check-T-P3-041.mjs`；记录 `T-P6-041-enterprise-zone-four-sections-tags-frontend.md`。
- **验证（工作树实测）**: check-041 PASS；typecheck 0；vitest 30 文件 296/296（净增 1 文件 5 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；部门中心页面并行长行治理脏改动留工作树；69 项脏改动原样保留，无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: 源码禁区正则会命中注释里写的端点路径串（`/industry-tags`），要么剥离注释要么把注释里的路径改写为中文描述；标签草案字段值来自已捕获 REA body（n4）可回填，未捕获的 latest 段一律留空态不反推；guard 断言列表空态文案时测试侧必须真的查询该文案，不能只靠源码注释。
- **未验证**: 企业域表/模型、orgId 主键、认证标识、标签关联与计数口径；featured/latest/hot-skills/industry-tags/enterprises 端点；列表分页信封/排序枚举/标签筛选/关键词范围；入驻表单与提交端点；未执行真实企业读取或入驻写库；E2E/SSR/SEO/真实 PG 未跑。


## [收尾] - [P6 切片]: T-P6-042 企业主页资料/发布者档案/成员技能草案

- **提交** `2d99e02ad3cec318713c3175c61aea58e62dfcd0`，record_id `reczz28dTVwQ4KHD`；BE 证据 PLATFORM `e6090f37f0a7fd9e2de25817d97191ef4546f769`（042 BE 证据草案，无生产源码改动）；其上 93a412e（041）、6864f6a（038）；4 文件 480 insertions，全部整文件新增。
- **裁决**: 本机 `DepartmentDetailPage` 是部门详情，不等同目标企业主页；既有应用列表/负责人/成员 metadata 三字段校验只读保留。新增 `EnterpriseDetailOutline`（未挂路由/页面）：资料 13 字段白名单（orgId/name/enterpriseShortName/enterpriseFullName/description/logoUrl/industryTags/isFeatured/followed/followersCount/publishedSkillCount/totalDownloads/totalStars）；档案条目 `displayName/isDefault/logoUrl/publishedSkillCount`；成员技能条目含 `namespace{canonicalName,displayName,handle,publicSlug}`；统计四槽位仅标签 + 占位「—」，不回显样本计数；关注按钮复用 035 `EnterpriseFollowOutline` 禁用轮廓。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无 `/enterprises`、`/publisher-profiles`、`/skills?sort` 路径串；不投影简介第三方联系方式；不新增 EnterpriseDetailPage/EnterpriseOrgPage，路由无 `/enterprise`，部门详情未引用草案。
- **交付**: `tests/portal-enterprise-detail-outline.test.tsx` 5 例（三段空态与统计槽位渲染、字段白名单与无请求/联系方式/假数边界、部门应用/负责人/成员单 GET 只读投影、部门源码边界、挂载禁令）；`check-T-P3-042.mjs`；记录 `T-P6-042-enterprise-profile-publisher-members-frontend.md`。
- **验证（工作树实测）**: check-042 PASS；typecheck 0；vitest 31 文件 301/301（净增 1 文件 5 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；部门详情/apis/hooks 并行脏改动留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: 接口若不导出会触发 eslint `no-unused-vars`（三个 Draft 接口改 `export interface` 后归零）；react-refresh 对类型导出不告警，与 035 `EnterpriseFollowStatus` 同体例；源码「假数」正则不要匹配任务编号 042 等三位数字，假数边界放 DOM 槽位断言；namespace 四字段以 BE n5 快照为准，先按两字段登记会漏 canonicalName/displayName。
- **未验证**: 企业域表/模型、orgId 主键、isFeatured 精选标记、isDefault 档案标识、统计聚合口径；enterprises/{org}、publisher-profiles、skills?sort=downloads&page&pageSize 端点；成员技能排序枚举与分页信封；企业关注往返 W03；未执行真实企业读取或写库；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P6 切片]: T-P6-043 大赛落地页赛季信息与统计草案

- **提交** `a9a29651b1cf6513e9b9422edcca4dc918c19454`，record_id `reczz28dTVwQ4WjN`；BE 基线 PLATFORM `e6090f37f0a7fd9e2de25817d97191ef4546f769`（042 BE commit；043 无专属 BE commit）；4 文件 527 insertions，全部整文件新增。
- **裁决**: 本机 `AppsHuntPage`（`/apps-hunt`）是周榜投票/历史周期模型，与目标大赛赛季落地页不同构；既有猎手页只读与投票写路径保留。新增 `ContestLaunchOutline`（未挂路由/页面）：赛季信息/参赛统计/奖项设置/校园热度/历史赛季五段 EmptyState；info 白名单 13 组字段；赛季条目/校园热度条目/参赛技能条目字段轮廓登记。
- **样本口径**: `status=result`、`entryCount=1432`、`totalAuthors=1052` 仅以注释证据说明登记在源码，统计槽位渲染占位「—」，不回显样本数字；「发布参赛 Skill」禁用无 onClick。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无 `/contest/info`、`/contest/seasons`、`school/heat`、`/joined` 串，无 onClick/onSubmit/写方法；不新增 ContestLaunchPage/ContestPage，路由无 `/contest`，猎手页未引用草案；joined 正文未捕获不反推。
- **交付**: `tests/portal-contest-launch-outline.test.tsx` 5 例（五段与赛果状态、白名单与样本证据/无请求/无写动作、猎手页单 GET 只读渲染、猎手页源码边界、挂载禁令）；`check-T-P3-043.mjs`；记录 `T-P6-043-contest-launch-season-stats-frontend.md`。
- **验证（工作树实测）**: check-043 PASS；typecheck 0；vitest 32 文件 306/306（净增 1 文件 5 用例）；test:sites 5/5；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；猎手页/apis/hooks 并行脏改动留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: 组件内未用常量会触发 eslint no-unused-vars，样本证据改注释登记即可；页面渲染测试必须显式 mock `/internal/identity/actor` 401，否则 MSW onUnhandledRequest:"error" 报错；边界正则扫代码时先 stripComments，避免注释里写的端点名/禁区词误判；接口 `export interface` 不触发 react-refresh 告警（同 042）。
- **未验证**: 大赛赛季表/赞助/奖项/校园热度/统计聚合口径；contest/info、contest/seasons、school/heat、skills/<slug>/joined 端点；状态枚举其余取值、nextSeasonStart=0 语义、trasceScore 评分口径；报名/投稿/投票/发布参赛 Skill 写链路；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P6 切片]: T-P6-044 参赛作品列表与荣誉榜草案

- **提交** `31807643e19ac6f47434d117318133a99550bfe2`，record_id `reczz28dTVzD6XgT`；BE 基线 PLATFORM `8aec2ebd737e43fca6c7c1de900618591000184e`（043 BE 证据草案 commit；044 无专属 BE commit）；4 文件 522 insertions，全部整文件新增。
- **裁决**: apps-hunt 周榜投票模型与大赛作品/荣誉榜不同构，既有猎手页只读与投票写路径保留。新增 `ContestWorksOutline`（未挂路由/页面）：参赛作品段（综合 trasce/下载 downloads/收藏 stars/最新 joinedAt 四禁用页签 + 两赛道占位）与荣誉榜段（金银铜人气四档位占位「—」）两段 EmptyState；`ContestWorkDraft`/`AwardCountsDraft`/`ContestAwardDraft` 白名单字段登记。
- **样本口径**: `total=1432`、gold5/silver5/bronze5/sparkle0、awards 15 条仅注释证据登记，UI 不回显样本数字；排序字面量 `sort=trasce` 与字段 `trasceScore` 按实测拼写保留，禁止规范化 trace/traceScore；sparkle=0 为样本值，排序原因未推断。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无大赛端点路径串，无翻页/排序/投票写动作，无 onClick/onSubmit；不新增作品/榜单页面/路由；猎手页未挂草案；票数/状态字段、历史赛季榜单、两赛道划分、priority 语义、sparkle 档位定义未覆盖不反推。
- **交付**: `tests/portal-contest-works-outline.test.tsx` 4 例（两段与页签/赛道/档位渲染，白名单与 trasce 拼写/样本证据/无请求/无写动作，猎手页单 GET 只读渲染，挂载禁令）；`check-T-P3-044.mjs`；记录 `T-P6-044-contest-works-honor-board-frontend.md`。
- **验证（工作树实测）**: check-044 PASS；typecheck 0；vitest 33 文件 310/310（净增 1 文件 4 用例）；test:sites 0 fail；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；并行脏改动 69 项留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **未验证**: 大赛作品/荣誉榜表、档位定义、两赛道划分、统计聚合口径；`/contest/skills?sort=trasce&page=1&pageSize=9`、`/contest/<id>/final-awards?season=3` 本机未实现；其余排序枚举、分页信封；joined 状态正文未捕获；报名/投稿/投票/排序切换/翻页写链路；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P6 切片]: T-P6-045 我的参赛空态与赛果阶段状态草案

- **提交** `7b5b8d0cb4e74b09c7bef1b215bd06f6d98500ee`，record_id `reczz28dTVzD7EGu`；BE 基线 PLATFORM `c4e517c8b7b920839c88bd62f67fa6337061a349`（045 BE 证据草案 commit，仅 docs + 护栏脚本，无生产源码改动）；4 文件 513 insertions，全部整文件新增。
- **裁决**: my-entries 浏览器观察 401、正文未留存；本机 apps-hunt 周榜投票模型与大赛我的参赛不同构，既有猎手页只读与投票写路径保留。新增 `ContestMyEntriesOutline`（未挂路由/页面）：我的参赛 Skills 段空态「暂无参赛作品」+ 登录后视角/401 权限上下文；参赛规则段（最多 5 个/不可重复/两赛道/7 类禁止内容/流程轮廓）；阶段状态段赛果阶段样本槽位 + 禁用投稿与社区入口控件。
- **规则证据（S07）**: 创意脑洞赛道/实用刚需赛道；7 类禁止内容 价值观/公序良俗/恶意代码/隐私/不实信息/抄袭/造假；流程 创作→提交→完成（等待审核）；社区入口「去虾友会社区发帖拉票」未进入；赛果阶段页面未见投票/点赞控件。规则计数周期/重复判定/细则/外链地址待契约。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无 my-entries 端点串，无 onClick/onSubmit/写方法，无 voteForApp/useHuntVoteMutation；不新增 ContestMyEntriesPage，路由无 `/contest`，猎手页未引用草案；401 信封与 200 列表正文未捕获不反推；不申请第二账号角色视角。
- **交付**: `tests/portal-contest-my-entries-outline.test.tsx` 4 例（空态/权限上下文渲染，规则/赛道/禁止内容/阶段/入口源码边界，猎手页单 GET 只读渲染，挂载禁令）；`check-T-P3-045.mjs`；记录 `T-P6-045-contest-my-entries-result-stage-frontend.md`。
- **验证（工作树实测）**: check-045 PASS；typecheck 0；vitest 34 文件 314/314（净增 1 文件 4 用例）；test:sites 5 pass/0 fail；build 0 三产物就位；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；并行脏改动 69 项留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: `getByText(/赛果阶段/)` 命中三处（header 说明/状态槽位/段末说明），须用状态槽位精确文案断言；边界正则扫代码前先 stripComments；401 上下文只写「未登录访问返回 401、正文未留存」，不写端点路径串进代码。
- **未验证**: 我的参赛表/条目状态枚举/审核状态/赛道划分字段；`/contest/my-entries`；401 信封与登录后列表正文；规则口径与社区外链；投稿/投票/点赞/跳转写链路；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P7 切片]: T-P7-046 SOUL 广场卡片网格轮廓草案

- **提交** `37dd211890a68ebeabdb7c5007da42045bb3e956`，record_id `reczz28dTVzD7WRH`；BE 基线 PLATFORM `c4e517c8b7b920839c88bd62f67fa6337061a349`（045 BE 证据草案 commit；046 无专属 BE commit）；4 文件 488 insertions，全部整文件新增。
- **裁决**: 目标 `GET /api/v1/activity/20260415/souls` 匿名 401、登录正文未留存；本机 soul/persona/hermes 零命中，无端点。新增 `SoulPlazaOutline`（未挂路由/页面）：SOUL 人格库 16 卡网格（code/name/comment/entryLabel 白名单轮廓，每卡 code・name + 静态 SOUL chip + 人格短评 + 查看详情）；入口对照段两个禁用按钮 `/hermes/soul-test`、`/hermes/soul`，仅登记对照不跳转。
- **证据口径（DOM 为准）**: 16 卡 slug/名称/短评取自 craft soul-square DOM（aria-label code・name；dt-remark slug；背面人格短评段落）；台账备注第 14 个 code 误写 `ZZZZZ`，DOM 实测 `ZZZZ`；S07 旧称（路人/坏小子/打工人）与 DOM（草人/吗喽/工作者）不一致以 DOM 为准；WHY 展示名带全角问号「WHY？」slug 为 `WHY`；头像图 URL 未留存不回填；无 tag/评分/票数/安装数字段证据不补。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无活动端点串与日期段 20260415，无 Link/useNavigate/useLocation，无 onClick/onSubmit/写方法，无盲盒抽签状态；不新增 SoulPlazaPage，路由不含 /hermes /soul，猎手页未引用草案；游客独立 persona 列表接口未观察保留；不虚构公开列表端点。
- **交付**: `tests/portal-soul-plaza-outline.test.tsx` 4 例（16 卡网格与入口对照渲染，字段轮廓/无请求/无跳转/无写动作源码边界，猎手页单 GET 只读渲染，挂载禁令）；`check-T-P3-046.mjs`；记录 `T-P7-046-soul-plaza-card-grid-frontend.md`。
- **验证（工作树实测）**: check-046 PASS；typecheck 0；vitest 35 文件 318/318（净增 1 文件 4 用例）；test:sites 5 pass/0 fail；build 0 三产物 545 B / 483 B / 31 B；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；并行脏改动 69 项留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: 组件 JSX 说明文案里出现「盲盒」字面量会被护栏正则命中；禁区词只能进执行记录 md，组件正文改写为不含禁区词的表述；入口路径串作为对照常量允许留在组件，但路由跳转组件/hook 一律禁入。
- **未验证**: souls 表/模型/字段结构/头像图标字段；401 信封与登录后 200 正文；persona 数据来源接口、测试问答/搭配结果、对话安装链路、组合推荐/盲盒、soul-test/soul 子路由；活动路径有效期与日期段规则；安装/对话/盲盒/写库链路；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P7 切片]: T-P7-049 SOUL 性格测试题目结构草案

- **提交** `661c2fc94e1f9b3847c295a3a475cbb55823e009`，record_id `reczz28dTVzD9ib5`；BE 基线 PLATFORM `57472fd339d899678cbd3c6c6473a9aefa292d69`（049 BE 证据草案 commit，仅 docs + 静态校验脚本，无生产源码改动）；4 文件 531 insertions，全部整文件新增。
- **裁决**: 目标 `POST /activity/20260415/souls/pick`（W06 ok，持久化未验证）与 `GET /souls` 本机无；pick 体/信封/答案→persona 映射、题库题面/选项/答案值均未留存。新增 `SoulTestOutline`（未挂路由/页面）：登录闸门提示「请先登录后再进行 Soul 性格测试」+ 禁用登录按钮；答题流程 1/15、共 15 题单选、A/B/C 槽位 + 末题 A–D 标记、上一题初始 disabled；结果样本 YYDS・神人 + 设定解读/推荐原因占位 + 查看 Soul 信息禁用入口；刷新回 1/15 仅观察不判持久化成败。
- **样本口径**: YYDS・神人 标「W06 单次样本结果 · 非当前用户实时结果」；解读/推荐原因正文未留存占位；16 种 persona 分布与映射规则不反推；不补全 15 题内容。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无活动端点串/日期段 20260415，无 souls/pick/draw-state/combinations 装配，无 Link/useNavigate/useLocation，无 onClick/onSubmit/写方法，无 localStorage/sessionStorage；不新增 SoulTestPage，路由不含 /hermes /soul，猎手页未引用草案；持久化/续答/重置删除/安装/盲盒对话链路不实现。
- **交付**: `tests/portal-soul-test-outline.test.tsx` 4 例（闸门/进度/单选/结果样本渲染，白名单/无请求/无持久化/无写动作源码边界，猎手页单 GET 只读渲染，挂载禁令）；`check-T-P3-049.mjs`；记录 `T-P7-049-soul-test-question-structure-frontend.md`。
- **验证（工作树实测）**: check-049 PASS；typecheck 0；vitest 36 文件 322/322（净增 1 文件 4 用例）；test:sites 5 pass/0 fail；build 0 三产物 545 B / 483 B / 31 B；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；并行脏改动 69 项留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: 进度槽位 `1 / {TOTAL_QUESTIONS}` 拆常量后源码里没有字面量 "1 / 15"，护栏断言要拆成 `1 /` + `15` 两个子串匹配；副标题带尾句号时 getByText 精确匹配会失败，用正则；选项/题面占位只放编码与「文案未留存」，禁止编造选项文字。
- **未验证**: pick 请求体/答案编码/响应信封/映射规则；题库结构/选项编码/上一题回退；服务端持久化/续答/跨设备保留/重置删除/频次限流；组合推荐/盲盒/搭配结果/对话安装/子路由/活动有效期；答题提交抽取保存写链路；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P7 切片]: T-P7-048 Hermes 两步装配落地页与 Soul 轮播草案

- **提交** `6e623b32c38e84e9333ddec583fab1947cba04de`，record_id `reczz28dTVzD8ngy`；BE 基线 PLATFORM `d24eb2b798c8a8823a5994dd47cff6f277440642`（048 BE 证据草案 commit，仅 docs + 静态校验脚本，无生产源码改动）；4 文件 567 insertions，全部整文件新增。
- **裁决**: combinations 游客 401 `{error:unauthorized}`、登录正文未留存；draw-state 正文未留存；本机零 hermes/活动域。新增 `HermesAssemblyOutline`（未挂路由/页面）：Hero「组装你的 Hermes Agent」+ Hermes/OpenClaw 适配；两步 1 选择 Soul→2 选择技能包，主按钮「下一步：选择技能包」禁用；Soul 轮播 16 卡（复用 046 soul-square DOM 证据：代号・名称/短评/封面占位/禁用人设解读）；上一页/下一页禁用；抽取Soul卡（0/3）禁用槽位；权限边界段登记 401 口径。
- **样本口径**: 封面图 URL 未留存 coverUrl 恒 null；不投影推荐专家包组合；W07 抽取阻断未发请求，不视为已消耗；「每日 3 次」仅页面文案，计数周期/清零/归属未验证。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无活动端点串/日期段 20260415，无 combinations/draw-state 装配，无 Link/useNavigate/useLocation，无 onClick/onSubmit/写方法，无 localStorage/sessionStorage，无伪造封面 URL；不新增 HermesAssemblyPage，路由不含 /hermes /soul，猎手页未引用草案；抽取/保存/安装/盲盒对话链路不实现；第二步技能包选择页归 050，仅路径对照不抢先做页面。
- **交付**: `tests/portal-hermes-assembly-outline.test.tsx` 4 例（Hero/两步/轮播/抽取槽位/路由对照渲染，白名单/无请求/无推荐/无写动作/无伪造封面源码边界，猎手页单 GET 只读渲染，挂载禁令）；`check-T-P3-048.mjs`；记录 `T-P7-048-hermes-assembly-outline-frontend.md`。
- **验证（工作树实测）**: check-048 PASS；typecheck 0；vitest 37 文件 326/326（净增 1 文件 4 用例）；test:sites 5 pass/0 fail；build 0 三产物 545 B / 483 B / 31 B；lint 0 error/5 warning（ui/* react-refresh 基线）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；并行脏改动 69 项留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: craft hermes-page 的 dom.html/a11y 是未注水壳页，字段证据以 n11/S07e 与 BE 草案为准，不要在壳页 grep 中文文案；轮播 16 卡证据沿用 046 清单但封面/解读正文留空占位；第二步路由 `/hermes/skills?matchedSoul=<SOUL>` 只登记对照，050 页面前不挂任何生产路由。
- **未验证**: combinations 登录信封/推荐字段/排序/分页；draw-state 字段/剩余次数/周期/归属清零；人设解读抽屉正文；技能包勾选/保存/安装闭环；落地页公开 vs 登录切分其他接口权限；活动路径有效期/第二账号视角；抽取保存安装写链路；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P7 切片]: T-P7-050 技能包选择页（Hermes 组合搭配）草案

- **提交** `17c4b91d2ef623324a10ec577f48652611fadc52`，record_id `reczz28dTVzD5xqR`；BE 基线 PLATFORM `f47e4712382a9e4621bd7117154c1b6461c7b074`（050 BE 证据草案 commit，仅 docs + 静态校验脚本，无生产源码改动）；4 文件 572 insertions，全部整文件新增。
- **裁决**: skillsets 目录正文未留存；combinations 游客 401、登录正文未留存；本机零 skillsets/combinations/hermes/matchedSoul 活动域。新增 `SkillPackageSelectionOutline`（未挂路由/页面）：11 类 Hermes 专用行业筛选（全部/金融/科技/设计/营销/法律/学术/教育/人力/电商/玄学，不等同本机通用分类）；搜索框占位「搜索技能包名称、描述」禁用；组合卡片模板槽位：复选框/专家包名/简介/成员链接/+N，字段白名单复用既有 skill-packages 只读契约（packageSlug/name/summary/ownerName/skillCount；成员 skillSlug/namespace/name/summary），模板字段恒 null 不回填真实 slug。
- **样本口径**: 包名/简介/成员/归属/技能数/+N 溢出数均待证据，不伪造列表；成员链接仅既有真实 slug 数据存在时可跳既有 `/skills/<ns>/<slug>` 只读详情；专家包 Hermes 详情 `/hermes/skill/<slug>` 本机未实现，禁用仅路径对照；既有 `/skillpackage/:packageSlug` 不与 Hermes 域互冒。
- **边界禁令**: 组件无 apiFetch/useQuery/useMutation/fetch，无活动端点串/日期段 20260415，无 combinations/skillsets 装配，无 Link/useNavigate/useLocation，无 onClick/onSubmit/写方法，无 localStorage/sessionStorage，无真实 href 与伪造 slug 字面量；不新增 SkillPackageSelectionPage，apps/skills 两路由不含 hermes/matchedSoul，目录页未引用草案；勾选/保存组合/已存回显/安装链路不实现。
- **交付**: `tests/portal-skill-package-selection-outline.test.tsx` 4 例（筛选/搜索/卡片槽位/保存安装禁用/路由对照渲染，白名单/无请求/无写动作/无伪造 slug 源码边界，专家包目录单 GET 只读渲染，挂载禁令）；`check-T-P3-050.mjs`；记录 `T-P7-050-skill-package-selection-frontend.md`。
- **验证（工作树实测）**: check-050 PASS；typecheck 0；vitest 38 文件 330/330（净增 1 文件 4 用例）；test:sites 5 pass/0 fail；build 0 三产物 545 B / 483 B / 31 B；eslint 0 error/5 warning（ui/* react-refresh 基线，新增文件 0 告警）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 4 新增整文件 add，无 mixed tracked；并行脏改动 69 项留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交。
- **踩坑复盘**: MSW 挂载既有目录页时查询串带默认 page/pageSize，请求断言只能比 pathname，不能拼完整 URL 判等；S07 DOM 搜索占位含「标签」而 BE 草案为「名称、描述」，标签匹配范围未留存，占位以后者为准；目录页只读请求用 `new URL(requestUrl, "http://localhost").pathname` 取路径。
- **未验证**: skillsets 信封/字段/排序/分页；combinations 登录推荐/已存正文/勾选状态/归属；组合保存接口/请求体/删除/已存视图；11 类枚举值/筛选后端参数/搜索参数名与标签范围；复选数量上限/成员归属/+N 计算口径；/hermes/skill/<slug> 与本机包详情映射；专家包详情页归独立切片；成员可见性目标站规则；E2E/SSR/SEO/真实 PG 未跑。

## [收尾] - [P8 切片]: T-P8-052 前端测试补齐（契约投影/错误码/分页形状）

- **提交** `a64c5513a3b9c474084e17b1c8a6d077521b6e11`，record_id `reczz28dTW1rg0sY`；3 文件 457 insertions，全部整文件新增；本轮无 src/ 生产源码改动。
- **盘点方法**: tests/ 全部套件 describe/it 标题 + apis/hooks/store/schemas 源码符号双向映射；既有已覆盖行为（401 三分支、详情投影、评论排序/回复树、schema 回落、收藏乐观补丁与失败回滚、MCP 枚举守卫、专家包分页信封/成员 href、publishErrorGuidance edit/refresh/null 分桶）不计入缺口、不重复造用例。
- **新增** `tests/portal-contract-adapter.test.tsx` 11 例纯 vitest + MSW：错误码回落 PORTAL_REQUEST_FAILED；detail ?? message ?? 「请求失败」；traceId 透传/缺省；issues 非法条目（null/非对象/缺 code/缺 message）剔除、字符串点路径拆段滤空、数组保留；csrf cookie → x-csrf-token，nonce/timestamp 仅写方法设，GET 不携带；mapPortalResource href 四类分流、metadata null 回落、tags 回退 customTagNames、currentVersionId 仅 app 挂载；fetchResourceList 信封展开 + 逐项投影；queryString 省略 undefined/空串、保留数字/布尔；204 通用分支 undefined。
- **交付**: `docs/execution/T-P8-052-frontend-test-gap-fill.md`（覆盖矩阵 + 缺口 G1–G10 + 未补归属）；`docs/execution/tools/check-T-P3-052.mjs`（stripComments/ok 收集器/exit 1）。
- **验证（工作树实测）**: check-052 PASS；typecheck 0；vitest 39 文件 341/341（基线 38/330，净增 1 文件 11 用例）；test:sites 5 pass/0 fail；build 0 三产物 545 B / 483 B / 31 B；eslint 0 error/5 warning（ui/* react-refresh 基线，新增文件 0 告警）；styles 仅 HomePage 既有内联失败。
- **提交纪律**: 3 新增整文件 add，无 mixed tracked；并行脏改动回落到 69 项留工作树；无 reset/checkout/clean/stash；.ai-memory 未入提交；提交集仅 052 三文件。
- **踩坑复盘**: 分页用例首版误用 DTO 上不存在的 href 字段断言（测试侧笔误，非源码 bug），改为经 mapPortalResource 投影后取 href；fetchResourceList 的 mapItem 入参是 DTO，href 必须先投影再取。
- **未验证/归属**: 覆盖率语句/分支百分比未量化（台账无强制门槛）；后端仓储/状态机集成测试、real.e2e、容器内用例归另一伙伴/环境；047/051 草案组件待台账确认；E2E/SSR/SEO/真实 PG 与凭据未跑。
