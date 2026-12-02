# REA 游客态公开扩展实证运行汇总 — skillhub.cn

- 工具：rea-agents（morluto/rea），版本 **6.10.1**（基线 `rea-agents@6.10.1`）
- 目标：https://www.skillhub.cn/
- 运行日期：2026-11-23（Asia/Shanghai）
- 运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 边界：Tourist public read-only; no login, no write, no payment, no publish, no auth bypass; login-boundary branches stopped and recorded.
- 场景总数（本轮新增）：**20**；分状态：**success 15**，**failed 1**，**not_found 2**，**login_blocked 2**；存档失败尝试：6
- 证据口径：本轮新采集标「新证据」；既有 21 场景引用标「旧证据」，原始包见 reference-old/。

## 1. 环境、安装与真实命令

- Node：v22.23.4（/opt/nodejs/22/bin/node），npm 10.9.9；满足包 engines `^22.23.4 || ^24.22.1 || >=26.12.1`。
- 浏览器：Chromium 146.0.7680.31（/usr/local/bin/browser）；playwright-core 1.64.1（随包内置）。
- 安装：未做全局变更；`npm pack rea-agents@6.10.1` 解包到 `tool/package/`（tgz 42,255,486B，见 `tool/rea-agents-6.10.1.tgz`）。
- 运行前缀：`export REA_BROWSER_NO_SANDBOX=true`（容器无 user namespace）。
- 真实命令（逐场景串行，stdout/stderr 落盘）：

```bash
node tool/package/scripts/rea.mjs capture-browser-scenario evidence/scenarios/<id>.json --json \
  > evidence/results/<id>_result.json 2> evidence/results/<id>_stderr.txt
```
- 采集配置：`response_body: true`，`request_body: false`，`header_values: false`（不保留任何请求头取值；仅记录 header_names）。
- 卫生处理：登录一次性 `state`/`ts` 参数在保留副本中已置 `<redacted>`；未记录 Cookie/Token/认证头/个人敏感信息。
- 环境探针原始输出：`evidence/raw/env_probe.txt`、`evidence/raw/rea_version.txt`、`evidence/raw/rea_doctor.txt`、`evidence/raw/rea_help.txt`、`evidence/raw/rea_capabilities.txt`。doctor 中 Hopper/Ghidra/IDA/jadx 等可选逆向引擎缺失，不影响本轮浏览器场景能力。

## 2. 公开路由扫描（shell 层，只读 curl）

入口来自 live `evidence/network/sitemap.xml`（19 条 loc）与 `evidence/network/robots.txt`；未猜测未收录路径。shell 扫描结果：`evidence/network/p0_shells/sweep_index.tsv`（HTML 壳字节数/标题）。除 `/tutorials`（SSR 46439B）外，其余均为约 7.4KB CSR 空壳，HTTP 200。

## 3. 本轮新增场景明细

### n0_smoke — 首页基线 【success】

- 页面 URL：https://www.skillhub.cn/
- 公开入口证据：直开公开首页 https://www.skillhub.cn/；旧 REA s0 同址可复用对照。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:22:22.000Z
- 采集耗时：9964 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app main
  - settle：wait_for_timeout；duration_ms=2500
- 证据路径：
  - scenario_input：evidence/scenarios/n0_smoke.json
  - result：evidence/results/n0_smoke_result.json
  - stderr：evidence/results/n0_smoke_stderr.txt
  - screenshot：evidence/screenshots/n0_smoke.png
  - dom：evidence/network/dom/n0_smoke.html
  - bodies：14 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/skills?page=1&pageSize=8&sortBy=stars&order=desc（参数：page, pageSize, sortBy, order）
  - GET 200 /api/v1/showcase/trending
  - GET 200 /api/v1/enterprises/featured?pageSize=6（参数：pageSize）
  - GET 200 /api/v1/enterprises/org-r64ixwde
  - GET 200 /api/v1/enterprises/org-1p7vfy73
  - GET 200 /api/v1/enterprises/org-yvge8exz
  - GET 200 /api/v1/enterprises/org-qm8l8iwu
  - GET 200 /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc（参数：page, pageSize, sortBy, order）
  - GET 200 /api/skills?page=1&pageSize=1&source=community（参数：page, pageSize, source）
  - GET 200 /api/skills?page=1&pageSize=1&source=enterprise（参数：page, pageSize, source）
  - GET 200 /api/v1/enterprises?page=1&pageSize=1（参数：page, pageSize）
  - GET 200 /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified（参数：page, page_size, sort, scope）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[3]"],"total":236301}
  - /api/skills?page=1&pageSize=8&sortBy=stars&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[8]"],"total":236301}
  - /api/skills?page=1&pageSize=1&source=community → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[1]"],"total":172927}
  - /api/skills?page=1&pageSize=1&source=enterprise → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[1]"],"total":90122}
  - /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[12]"],"total":24768}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236301}
  - /api/v1/enterprises?page=1&pageSize=1 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[1]"],"total":2205}
  - /api/v1/enterprises/org-r64ixwde → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/featured?pageSize=6 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[6]"],"total":7}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/enterprises/org-1p7vfy73 → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-yvge8exz → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-qm8l8iwu → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
- 结论：游客态首页 CSR 壳运行时渲染；导航 Hero、轮播、榜单、Plugin、企业、专家包横幅与页脚可见；首屏并发公开读取接口与旧基线一致。
- 异常：showcase/trending 本轮响应体未被 Playwright 保留（旧 p1_rerun/showcase_trending.json 可复用）。
- 限制：仅观察首屏 3 秒窗口；未滚动加载更多榜单；响应体以 Playwright Response.body() 为准，不保证等于线路字节。
- 待确认：首页懒加载榜单后续分页、轮播自动切换时序未验证。
- 登录边界：无；游客 GET /api/v1/auth/me 返回 401 {error:unauthorized}，属正常未登录态。

### n10_contest_winners — 大赛-获奖榜 【success】

- 页面 URL：https://www.skillhub.cn/contest/winners
- 公开入口证据：sitemap /contest/winners；赛季切换默认 season=3。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:24:59.000Z
- 采集耗时：9911 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n10_contest_winners.json
  - result：evidence/results/n10_contest_winners_result.json
  - stderr：evidence/results/n10_contest_winners_stderr.txt
  - screenshot：evidence/screenshots/n10_contest_winners.png
  - dom：evidence/network/dom/n10_contest_winners.html
  - bodies：7 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/v1/contest/seasons
  - GET 200 /api/v1/contest/seasons
  - GET 200 /api/v1/contest/info
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
  - GET 200 /api/v1/contest/2026-s3/final-awards?season=3（参数：season）
