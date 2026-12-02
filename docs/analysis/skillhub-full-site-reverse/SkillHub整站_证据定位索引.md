# 证据定位索引（report-evidence-index）

> 配套报告：`skillhub-full-site-reverse-analysis.md`；机器可读矩阵：`cross-tool-matrix.json`。
> 所有路径均为绝对路径下的相对定位；敏感头/Cookie/Token/验证码/一次性 state/ts 已脱敏或不落盘。

## 1. 证据包总览

| 证据包 | 位置 | 内容 | 计数 |
|---|---|---|---|
| REA 本轮证据根 | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/` | 场景输入/结果/截图/DOM/响应正文/壳扫描/原始探针/索引/汇总 | 场景 20；正文 130；DOM 20；截图 13；存档失败 6 |
| REA 证据 zip | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/rea-evidence-6.10.1.zip` | 285 条目 | 清单 `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/MANIFEST.md` |
| craft 本轮证据根 | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/` | walkthrough 结果/轮廓/DOM/截图/MCP 会话/sitemap/脚本 | canonical 32；运行文件 43；manifest 登记 417 |
| craft 证据 zip | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/craft-site-expansion-evidence.zip` | 418 条目（含 manifest） | 校验 `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/evidence-manifest.json`（sha256） |
| 旧证据映射 | `/home/user/.doubao/agent_mode/workspace/.sessions/38455844138396418/agents/s_000VwZHm36s/artifacts/legacy-evidence-map.md` / `.json` | 旧 REA 21、旧 craft 18/18 + 首页 MCP 结构化映射 | 模块 19 |

## 2. 本轮 REA 场景定位

| 场景 ID | 模块 | 状态 | 页面 URL | 截图 | DOM | 正文件数 | 结果/输入 |
|---|---|---|---|---|---|---|---|
| n0_smoke | 首页基线 | success | https://www.skillhub.cn/ | n0_smoke.png | n0_smoke.html | 14 | n0_smoke_result.json |
| n10_contest_winners | 大赛-获奖榜 | success | https://www.skillhub.cn/contest/winners | n10_contest_winners.png | n10_contest_winners.html | 7 | n10_contest_winners_result.json |
| n11_hermes | AI 搭子（/hermes） | success | https://www.skillhub.cn/hermes | n11_hermes.png | n11_hermes.html | 4 | n11_hermes_result.json |
| n12_skills_list | 全部技能（保留模块缺口） | success | https://www.skillhub.cn/skills | n12_skills_list.png | n12_skills_list.html | 4 | n12_skills_list_result.json |
| n12b_skills_category | 全部技能-分类筛选交互（失败保留） | failed | https://www.skillhub.cn/skills | — | n12b_skills_category_click_timeout.html | 4 | n12b_skills_category_click_timeout.json |
| n13_detail_segments | 技能详情公开段（保留模块缺口） | success | https://www.skillhub.cn/skills/zcwl/multi-search-engine | n13_detail_segments.png | n13_detail_segments.html | 10 | n13_detail_segments_result.json |
| n14a_about | 关于（占位路由） | not_found | https://www.skillhub.cn/about | — | n14a_about.html | 3 | n14a_about_result.json |
| n14b_updates | 更新动态（占位路由） | not_found | https://www.skillhub.cn/updates | — | n14b_updates.html | 3 | n14b_updates_result.json |
| n14c_docs_signature | 验签文档 | success | https://www.skillhub.cn/docs/verify-signature | — | n14c_docs_signature.html | 3 | n14c_docs_signature_result.json |
| n15_area_featured | 精选榜单专区 | success | https://www.skillhub.cn/areas/featured | n15_area_featured.png | n15_area_featured.html | 4 | n15_area_featured_result.json |
| n1_nav_desktop_menus | 整站导航-桌面端 | success | https://www.skillhub.cn/ | n1_nav_desktop_menus.png | n1_nav_desktop_menus.html | 14 | n1_nav_desktop_menus_result.json |
| n2_nav_mobile_menu | 整站导航-移动端 | success | https://www.skillhub.cn/ | n2_nav_mobile_menu.png | n2_nav_mobile_menu.html | 14 | n2_nav_mobile_menu_result.json |
| n4_enterprise_zone | 企业专区-列表 | success | https://www.skillhub.cn/enterprise-zone | n4_enterprise_zone.png | n4_enterprise_zone.html | 7 | n4_enterprise_zone_result.json |
| n5_enterprise_detail | 企业专区-详情 | success | https://www.skillhub.cn/enterprise/org-2orcbd4z | n5_enterprise_detail.png | n5_enterprise_detail.html | 6 | n5_enterprise_detail_result.json |
| n6_skillpay | SkillPay | success | https://www.skillhub.cn/skillpay | n6_skillpay.png | n6_skillpay.html | 3 | n6_skillpay_result.json |
| n7_soul | SOUL 广场 | success | https://www.skillhub.cn/soul | n7_soul.png | n7_soul.html | 3 | n7_soul_result.json |
| n7b_soul_test | SOUL 性格测试-登录边界 | login_blocked | https://www.skillhub.cn/hermes/soul-test | — | n7b_soul_test.html | 5 | n7b_soul_test_result.json |
| n7c_soul_install | AI 搭子搭配-登录边界 | login_blocked | https://www.skillhub.cn/hermes/soul | — | n7c_soul_install.html | 4 | n7c_soul_install_result.json |
| n8_contest | 大赛-落地页 | success | https://www.skillhub.cn/contest | n8_contest.png | n8_contest.html | 6 | n8_contest_result.json |
| n9_contest_skills | 大赛-参赛作品 | success | https://www.skillhub.cn/contest/skills | — | n9_contest_skills.html | 4 | n9_contest_skills_result.json |