- 响应字段摘要：
  - /api/v1/contest/seasons → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["items","items[3]"],"total":null}
  - /api/v1/contest/info → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["awards","contestId","endDate","name","nextSeasonStart","resultDate","seasonNumber","sponsors","startDate","stats","status","submissionEndDate"],"total":null}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/contest/seasons → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["items","items[3]"],"total":null}
  - /api/v1/contest/2026-s3/final-awards?season=3 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["awardCounts","awards","contestId","seasonNumber"],"total":null}
- 结论：荣誉榜公开：GET /api/v1/contest/seasons（s1/s2/s3 均 result）、/contest/info、/api/v1/contest/2026-s3/final-awards?season=3；awardCounts gold/silver/bronze/sparkle，awards 条目含 awardName、awardTier、awardedAt、category、contestId、displayName、downloads、iconUrl、namespace、ownerHandle；榜单分组：校园创意大师/校园实用大师/校园人气大师。
- 异常：seasons 接口在本页被请求两次。
- 限制：未切换历史赛季；获奖作品外链到普通技能详情。
- 待确认：历史赛季获奖数据、奖项图标与名次字段待确认。
- 登录边界：无。

### n11_hermes — AI 搭子（/hermes） 【success】

- 页面 URL：https://www.skillhub.cn/hermes
- 公开入口证据：sitemap /hermes；SOUL 子路由挂在 /hermes 下；页面自述适配 Hermes、OpenClaw 等智能体平台。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:25:18.000Z
- 采集耗时：10536 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n11_hermes.json
  - result：evidence/results/n11_hermes_result.json
  - stderr：evidence/results/n11_hermes_stderr.txt
  - screenshot：evidence/screenshots/n11_hermes.png
  - dom：evidence/network/dom/n11_hermes.html
  - bodies：4 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 401 /api/v1/activity/20260415/combinations?page=1&pageSize=1（参数：page, pageSize）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/activity/20260415/combinations?page=1&pageSize=1 → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：/hermes 为『AI 搭子』装配落地页：步骤 1 选择 Soul、步骤 2 选择技能包；公开展示速查人格卡；GET /api/v1/activity/20260415/combinations?page=1&pageSize=1 返回 401（组合推荐需登录）。
- 异常：活动路径含日期段 20260415，可能随活动轮换。
- 限制：组合推荐、盲盒抽取（0/3）未登录不可见；页面未提供独立 Soul 列表接口证据。
- 待确认：登录后验证组合推荐、盲盒抽取、技能包搭配；活动路径有效期待观察。
- 登录边界：入口 URL https://www.skillhub.cn/hermes；被拦截功能：combinations 组合推荐；401 {error:unauthorized}。

### n12_skills_list — 全部技能（保留模块缺口） 【success】

- 页面 URL：https://www.skillhub.cn/skills
- 公开入口证据：导航 /skills?sortBy=score；旧 REA s2 同址。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:25:37.000Z
- 采集耗时：12129 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n12_skills_list.json
  - result：evidence/results/n12_skills_list_result.json
  - stderr：evidence/results/n12_skills_list_stderr.txt
  - screenshot：evidence/screenshots/n12_skills_list.png
  - dom：evidence/network/dom/n12_skills_list.html
  - bodies：4 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/skills?page=1&pageSize=24&sortBy=score&order=desc（参数：page, pageSize, sortBy, order）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/skills?page=1&pageSize=24&sortBy=score&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：默认列表 GET /api/skills?page=1&pageSize=24&sortBy=score&order=desc；页内排序 Tab（全部/近期飙升/收藏量/最近上新）、搜索框、列表/卡片切换、场景分类控件可见；卡片含分类标签与下载/配置标记。
- 异常：无。
- 限制：本轮未重复排序/搜索点击（旧 s2/s2b/s2c/s2d 已覆盖）；首屏未见分页控件，疑似懒加载。
- 待确认：场景分类下拉选项与筛选请求、滚动加载下一页的请求参数待确认（见 n12b 失败记录）。
- 登录边界：无。

### n12b_skills_category — 全部技能-分类筛选交互（失败保留） 【failed】

- 页面 URL：https://www.skillhub.cn/skills
- 公开入口证据：n12 页内 aria-label=场景分类 控件。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:19:49.000Z
- 采集耗时：14029 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - open_category：click；locator=css:[aria-label='场景分类']
  - wait_options：wait_for_timeout；duration_ms=1500
- 证据路径：
  - scenario_input：evidence/scenarios/n12b_skills_category.json
  - result：evidence/results/failures/n12b_skills_category_click_timeout.json
  - stderr：evidence/results/failures/n12b_skills_category_stderr.txt
  - dom：evidence/network/dom/n12b_skills_category_click_timeout.html
  - bodies：4 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/skills?page=1&pageSize=24&sortBy=score&order=desc（参数：page, pageSize, sortBy, order）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236290}
  - /api/skills?page=1&pageSize=24&sortBy=score&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236290}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：点击 [aria-label='场景分类'] 10000ms 超时，下拉选项未展开；未产生筛选请求。失败为定位/可操作性问题，不作为分类功能不存在的证据。
- 异常：控件为自定义 Radix/Select 触发层，aria-label 节点可能非可点击目标；存在移动端/桌面双控件严格模式风险（旧 F11 同类陷阱）。
- 限制：未改用 role=combobox 或父级 trigger 重试；选项清单与 category 参数未取得。
- 待确认：后续需用可点击 trigger 定位重试点开分类下拉，记录选项与 /api/skills?category= 请求。
- 登录边界：无。

### n13_detail_segments — 技能详情公开段（保留模块缺口） 【success】

- 页面 URL：https://www.skillhub.cn/skills/zcwl/multi-search-engine
- 公开入口证据：旧预研定位详情 /skills/zcwl/multi-search-engine；旧 s3/s3b 同址。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:25:59.000Z
- 采集耗时：10250 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n13_detail_segments.json
  - result：evidence/results/n13_detail_segments_result.json
  - stderr：evidence/results/n13_detail_segments_stderr.txt
  - screenshot：evidence/screenshots/n13_detail_segments.png
  - dom：evidence/network/dom/n13_detail_segments.html
  - bodies：10 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/v1/skills/multi-search-engine/evaluation?namespace=zcwl（参数：namespace）
  - GET 200 /api/v1/contest/info
  - GET 200 /api/v1/contest/skills/multi-search-engine/joined
  - GET 200 /api/v1/skills/multi-search-engine/files?version=3.0.4&namespace=zcwl（参数：version, namespace）
  - GET 200 /api/v1/open/skills/multi-search-engine/versions/3.0.4/signature?namespace=zcwl（参数：namespace）
  - GET 200 /api/v1/skills/multi-search-engine/token-usage?namespace=zcwl（参数：namespace）
  - GET 200 /api/v1/skills/multi-search-engine/recommendations?pageSize=3&namespace=zcwl（参数：pageSize, namespace）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
  - GET 302 /api/v1/skills/multi-search-engine/file?path=SKILL.md&version=3.0.4&namespace=zcwl（参数：path, version, namespace）
- 响应字段摘要：
  - /api/v1/skills/multi-search-engine/evaluation?namespace=zcwl → {"kind":"object","top_keys":["createdAt","dimensions","skillId","summary","updatedAt","userSummary","versionId"],"inner_keys":["createdAt","dimensions","skillId","summary","updatedAt","userSummary","versionId"],"total":null}
  - /api/v1/open/skills/multi-search-engine/versions/3.0.4/signature?namespace=zcwl → {"kind":"object","top_keys":["content_hash","hash_version","key_id","payload","signature","signed","signed_at"],"inner_keys":["content_hash","hash_version","key_id","payload","signature","signed","signed_at"],"total":null}
  - /api/v1/contest/info → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["awards","contestId","endDate","name","nextSeasonStart","resultDate","seasonNumber","sponsors","startDate","stats","status","submissionEndDate"],"total":null}
  - /api/v1/contest/skills/multi-search-engine/joined → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["joined","slug"],"total":null}
  - /api/v1/skills/multi-search-engine/token-usage?namespace=zcwl → {"kind":"object","top_keys":["available","found","estimated","model","requestId","queryType","updatedAt","usage","referenceNote"],"inner_keys":["available","found","estimated","model","requestId","queryType","updatedAt","usage","referenceNote"],"total":null}
  - /api/v1/skills/multi-search-engine/recommendations?pageSize=3&namespace=zcwl → {"kind":"object","top_keys":["hasMore","items","namespace","nextCursor","slug","traceId"],"inner_keys":["hasMore","items","namespace","nextCursor","slug","traceId","items[3]"],"total":null}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/skills/multi-search-engine/files?version=3.0.4&namespace=zcwl → {"kind":"object","top_keys":["count","files","namespace","version"],"inner_keys":["count","files","namespace","version"],"total":null}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：详情公开段本轮重跑确认：evaluation、files、open signature、token-usage、recommendations 均 200；另观察到 contest/skills/{slug}/joined 参赛状态、file 正文 302 跳转；推荐接口 hasMore/items/nextCursor/slug/traceId，token-usage 含 available/found/estimated/model/requestId/queryType/usage/referenceNote，签名含 content_hash/hash_version/key_id/payload/signature/signed/signed_at。
- 异常：file?path=SKILL.md 返回 302（跳转 COS/正文），与旧 p1 file_skill_md_followed 一致。
- 限制：未逐 Tab 切换评论/版本/评测（旧证据 p1 可复用）；雷达图数值未与接口逐项对齐。
- 待确认：版本历史点选联动、评论最新排序复用旧结论；详情推荐翻页待确认。
- 登录边界：收藏/评论写操作未执行；游客 auth/me 401。

### n14a_about — 关于（占位路由） 【not_found】

- 页面 URL：https://www.skillhub.cn/about
- 公开入口证据：sitemap /about。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:16:10.000Z
- 采集耗时：10209 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n14a_about.json
  - result：evidence/results/n14a_about_result.json
  - stderr：evidence/results/n14a_about_stderr.txt
  - dom：evidence/network/dom/n14a_about.html
  - bodies：3 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236288}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：SEO title 为『关于 SkillHub - AI Skills 社区』，但正文渲染站内『? page not found 你访问的页面已不存在或已下线～返回首页』占位；无独立业务接口（仅导航级 auth/me、categories、/api/skills）。
- 异常：sitemap 收录但内容页下线/空壳。
- 限制：未发现其他关于页入口。
- 待确认：若后台上线关于内容，需重测正文与接口。
- 登录边界：无。

### n14b_updates — 更新动态（占位路由） 【not_found】

- 页面 URL：https://www.skillhub.cn/updates
- 公开入口证据：sitemap /updates。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:16:30.000Z
- 采集耗时：7643 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n14b_updates.json
  - result：evidence/results/n14b_updates_result.json
  - stderr：evidence/results/n14b_updates_stderr.txt
  - dom：evidence/network/dom/n14b_updates.html
  - bodies：3 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236288}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：SEO title 为『更新动态 - SkillHub』，正文同样为 page not found 占位；无独立更新动态接口。
- 异常：sitemap 收录但内容页下线/空壳。
- 限制：未发现动态列表其他入口。
- 待确认：更新动态列表上线后重测。
- 登录边界：无。

### n14c_docs_signature — 验签文档 【success】

- 页面 URL：https://www.skillhub.cn/docs/verify-signature
- 公开入口证据：详情页『使用说明』链接 /docs/verify-signature?slug=...；sitemap 收录。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:16:46.000Z
- 采集耗时：7094 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n14c_docs_signature.json
  - result：evidence/results/n14c_docs_signature_result.json
  - stderr：evidence/results/n14c_docs_signature_stderr.txt
  - dom：evidence/network/dom/n14c_docs_signature.html
  - bodies：3 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/v1/open/skills/getnote/versions/1.5.7/signature
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/open/skills/getnote/versions/1.5.7/signature → {"kind":"object","top_keys":["content_hash","hash_version","key_id","payload","signature","signed","signed_at"],"inner_keys":["content_hash","hash_version","key_id","payload","signature","signed","signed_at"],"total":null}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：公开文档页：如何验证 Skill 内容、发给 Agent 验签、结果说明、验签在查什么、终端自检、开发者 API 集成四步（获取版本签名/平台公钥/Ed25519 验签/内容指纹比对）；示例 GET /api/v1/open/skills/getnote/versions/1.5.7/signature 200。
- 异常：文档示例签名取自固定示例技能 getnote@1.5.7。
- 限制：未在终端实际执行验签命令；公钥获取入口未单独核验。
- 待确认：公钥接口路径与文档命令可执行性待受控环境验证。
- 登录边界：无。