> 计数口径：130 为留存唯一正文文件数；分项按请求条目计数，共用文件会重复列示；存档失败尝试正文单独归档，不与成功场景分项混加。

### 2.1 REA 存档失败尝试（不计入成功）

| 存档 ID | 原因/归类 | 存档结果 |
|---|---|---|
| n0_smoke_attempt1_strictmode | 步骤失败/入参问题 | evidence/results/failures/n0_smoke_attempt1_strictmode.json |
| n12b_skills_category_click_timeout | 步骤失败/入参问题 | evidence/results/failures/n12b_skills_category_click_timeout.json |
| n14_static_pages_attempt1_invalid_goto | 步骤失败/入参问题 | evidence/results/failures/n14_static_pages_attempt1_invalid_goto.json |
| n14_static_pages_attempt2_dupe_stepid | 步骤失败/入参问题 | evidence/results/failures/n14_static_pages_attempt2_dupe_stepid.json |
| n7_soul_attempt1_strictmode | 步骤失败/入参问题 | evidence/results/failures/n7_soul_attempt1_strictmode.json |
| n8_contest_attempt1_strictmode | 步骤失败/入参问题 | evidence/results/failures/n8_contest_attempt1_strictmode.json |

## 3. 本轮 craft 场景定位

| 场景 ID | 模块 | 状态 | 页面 URL | 运行证据目录 |
|---|---|---|---|---|
| home-nav-footer-1440 | nav-routing | success | https://www.skillhub.cn/ | home-nav-footer-1440<br>home-nav-footer-1440.503-attempt1 |
| home-nav-mobile-390 | nav-routing | success | https://www.skillhub.cn/ | home-nav-mobile-390 |
| home-more-dropdown | nav-routing | success | https://www.skillhub.cn/ | home-more-dropdown |
| sitemap-public-routes | nav-routing | success | https://skillhub.cn/sitemap.xml | sitemap-public-routes |
| enterprise-zone-list | enterprise-zone | success | https://www.skillhub.cn/enterprise-zone | enterprise-zone-list |
| enterprise-detail | enterprise-zone | success | https://www.skillhub.cn/enterprise/org-rwhv0nty | enterprise-detail-bv6b8qcb<br>enterprise-detail-rwhv0nty |
| skillpay-landing | skillpay | success | https://www.skillhub.cn/skillpay | skillpay-landing |
| skillpay-pay-skill-list | skillpay | success | https://www.skillhub.cn/skills?category=pay-skill&sortBy=score | skillpay-pay-skill-list |
| soul-square | soul-square | success | https://www.skillhub.cn/soul | soul-square |
| soul-persona-detail | soul-square | success | https://www.skillhub.cn/soul/YYDS | soul-persona-detail<br>soul-persona-detail-re1 |
| contest-home | contest | success | https://www.skillhub.cn/contest | contest-home<br>contest-home-retry<br>contest-home-re2 |
| contest-skills | contest | success | https://www.skillhub.cn/contest/skills | contest-skills<br>contest-skills-retry |
| contest-winners | contest | success | https://www.skillhub.cn/contest/winners | contest-winners |
| areas-featured | campaign-areas | success | https://www.skillhub.cn/areas/featured | areas-featured<br>areas-featured-retry |
| areas-618 | campaign-areas | success | https://www.skillhub.cn/areas/618 | areas-618 |
| areas-gaokao | campaign-areas | success | https://www.skillhub.cn/areas/gaokao | areas-gaokao<br>areas-gaokao-re1 |
| areas-miniprogram | campaign-areas | success | https://www.skillhub.cn/areas/miniprogram | areas-miniprogram |
| hermes-page | hermes | success | https://www.skillhub.cn/hermes | hermes-page |
| about-page | static-docs | not_found | https://www.skillhub.cn/about | about-page |
| updates-page | static-docs | not_found | https://www.skillhub.cn/updates | updates-page |
| docs-verify-signature | static-docs | success | https://www.skillhub.cn/docs/verify-signature | docs-verify-signature |
| static-pages-combined | static-docs | success | https://www.skillhub.cn/about | static-pages-about-updates-docs |
| team-skills-gate | nav-routing | login_blocked | https://www.skillhub.cn/team-skills | team-skills-gate |
| skills-list-default | skills-list | success | https://www.skillhub.cn/skills | skills-list-default |
| skills-filter-category | skills-list | success | https://www.skillhub.cn/skills | skills-filter-category |
| skills-sort-newest | skills-list | success | https://www.skillhub.cn/skills | skills-sort-newest<br>skills-sort-newest-re1 |
| detail-overview-segments | skill-detail | success | https://www.skillhub.cn/skills/zcwl/multi-search-engine | detail-overview-segments |
| detail-comments-newest | skill-detail-comments | success | https://www.skillhub.cn/skills/zcwl/multi-search-engine | detail-comments-newest |
| detail-recommendations-refresh | skill-detail | success | https://www.skillhub.cn/skills/zcwl/multi-search-engine | detail-recommendations-refresh<br>detail-recommendations-refresh-re1 |
| plugins-mobile-390 | plugins | success | https://www.skillhub.cn/plugins | plugins-mobile-390<br>plugins-mobile-390-re1 |
| mcp-mobile-390 | mcp | success | https://www.skillhub.cn/mcp | mcp-mobile-390<br>mcp-mobile-390-re1 |
| loopforge-discovery | loopforge | not_found | —（无页面） | sitemap.xml<br>capture.json<br>home-nav-footer-1440.result.json<br>home-more-dropdown.result.json |