### n15_area_featured — 精选榜单专区 【success】

- 页面 URL：https://www.skillhub.cn/areas/featured
- 公开入口证据：sitemap /areas/featured。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:26:18.000Z
- 采集耗时：10767 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n15_area_featured.json
  - result：evidence/results/n15_area_featured_result.json
  - stderr：evidence/results/n15_area_featured_stderr.txt
  - screenshot：evidence/screenshots/n15_area_featured.png
  - dom：evidence/network/dom/n15_area_featured.html
  - bodies：4 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - POST 200 /api/v1/skills/batch
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/v1/skills/batch → {"kind":"object","top_keys":["count","items","missing"],"inner_keys":["count","items","missing","items[10]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：专区公开渲染精选榜单；成员技能经 POST /api/v1/skills/batch 批量公开读取（count=10），条目含 latestVersion、owner、securityReports 等；与旧专家包 batch 行为同类，非业务写入。
- 异常：batch 为 POST 但语义为公开批量读取，本轮未扩大 POST 使用。
- 限制：其余 areas 子路由（618/gaokao/miniprogram）仅取得 CSR 壳，未在浏览器渲染验证。
- 待确认：其他活动专区内容与数据来源待确认。
- 登录边界：无。

### n1_nav_desktop_menus — 整站导航-桌面端 【success】

- 页面 URL：https://www.skillhub.cn/
- 公开入口证据：首页顶部导航真实控件：[dt-eid='nav-primary-group']（更多）、[dt-eid='nav-open-source-trigger']（开源）。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:22:41.000Z
- 采集耗时：9552 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - open_more_menu：click；locator=css:[dt-eid='nav-primary-group']
  - wait_more_menu：wait_for；locator=css:[role='menu']
  - settle_more：wait_for_timeout；duration_ms=1500
  - open_source_menu：click；locator=css:[dt-eid='nav-open-source-trigger']
  - settle_source：wait_for_timeout；duration_ms=1500
- 证据路径：
  - scenario_input：evidence/scenarios/n1_nav_desktop_menus.json
  - result：evidence/results/n1_nav_desktop_menus_result.json
  - stderr：evidence/results/n1_nav_desktop_menus_stderr.txt
  - screenshot：evidence/screenshots/n1_nav_desktop_menus.png
  - dom：evidence/network/dom/n1_nav_desktop_menus.html
  - bodies：14 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/skills?page=1&pageSize=8&sortBy=stars&order=desc（参数：page, pageSize, sortBy, order）
  - GET 200 /api/v1/showcase/trending
  - GET 200 /api/v1/enterprises/featured?pageSize=6（参数：pageSize）
  - GET 200 /api/v1/enterprises/org-r64ixwde
  - GET 200 /api/v1/enterprises/org-1p7vfy73
  - GET 200 /api/v1/enterprises/org-yvge8exz
  - GET 200 /api/v1/enterprises/org-qm8l8iwu
  - GET 200 /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc（参数：page, pageSize, sortBy, order）
  - GET 200 /api/skills?page=1&pageSize=1&source=community（参数：page, pageSize, source）
  - GET 200 /api/skills?page=1&pageSize=1&source=enterprise（参数：page, pageSize, source）
  - GET 200 /api/v1/enterprises?page=1&pageSize=1（参数：page, pageSize）
  - GET 200 /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified（参数：page, page_size, sort, scope）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/skills?page=1&pageSize=1&source=community → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[1]"],"total":172927}
  - /api/skills?page=1&pageSize=1&source=enterprise → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[1]"],"total":90122}
  - /api/skills?page=1&pageSize=8&sortBy=stars&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[8]"],"total":236301}
  - /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[12]"],"total":24768}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236301}
  - /api/v1/enterprises?page=1&pageSize=1 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[1]"],"total":2205}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[3]"],"total":236301}
  - /api/v1/enterprises/featured?pageSize=6 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[6]"],"total":7}
  - /api/v1/enterprises/org-r64ixwde → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-1p7vfy73 → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-yvge8exz → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-qm8l8iwu → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
- 结论：桌面常驻导航：全部技能 /skills?sortBy=score、企业专区 /enterprise-zone、SkillPay /skillpay、插件 /plugins、使用指南 /tutorials；『更多』下拉公开项：专家包 /skillspackage、SOUL 广场 /soul、大赛 /contest；『开源』下拉为两个外链：GitHub Tencent/LoopForge、https://loopforge.cn/。
- 异常：下拉为 Radix 菜单，菜单项是运行时渲染的 button/anchor，静态壳 HTML 不含这些链接。
- 限制：未点击菜单内外链跳转（避免离开目标站）；开源菜单其余条目未逐项展开。
- 待确认：开源下拉是否还有其他外链，需登录态或更长观察窗口确认。
- 登录边界：无；导航『发布 Skill』『登录』按钮未点击。

### n2_nav_mobile_menu — 整站导航-移动端 【success】

- 页面 URL：https://www.skillhub.cn/
- 公开入口证据：390×844 DP2 视口；汉堡按钮 aria-label=打开导航菜单，点击后变为『关闭导航菜单』。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:22:59.000Z
- 采集耗时：8172 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - open_drawer：click；locator=css:[aria-label='打开导航菜单']
  - wait_drawer：wait_for_timeout；duration_ms=1500
- 证据路径：
  - scenario_input：evidence/scenarios/n2_nav_mobile_menu.json
  - result：evidence/results/n2_nav_mobile_menu_result.json
  - stderr：evidence/results/n2_nav_mobile_menu_stderr.txt
  - screenshot：evidence/screenshots/n2_nav_mobile_menu.png
  - dom：evidence/network/dom/n2_nav_mobile_menu.html
  - bodies：14 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/skills?page=1&pageSize=8&sortBy=stars&order=desc（参数：page, pageSize, sortBy, order）
  - GET 200 /api/v1/showcase/trending
  - GET 200 /api/v1/enterprises/featured?pageSize=6（参数：pageSize）
  - GET 200 /api/v1/enterprises/org-r64ixwde
  - GET 200 /api/v1/enterprises/org-1p7vfy73
  - GET 200 /api/v1/enterprises/org-yvge8exz
  - GET 200 /api/v1/enterprises/org-qm8l8iwu
  - GET 200 /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc（参数：page, pageSize, sortBy, order）
  - GET 200 /api/skills?page=1&pageSize=1&source=community（参数：page, pageSize, source）
  - GET 200 /api/skills?page=1&pageSize=1&source=enterprise（参数：page, pageSize, source）
  - GET 200 /api/v1/enterprises?page=1&pageSize=1（参数：page, pageSize）
  - GET 200 /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified（参数：page, page_size, sort, scope）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/skills?page=1&pageSize=8&sortBy=stars&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[8]"],"total":236303}
  - /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[3]"],"total":236303}
  - /api/skills?page=1&pageSize=1&source=community → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[1]"],"total":172927}
  - /api/skills?page=1&pageSize=1&source=enterprise → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[1]"],"total":90122}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[12]"],"total":24768}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/enterprises?page=1&pageSize=1 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[1]"],"total":2205}
  - /api/v1/enterprises/featured?pageSize=6 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[6]"],"total":7}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/enterprises/org-1p7vfy73 → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-yvge8exz → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-r64ixwde → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-qm8l8iwu → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
- 结论：移动抽屉展开后可见常驻主链接：全部技能、企业专区、SkillPay、插件、使用指南；抽屉内未展开『更多』子菜单，未见 SOUL/大赛/专家包二级入口。
- 异常：抽屉 DOM 与首页同树，菜单项与首屏卡片链接混在一起，需按导航区区分。
- 限制：未展开抽屉内的二级/更多菜单；移动端触控时序未深入。
- 待确认：移动端『更多』二级菜单内容、抽屉内登录/发布入口行为待确认。
- 登录边界：无。

### n4_enterprise_zone — 企业专区-列表 【success】

- 页面 URL：https://www.skillhub.cn/enterprise-zone
- 公开入口证据：导航『企业专区』/enterprise-zone；sitemap 收录；旧首页企业卡片区可对照。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:23:17.000Z
- 采集耗时：7126 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n4_enterprise_zone.json
  - result：evidence/results/n4_enterprise_zone_result.json
  - stderr：evidence/results/n4_enterprise_zone_stderr.txt
  - screenshot：evidence/screenshots/n4_enterprise_zone.png
  - dom：evidence/network/dom/n4_enterprise_zone.html
  - bodies：7 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/v1/enterprises/featured?pageSize=5（参数：pageSize）
  - GET — /api/v1/enterprises/latest?pageSize=6（参数：pageSize）
  - GET 200 /api/v1/enterprises/hot-skills?pageSize=6（参数：pageSize）
  - GET 200 /api/v1/enterprises/industry-tags
  - GET 200 /api/v1/enterprises?sort=downloads&page=1&pageSize=18（参数：sort, page, pageSize）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/v1/enterprises/featured?pageSize=5 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[5]"],"total":7}
  - /api/v1/enterprises/industry-tags → {"kind":"object","top_keys":["items"],"inner_keys":["items","items[12]"],"total":null}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/enterprises/hot-skills?pageSize=6 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[6]"],"total":89002}
  - /api/v1/enterprises?sort=downloads&page=1&pageSize=18 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[18]"],"total":2205}
- 结论：公开企业专区落地：精选企业、最新入驻、热门技能、行业标签、企业列表四段；列表 GET /api/v1/enterprises?sort=downloads&page=1&pageSize=18，total=2205；企业详情路由 /enterprise/:orgId。
- 异常：/api/v1/enterprises/latest?pageSize=6 在观察窗口内 request-unfinished，响应状态与正文未保留。
- 限制：未翻页、未切换行业标签或排序；企业卡片外链跳转未逐一点击。
- 待确认：latest 接口重跑、行业标签筛选与列表分页/排序交互待确认。
- 登录边界：无写入；followed 类字段仅在详情接口只读出现，未执行关注。

### n5_enterprise_detail — 企业专区-详情 【success】