### 3.1 craft MCP 首页会话（同一会话 open→capture→states→close）

- 初始化：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/session-init.json`
- 日志：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/session.stderr.log`
- capture：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/home-site-capture`（2 截图、244 outline items、15 标题、50 图、47 链接、0 表单）
- states：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/home-page-states`
- 工具 `open`：Opened https://www.skillhub.cn/: "SkillHub - 专为中国用户优化的 AI Skills 社区". While loading: 0 error(s), 1 failed request(s).
- 工具 `capture`：Captured https://www.skillhub.cn/: 2 screenshot(s), 244 outline items, 15 headings, 50 images, 47 links, 0 forms → /home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/home-site-capture.
- 工具 `states`：Opened 3 of 3 control(s) on https://www.skillhub.cn/; 3 pictured in /home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/home-page-states.
- 工具 `close`：None

## 4. 旧证据映射（不计入本轮成功数）

### 4.1 旧 REA 21 场景

| 场景 ID | 终态 URL | 完整性 | 结果文件 |
|---|---|---|---|
| s0_smoke | https://www.skillhub.cn/ | complete | evidence/rea/s0_smoke_result.json |
| s10_mcp_detail | https://www.skillhub.cn/mcp/cos-mcp | complete | evidence/rea/s10_mcp_detail_result.json |
| s11_plugin_detail | https://www.skillhub.cn/plugins/Ebony-Vinyl/dsh-our-free-model | incomplete | evidence/rea/s11_plugin_detail_result.json |
| s12_skillspackage_detail | https://www.skillhub.cn/skillspackage/tech-test-automation | complete | evidence/rea/s12_skillspackage_detail_result.json |
| s1_home_cta | https://www.skillhub.cn/ | complete | evidence/rea/s1_home_cta_result.json |
| s2_skills_sort_tabs | https://www.skillhub.cn/skills?sortBy=updated_at | complete | evidence/rea/s2_skills_sort_tabs_result.json |
| s2b_skills_search | https://www.skillhub.cn/skills?keyword=Excel&sortBy=score | complete | evidence/rea/s2b_skills_search_result.json |
| s2c_trending_isolated | https://www.skillhub.cn/skills?sortBy=trending | complete | evidence/rea/s2c_trending_isolated_result.json |
| s2d_trending_from_stars | https://www.skillhub.cn/skills?sortBy=trending | complete | evidence/rea/s2d_trending_from_stars_result.json |
| s3_detail_tabs | https://www.skillhub.cn/skills/zcwl/multi-search-engine | complete | evidence/rea/s3_detail_tabs_result.json |
| s3b_detail_filetree | https://www.skillhub.cn/skills/zcwl/multi-search-engine | complete | evidence/rea/s3b_detail_filetree_result.json |
| s4_guest_star | https://www.skillhub.cn/skills/zcwl/multi-search-engine | incomplete | evidence/rea/s4_guest_star_result.json |
| s5_publish_guard | https://www.skillhub.cn/dashboard/publish | complete | evidence/rea/s5_publish_guard_result.json |
| s6_mcp | https://www.skillhub.cn/mcp | complete | evidence/rea/s6_mcp_result.json |
| s6_plugins | https://www.skillhub.cn/plugins | complete | evidence/rea/s6_plugins_result.json |
| s6_skillspackage | https://www.skillhub.cn/skillspackage | complete | evidence/rea/s6_skillspackage_result.json |
| s6_tutorials | https://www.skillhub.cn/tutorials | incomplete | evidence/rea/s6_tutorials_result.json |
| s7_login | https://www.skillhub.cn/login | complete | evidence/rea/s7_login_result.json |
| s8_responsive375 | https://www.skillhub.cn/skills?sortBy=score | complete | evidence/rea/s8_responsive375_result.json |
| s9_comments_latest | https://www.skillhub.cn/skills/zcwl/multi-search-engine | incomplete | evidence/rea/s9_comments_latest_result.json |
| s9b_versions_click | None | incomplete | evidence/rea/s9b_versions_click_result.json |