- 页面 URL：https://www.skillhub.cn/enterprise/org-2orcbd4z
- 公开入口证据：由 n4 列表公开卡片链接 /enterprise/org-2orcbd4z（智创未来）进入。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:23:33.000Z
- 采集耗时：6963 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n5_enterprise_detail.json
  - result：evidence/results/n5_enterprise_detail_result.json
  - stderr：evidence/results/n5_enterprise_detail_stderr.txt
  - screenshot：evidence/screenshots/n5_enterprise_detail.png
  - dom：evidence/network/dom/n5_enterprise_detail.html
  - bodies：6 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/v1/enterprises/org-2orcbd4z
  - GET 200 /api/v1/enterprises/org-2orcbd4z/publisher-profiles
  - GET 200 /api/v1/enterprises/org-2orcbd4z/skills?sort=downloads&page=1&pageSize=12（参数：sort, page, pageSize）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/enterprises/org-2orcbd4z → {"kind":"object","top_keys":["description","enterpriseFullName","enterpriseShortName","followed","followersCount","industryTags","isFeatured","logoUrl","name","orgId","publishedSkillCount","totalDownloads","totalStars"],"inner_keys":["description","enterpriseFullName","enterpriseShortName","followed
  - /api/v1/enterprises/org-2orcbd4z/skills?sort=downloads&page=1&pageSize=12 → {"kind":"object","top_keys":["items","page","pageSize","total"],"inner_keys":["items","page","pageSize","total","items[12]"],"total":843}
  - /api/v1/enterprises/org-2orcbd4z/publisher-profiles → {"kind":"object","top_keys":["items","total"],"inner_keys":["items","total","items[1]"],"total":1}
- 结论：企业详情公开可读：企业资料、发布者档案、成员技能三段；详情接口返回资料字段，成员技能 GET .../skills?sort=downloads&page=1&pageSize=12；页内有排序方式与业务大类控件。
- 异常：无。
- 限制：仅取一个企业样本；详情内排序/业务大类筛选未操作。
- 待确认：其他企业详情字段差异、成员技能翻页与筛选待确认。
- 登录边界：关注企业（followed 写操作）未执行；游客 auth/me 401。

### n6_skillpay — SkillPay 【success】

- 页面 URL：https://www.skillhub.cn/skillpay
- 公开入口证据：导航『SkillPay』/skillpay；sitemap 收录；首页 SkillPay 特性卡。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:23:49.000Z
- 采集耗时：10680 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n6_skillpay.json
  - result：evidence/results/n6_skillpay_result.json
  - stderr：evidence/results/n6_skillpay_stderr.txt
  - screenshot：evidence/screenshots/n6_skillpay.png
  - dom：evidence/network/dom/n6_skillpay.html
  - bodies：3 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：SkillPay 为公开招商/说明落地页：变现能力、双渠道接入、已入驻企业、接入步骤等说明；公开链接含 /tutorials#skillpay-overview、/skills?category=pay-skill&sortBy=score、外链合作方站、/dashboard/publish?from=skillpay_cta；页面未加载独立 SkillPay 业务列表接口。
- 异常：页面未见支付/商户态接口；pay-skill 分类来自全局 /api/v1/categories。
- 限制：未进入支付/商户入驻流程；合作方外链未访问。
- 待确认：Pay Skill 列表筛选、商户号绑定与成交链路属登录/业务写范围，本轮未验证。
- 登录边界：『上架 Pay Skill』指向 /dashboard/publish?from=skillpay_cta，发布提交受登录与发布权限拦截（旧 s5 已验证发布路由拦截）。

### n7_soul — SOUL 广场 【success】

- 页面 URL：https://www.skillhub.cn/soul
- 公开入口证据：『更多』下拉 /soul；sitemap 收录。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:24:24.000Z
- 采集耗时：9230 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n7_soul.json
  - result：evidence/results/n7_soul_result.json
  - stderr：evidence/results/n7_soul_stderr.txt
  - screenshot：evidence/screenshots/n7_soul.png
  - dom：evidence/network/dom/n7_soul.html
  - bodies：3 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：SOUL 广场公开展示人格卡片网格（YYDS 神人、HHHH 幽默者、MIAO 喵之人、OH-NO 哦不人、WHY 疑问者、GRASS 草人、MONK 僧侣、MUM 妈妈、SOLO 独行者、GOOD 好人、MALO 吗喽、FAKE 假面人等）；公开链接 /hermes/soul-test（测试我的 SOUL）、/hermes/soul（搭配专家包安装）；本页未加载独立 SOUL 列表接口。
- 异常：人格卡片为 button 形态，详情链接在卡片交互后才出现。
- 限制：未点开单张卡片人设解读；卡片数据来源（内联或技能接口）本轮未定位到独立 API。
- 待确认：单卡片详情、人设解读文案来源待确认。
- 登录边界：测试与搭配入口在子路由触发登录（见 n7b/n7c），本列表页本身公开。

### n7b_soul_test — SOUL 性格测试-登录边界 【login_blocked】

- 页面 URL：https://www.skillhub.cn/hermes/soul-test
- 公开入口证据：n7 页面公开按钮链接 /hermes/soul-test。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:18:22.000Z
- 采集耗时：23581 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n7b_soul_test.json
  - result：evidence/results/n7b_soul_test_result.json
  - stderr：evidence/results/n7b_soul_test_stderr.txt
  - dom：evidence/network/dom/n7b_soul_test.html
  - bodies：5 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 401 /api/v1/activity/20260415/combinations?page=1&pageSize=1（参数：page, pageSize）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
  - GET 200 /api/v1/auth/wechat/qrcode
  - GET 200 /connect/qrconnect?appid=wx15f09c62e99e2b64&scope=snsapi_login&redirect_uri=https%3A%2F%2Fapi.skillhub.cn%2Fapi%2Fv1%2Fauth%2Fwechat%2Flogin%2Fcallback&state=%3Credacted%3E&login_type=jssdk&self_redirect=false&styletype=&sizetype=&bgcolor=&rst=&ts=%3Credacted%3E&style=black&href=https%3A%2F%2Fcloudcache.tencentcs.com%2Fqcloud%2Ftea%2Fapp%2Fskillhub%2Fassets%2Fwechat-qrcode.jlriwuj6.css（参数：appid, scope, redirect_uri, state, login_type, self_redirect, styletype, sizetype, bgcolor, rst, ts, style, href）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236290}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/activity/20260415/combinations?page=1&pageSize=1 → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/auth/wechat/qrcode → {"kind":"object","top_keys":["authUrl","state"],"inner_keys":["authUrl","state"],"total":null}
- 结论：直开 /hermes/soul-test 渲染拦截文案『请先登录后再进行 Soul 性格测试』；触发 GET /api/v1/auth/wechat/qrcode 并内嵌微信扫码 iframe（个人登录/团队登录）；/api/v1/activity/20260415/combinations 返回 401；全程无测试提交写请求。
- 异常：无。
- 限制：未扫码、未完成测试；二维码 state 等一次性参数不记录。
- 待确认：用户手动登录并确认后拟验证：性格测试答题提交、SOUL 匹配结果、盲盒抽取次数（0/3）与结果回写。
- 登录边界：入口 URL https://www.skillhub.cn/hermes/soul-test；被拦截功能：Soul 性格测试、盲盒抽取、匹配结果；拟验证范围见 pending。

### n7c_soul_install — AI 搭子搭配-登录边界 【login_blocked】

- 页面 URL：https://www.skillhub.cn/hermes/soul
- 公开入口证据：n7 页面公开按钮链接 /hermes/soul。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:18:56.000Z
- 采集耗时：6816 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n7c_soul_install.json
  - result：evidence/results/n7c_soul_install_result.json
  - stderr：evidence/results/n7c_soul_install_stderr.txt
  - dom：evidence/network/dom/n7c_soul_install.html
  - bodies：4 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 401 /api/v1/activity/20260415/combinations?page=1&pageSize=1（参数：page, pageSize）
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
- 响应字段摘要：
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236290}
  - /api/v1/activity/20260415/combinations?page=1&pageSize=1 → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：直开 /hermes/soul 停留『组装你的』搭子装配页；/api/v1/activity/20260415/combinations?page=1&pageSize=1 返回 401 {error:unauthorized}；未出现扫码弹窗；搭配/安装动作未执行。
- 异常：无。
- 限制：未登录，组合推荐与专家包搭配不可见。
- 待确认：登录后拟验证：可选 Soul、可选技能包列表、组合推荐结果、安装到 Agent 的链路。
- 登录边界：入口 URL https://www.skillhub.cn/hermes/soul；被拦截功能：技能包组合推荐与搭配安装；拟验证范围见 pending。