### 4.2 旧 craft 18/18 walkthrough

| 场景 | 操作 | 步骤数 | 请求数 | 结果文件 |
|---|---|---|---|---|
| home | web_walkthrough_record | 1 | 75 | scenarios/home.result.json |
| skills-trending | web_walkthrough_record | 3 | 63 | scenarios/skills-trending.result.json |
| detail-files | web_walkthrough_record | 3 | 65 | scenarios/detail-files.result.json |
| detail-file-preview | web_walkthrough_record | 7 | 70 | scenarios/detail-file-preview.result.json |
| detail-comments | web_walkthrough_record | 3 | 66 | scenarios/detail-comments.result.json |
| guest-comment-login | web_walkthrough_record | 4 | 69 | scenarios/guest-comment-login.result.json |
| detail-versions | web_walkthrough_record | 3 | 65 | scenarios/detail-versions.result.json |
| detail-evaluation | web_walkthrough_record | 3 | 64 | scenarios/detail-evaluation.result.json |
| guest-favorite-login | web_walkthrough_record | 3 | 67 | scenarios/guest-favorite-login.result.json |
| guest-publish-gate | web_walkthrough_record | 1 | 34 | scenarios/guest-publish-gate.result.json |
| plugins-list | web_walkthrough_record | 1 | 51 | scenarios/plugins-list.result.json |
| plugin-detail | web_walkthrough_record | 1 | 53 | scenarios/plugin-detail.result.json |
| mcp-list | web_walkthrough_record | 1 | 53 | scenarios/mcp-list.result.json |
| mcp-detail | web_walkthrough_record | 1 | 36 | scenarios/mcp-detail.result.json |
| tutorials | web_walkthrough_record | 1 | 31 | scenarios/tutorials.result.json |
| expert-packages | web_walkthrough_record | 1 | 88 | scenarios/expert-packages.result.json |
| expert-package-detail | web_walkthrough_record | 1 | 51 | scenarios/expert-package-detail.result.json |
| expert-package-skills | web_walkthrough_record | 3 | 53 | scenarios/expert-package-skills.result.json |

### 4.3 旧证据来源登记

- **rea_report**：skillhub-顺序实证校验报告.md；https://ucn8uzyc4neg.feishu.cn/file/APMHbBaamoyb1yxktq3caZYSn1d；rea-agents@6.10.1（npm 正式产物；独立 Node v22.23.4；Chromium 141.0.7390.70）
- **rea_evidence_zip**：skillhub-evidence.zip（REA 原始证据包）；https://ucn8uzyc4neg.feishu.cn/file/YPicb4NgMot1MDxlAawcPjjjnob；rea/ 场景输入/结果 JSON、p0 壳 HTML、p1 API 响应、p1_rerun curl 重跑、p3 Agent 消费文档、bundle_*.txt；craft/ 旧阶段失败日志；raw/ 环境探测
- **craft_evidence_zip**：craft-anything-skillhub-evidence.zip（craft 证据包）；https://ucn8uzyc4neg.feishu.cn/file/B8ImbS3wxodO2hx2r0McxN8Gnrg；craft-anything-cli 0.6.1（官方 Linux 预编译包；Chrome/146.0.7680.31）
- **craft_index_local**：/home/user/Doubao/chats/38455844138396418/craft-verification/craft-verification-summary.json
- **craft_readme_local**：/home/user/Doubao/chats/38455844138396418/craft-verification/README.md
- **research**：skillhub.cn调研报告.md（原始调研）；https://ucn8uzyc4neg.feishu.cn/file/Ax8ZbhdKgo3DxBx38XzcgYLCnFe；

## 5. 关键响应正文定位（字段级结论仅 REA 可复核）