### n8_contest — 大赛-落地页 【success】

- 页面 URL：https://www.skillhub.cn/contest
- 公开入口证据：『更多』下拉 /contest；sitemap 收录。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:24:43.000Z
- 采集耗时：7121 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n8_contest.json
  - result：evidence/results/n8_contest_result.json
  - stderr：evidence/results/n8_contest_stderr.txt
  - screenshot：evidence/screenshots/n8_contest.png
  - dom：evidence/network/dom/n8_contest.html
  - bodies：6 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/v1/contest/info
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
  - GET 200 /api/v1/contest/school/heat?limit=1（参数：limit）
  - GET 200 /api/v1/contest/skills?sort=trasce&page=1&pageSize=9（参数：sort, page, pageSize）
- 响应字段摘要：
  - /api/v1/contest/info → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["awards","contestId","endDate","name","nextSeasonStart","resultDate","seasonNumber","sponsors","startDate","stats","status","submissionEndDate"],"total":null}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/skills?page=1&pageSize=24 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["skills","total","skills[24]"],"total":236303}
  - /api/v1/contest/school/heat?limit=1 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["items","total","items[1]"],"total":495}
  - /api/v1/contest/skills?sort=trasce&page=1&pageSize=9 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["items","page","pageSize","total","items[9]"],"total":1432}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：大赛落地页公开：赛程/奖项/赞助/统计、参赛技能榜、校园热度；GET /api/v1/contest/info、/contest/school/heat?limit=1、/contest/skills?sort=trasce&page=1&pageSize=9；info 返回赛季 2026-s3『母校宝藏skill大赛』，status=result，stats entryCount=1432 totalAuthors=1052，sponsors 与 awards top10/top30。
- 异常：排序参数字面量为 sort=trasce（前端拼写，疑似 trace 笔误），接口仍 200。
- 限制：未点击『发布参赛 Skill』『登录后查看我的参赛作品』；FAQ 折叠区未展开。
- 待确认：参赛报名/提交、我的参赛作品、投票与点赞属登录/写范围，待确认。
- 登录边界：『登录后查看我的参赛作品』对应 /api/v1/contest/my-entries（bundle 路径），游客未访问；『发布参赛 Skill』跳发布流程，未执行。

### n9_contest_skills — 大赛-参赛作品 【success】

- 页面 URL：https://www.skillhub.cn/contest/skills
- 公开入口证据：n8『查看全部参赛作品』与 sitemap /contest/skills。
- 工具版本：rea-agents@6.10.1；运行方式：capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials
- 开始时间（ISO，UTC；本地 UTC+8）：2026-11-23T08:08:29.000Z
- 采集耗时：6887 ms；浏览器：146.0.7680.31
- 输入动作：
  - waitApp：wait_for；locator=css:#app
  - settle：wait_for_timeout；duration_ms=3000
- 证据路径：
  - scenario_input：evidence/scenarios/n9_contest_skills.json
  - result：evidence/results/n9_contest_skills_result.json
  - stderr：evidence/results/n9_contest_skills_stderr.txt
  - dom：evidence/network/dom/n9_contest_skills.html
  - bodies：4 份（evidence/network/bodies/）
- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：
  - GET 200 /api/v1/contest/info
  - GET 401 /api/v1/auth/me
  - GET 200 /api/v1/categories
  - GET 200 /api/skills?page=1&pageSize=24（参数：page, pageSize）
  - GET 200 /api/v1/contest/skills?sort=trasce&page=1&pageSize=5（参数：sort, page, pageSize）
- 响应字段摘要：
  - /api/v1/contest/info → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["awards","contestId","endDate","name","nextSeasonStart","resultDate","seasonNumber","sponsors","startDate","stats","status","submissionEndDate"],"total":null}
  - /api/v1/categories → {"kind":"object","top_keys":["count","items"],"inner_keys":["count","items","items[13]"],"total":null}
  - /api/v1/contest/skills?sort=trasce&page=1&pageSize=5 → {"kind":"object","top_keys":["code","data","message"],"inner_keys":["items","page","pageSize","total","items[5]"],"total":1432}
  - /api/v1/auth/me → {"kind":"object","top_keys":["error"],"inner_keys":["error"],"total":null}
- 结论：参赛作品列表公开：GET /api/v1/contest/skills?sort=trasce&page=1&pageSize=5，data.items/page/pageSize/total=1432；条目含 category、downloads、iconUrl、joinedAt、name、namespace{canonicalName,displayName,handle,publicSlug}。
- 异常：无。
- 限制：未翻页、未切换排序；作品点击跳转普通技能详情（保留模块）。
- 待确认：参赛作品翻页与排序枚举、票数/状态字段待确认。
- 登录边界：无只读边界；投票/提交未触发。

## 4. 可复用的旧 REA 基线（旧证据，不计入本轮新增成功数）

既有 21 场景，原始证据解包于 `reference-old/old-zip/rea/`，旧报告 `reference-old/old-rea-report.md`；飞书原件见任务说明。

| 旧场景 | 模块 | 证据标记 |
|---|---|---|
| s0_smoke | 首页基线 | 旧证据 |
| s1_home_cta | 首页 CTA / 导航最小记录 | 旧证据 |
| s2_skills_sort_tabs | 全部技能-排序 Tab | 旧证据 |
| s2b_skills_search | 全部技能-搜索 | 旧证据 |
| s2c_trending_isolated | 全部技能-近期飙升（孤立） | 旧证据 |
| s2d_trending_from_stars | 全部技能-飙升自收藏页 | 旧证据 |
| s3_detail_tabs | 技能详情五 Tab | 旧证据 |
| s3b_detail_filetree | 详情-文件树 | 旧证据 |
| s4_guest_star | 游客收藏拦截 | 旧证据 |
| s5_publish_guard | 发布路由游客拦截 | 旧证据 |
| s6_plugins | DSH 插件列表 | 旧证据 |
| s6_mcp | MCP 插件列表 | 旧证据 |
| s6_skillspackage | 专家包列表 | 旧证据 |
| s6_tutorials | 使用指南 | 旧证据 |
| s7_login | 登录弹窗 / 401 | 旧证据 |
| s8_responsive375 | 375 响应式导航 | 旧证据 |
| s9_comments_latest | 评论-最新排序 | 旧证据 |
| s9b_versions_click | 版本历史点选（步骤失败，未验证） | 旧证据 |
| s10_mcp_detail | MCP 详情 | 旧证据 |
| s11_plugin_detail | DSH 插件详情 | 旧证据 |
| s12_skillspackage_detail | 专家包详情 + batch | 旧证据 |