| 模块/接口 | 正文文件（相对 REA 根） | 关键字段 |
|---|---|---|
| 首页-技能榜 | `evidence/network/bodies/n0_smoke__api_skills_page_pageSize_sortBy_order.json` | code/data/skills/total=236301 |
| 首页-社区源 | `evidence/network/bodies/n0_smoke__api_skills_page_pageSize_source.json` | enterprise total=90122 有正文；community total=172927 仅取自场景索引抽取摘要，共用文件被 enterprise 响应覆盖，community 正文未独立留存 |
| 首页-插件 | `evidence/network/bodies/n0_smoke__api_v1_plugins_page_page_size_sort_scope.json` | items/page/pageSize/total |
| 列表-默认评分 | `evidence/network/bodies/n12_skills_list__api_skills_page_pageSize_sortBy_order.json` | skills[24], total=236303 |
| 企业-精选 | `evidence/network/bodies/n4_enterprise_zone__api_v1_enterprises_featured_pageSize.json` | items[5], total=7 |
| 企业-热门技能 | `evidence/network/bodies/n4_enterprise_zone__api_v1_enterprises_hot_skills_pageSize.json` | items, total=89002 |
| 企业-行业标签 | `evidence/network/bodies/n4_enterprise_zone__api_v1_enterprises_industry_tags.json` | items[12] tagKey/displayNameZh/displayNameEn/sortOrder |
| 企业-列表 | `evidence/network/bodies/n4_enterprise_zone__api_v1_enterprises_sort_page_pageSize.json` | items[18], total=2205 |
| 企业-详情 | `evidence/network/bodies/n5_enterprise_detail__api_v1_enterprises_org_2orcbd4z.json` | 13 个企业资料字段（含 followed/followersCount） |
| 企业-发布者档案 | `evidence/network/bodies/n5_enterprise_detail__api_v1_enterprises_org_2orcbd4z_publisher_profiles.json` | items[1], total=1 |
| 大赛-info | `evidence/network/bodies/n8_contest__api_v1_contest_info.json` | name/status/seasonNumber/stats{entryCount=1432,totalAuthors=1052}/awards/sponsors |
| 大赛-校园热度 | `evidence/network/bodies/n8_contest__api_v1_contest_school_heat_limit.json` | items[1], total=495 |
| 大赛-作品(落地页) | `evidence/network/bodies/n8_contest__api_v1_contest_skills_sort_page_pageSize.json` | items[9], total=1432 |
| 大赛-作品(列表页) | `evidence/network/bodies/n9_contest_skills__api_v1_contest_skills_sort_page_pageSize.json` | items[5], total=1432；trasceScore 等 |
| 大赛-赛季 | `evidence/network/bodies/n10_contest_winners__api_v1_contest_seasons.json` | items[3] s1/s2/s3 均 result |
| 大赛-获奖 | `evidence/network/bodies/n10_contest_winners__api_v1_contest_2026_s3_final_awards_season.json` | awardCounts{gold5,silver5,bronze5,sparkle0}, awards[15] |
| 详情-评测 | `evidence/network/bodies/n13_detail_segments__api_v1_skills_multi_search_engine_evaluation_namespace.json` | dimensions/summary/userSummary/skillId/versionId |
| 详情-签名 | `evidence/network/bodies/n13_detail_segments__api_v1_open_skills_multi_search_engine_versions_3_0_4_signat_namespace.json` | content_hash/hash_version/key_id/payload/signature/signed/signed_at |
| 详情-文件树 | `evidence/network/bodies/n13_detail_segments__api_v1_skills_multi_search_engine_files_version_namespace.json` | count=4, files[]{path,sha256,size} |
| 详情-用量预估 | `evidence/network/bodies/n13_detail_segments__api_v1_skills_multi_search_engine_token_usage_namespace.json` | available/found/estimated/model/requestId/queryType/usage/referenceNote |
| 详情-推荐 | `evidence/network/bodies/n13_detail_segments__api_v1_skills_multi_search_engine_recommendations_pageSize_namespace.json` | hasMore/items/nextCursor/slug/traceId |
| 详情-参赛状态 | `evidence/network/bodies/n13_detail_segments__api_v1_contest_skills_multi_search_engine_joined.json` | joined=false, slug |
| 活动精选-batch | `evidence/network/bodies/n15_area_featured__api_v1_skills_batch.json` | count=10, items[10]{latestVersion,owner,securityReports,skill}, missing=[] |
| Hermes-组合推荐(401) | `evidence/network/bodies/n11_hermes__api_v1_activity_20260415_combinations_page_pageSize.json` | error:unauthorized |
| Soul 测试-二维码 | `evidence/network/bodies/n7b_soul_test__api_v1_auth_wechat_qrcode.json` | authUrl/state（state 已脱敏） |
| 验签文档-示例签名 | `evidence/network/bodies/n14c_docs_signature__api_v1_open_skills_getnote_versions_1_5_7_signature.json` | 签名七字段 |
| 游客态 | `evidence/network/bodies/n0_smoke__api_v1_auth_me.json` | error:unauthorized |

> 旧正文定位（p1/、p1_rerun/）详见 `legacy-evidence-map.md` 各模块 `rea_response_field_locations`；旧包本地副本 `rea/reference-old/old-zip/`。

## 6. 路由与壳扫描定位

- 本轮 sitemap：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/evidence/network/sitemap.xml`；robots：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/evidence/network/robots.txt`；craft 副本 `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/evidence/sitemap/`。
- shell 扫描：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/evidence/network/p0_shells/sweep_index.tsv`（19 路由 HTTP 状态/壳字节数/标题）。

## 7. 证据卫生与不可定位项

- 未记录 Cookie、Token、认证头取值、验证码、设备标识；登录一次性 state/ts 已置 `<redacted>`。
- craft 证据无请求/响应正文；字段不可定位到正文时，矩阵标注「craft 轮廓」或「无法验证」。
- 未渲染/未访问路由（/contest/my-entries、LoopForge 站内、活动专区 REA 壳）在矩阵中标注未验证，不得视为已取得字段证据。