## 5. 登录边界登记表（游客态已停止，未点击登录后业务）

| 入口 URL | 被拦截功能 | 观察到的边界信号 | 手动登录后拟验证范围 |
|---|---|---|---|
| https://www.skillhub.cn/hermes | AI 搭子（/hermes） | 入口 URL https://www.skillhub.cn/hermes；被拦截功能：combinations 组合推荐；401 {error:unauthorized}。 | 登录后验证组合推荐、盲盒抽取、技能包搭配；活动路径有效期待观察。 |
| https://www.skillhub.cn/skillpay | SkillPay | 『上架 Pay Skill』指向 /dashboard/publish?from=skillpay_cta，发布提交受登录与发布权限拦截（旧 s5 已验证发布路由拦截）。 | Pay Skill 列表筛选、商户号绑定与成交链路属登录/业务写范围，本轮未验证。 |
| https://www.skillhub.cn/hermes/soul-test | SOUL 性格测试-登录边界 | 入口 URL https://www.skillhub.cn/hermes/soul-test；被拦截功能：Soul 性格测试、盲盒抽取、匹配结果；拟验证范围见 pending。 | 用户手动登录并确认后拟验证：性格测试答题提交、SOUL 匹配结果、盲盒抽取次数（0/3）与结果回写。 |
| https://www.skillhub.cn/hermes/soul | AI 搭子搭配-登录边界 | 入口 URL https://www.skillhub.cn/hermes/soul；被拦截功能：技能包组合推荐与搭配安装；拟验证范围见 pending。 | 登录后拟验证：可选 Soul、可选技能包列表、组合推荐结果、安装到 Agent 的链路。 |
| https://www.skillhub.cn/contest | 大赛-落地页 | 『登录后查看我的参赛作品』对应 /api/v1/contest/my-entries（bundle 路径），游客未访问；『发布参赛 Skill』跳发布流程，未执行。 | 参赛报名/提交、我的参赛作品、投票与点赞属登录/写范围，待确认。 |

- 通用未登录信号：游客 `GET /api/v1/auth/me` 返回 401 `{"error":"unauthorized"}`；本轮未触发任何写请求（无投票/收藏/评论/提交/发布/支付）。
- 发布路由 `/dashboard/publish?from=skillpay_cta` 的游客拦截沿用旧证据 s5_publish_guard；本轮未重复进入发布提交流程。

## 6. 失败与存档尝试（保留，不计入成功）

| 存档 ID | 性质 | 步骤/错误 | 证据 |
|---|---|---|---|
| n0_smoke_attempt1_strictmode | 运行失败存档 | waitApp:failed locator.waitFor: Error: strict mode violation: locator('#app main, #app [class*=hero], #app a') resolved to 48 elements:     1) <a href="/" aria-label="SkillHub 首页" class="group flex items-center gap-2">…< | evidence/results/failures/n0_smoke_attempt1_strictmode.json |
| n12b_skills_category_click_timeout | 运行失败存档 | open_category:failed locator.click: Timeout 10000ms exceeded. Call log:   - waiting for locator('[aria-label=\'场景分类\']')     - locator resolved to <button dir="ltr" data-size="" type="button" role="combobox" aria-label=" | evidence/results/failures/n12b_skills_category_click_timeout.json |
| n14_static_pages_attempt1_invalid_goto | 入参/执行错误 |  | evidence/results/failures/n14_static_pages_attempt1_invalid_goto.json |
| n14_static_pages_attempt2_dupe_stepid | 入参/执行错误 |  | evidence/results/failures/n14_static_pages_attempt2_dupe_stepid.json |
| n7_soul_attempt1_strictmode | 运行失败存档 | waitApp:failed locator.waitFor: Error: strict mode violation: locator('#app main') resolved to 2 elements:     1) <main class="flex-1 flex flex-col">…</main> aka getByRole('main').filter({ hasText: 'SOUL广场给你的 Agent' })   | evidence/results/failures/n7_soul_attempt1_strictmode.json |
| n8_contest_attempt1_strictmode | 运行失败存档 | waitApp:failed locator.waitFor: Error: strict mode violation: locator('#app main') resolved to 2 elements:     1) <main class="flex-1 flex flex-col">…</main> aka getByRole('main').first()     2) <main aria-busy="true" ar | evidence/results/failures/n8_contest_attempt1_strictmode.json |

存档陷阱备忘（复跑时规避）：
- CSS 逗号多选在 Playwright strict mode 命中多元素报错；统一改用单节点选择器 `#app`。
- `goto` 动作必须带 `wait_until`（commit/domcontentloaded/load）；同一场景内 `step_id` 必须唯一。
- n12b：分类筛选控件 `aria-label='场景分类'` 点击 10000ms 超时，属定位/可操作性问题，不作为该分类功能不存在的证据。

## 7. 未确认 / 待确认登记（不猜 URL）

- **LoopForge 站内路由**：公开导航「开源」下拉仅出现两个外链 `https://github.com/Tencent/LoopForge` 与 `https://loopforge.cn/`；站内 sitemap/导航/首页 DOM 均无 LoopForge 内部路由，内部页面入口未确认。`/hermes` 页面自报标题「AI 搭子 - SkillHub」，不是 LoopForge。
- **活动专区**：`/areas/618`、`/areas/gaokao`、`/areas/miniprogram` 仅取得 CSR 壳（shell 扫描 200），未在浏览器渲染验证；内容与数据来源待确认。`/areas/featured` 已浏览器渲染（n15）。
- **占位路由**：`/about`、`/updates` 有 SEO title 但正文渲染站内 page-not-found 占位，无业务接口。
- 其余逐场景待确认项见第 3 节 `pending` 字段。

## 8. 计数口径

- 成功数由 `scenario-index.json` 实际状态汇总计算；失败/拦截/未找到全部保留，未冒充成功。
- 本轮新证据仅限公开可观察的前端行为与公开接口；不据此推断后端内部实现。
