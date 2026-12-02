# SkillHub整站_证据定位索引

> 配套报告：`SkillHub整站_REA与craft-anything双工具逆向分析报告.md`；机器可读矩阵：`SkillHub整站_双工具交叉验证矩阵.json`（artifacts 内工作文件名 `skillhub-full-site-reverse-analysis.md` / `cross-tool-matrix.json` / `report-evidence-index.md`，与中文交付副本一一对应）。
> 所有路径均为绝对路径下的相对定位；敏感头/Cookie/Token/验证码/一次性 state/ts 已脱敏或不落盘。

## 1. 证据包总览

| 证据包 | 位置 | 内容 | 计数 |
|---|---|---|---|
| REA 本轮证据根 | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/` | 场景输入/结果/截图/DOM/响应正文/壳扫描/原始探针/索引/汇总 | 场景 20；正文 130；DOM 20；截图 13；存档失败 6 |
| REA 证据 zip | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/rea-evidence-6.10.1.zip` | 285 条目 | 清单 `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/rea/MANIFEST.md` |
| craft 本轮证据根 | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/` | walkthrough 结果/轮廓/DOM/截图/MCP 会话/sitemap/脚本 | canonical 32；运行文件 43；manifest 登记 417 |
| craft 证据 zip | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/craft-site-expansion-evidence.zip` | 418 条目（含 manifest） | 校验 `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/evidence-manifest.json`（sha256） |
| 旧证据映射 | `/home/user/.doubao/agent_mode/workspace/.sessions/38455844138396418/agents/s_000VwZHm36s/artifacts/legacy-evidence-map.md` / `.json` | 旧 REA 21、旧 craft 18/18 + 首页 MCP 结构化映射 | 模块 19 |
| 登录轮次证据根（Browser Use，2026-11-24） | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/logged-in-browser/evidence/` | 场景索引/运行摘要/网络摘要/8 DOM/7 截图/排除隔离记录/预检 6 份/写测试 5 份 | 在范围 22（S01–S07f）；预检 P01–P06、写测试 W01–W09 独立登记；排除 2（X01/X02） |
| 登录轮次证据 zip | `/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/logged-in-browser/skillhub-readonly-evidence.zip` | **26 条目，1,085,585 字节**，SHA-256 `423475e4e7065d5cd9d634551254aacb23341a4b0f2409578916dc588fd09fa6`；旧 22 条目版（1,063,739 字节）与更早 16 条目版均已被本版取代 | 登记见本索引 §8、§8.1、§8.2 |
| 测试 Skill 只读预检（2026-11-24 补充） | 同证据根；唯一来源目录 `E:\Workspace\skills\dev-expert-pro-test` | `test-skill-preflight.md/.json`、`preflight-hashes.txt`（155 文件 SHA256）、`preflight-scenarios.json`（P01–P06）、`dom\S08-publish-preflight.md`、`write-action-confirmation-card.md` | 预检 6 场景；源目录未修改、包内脚本/hooks 未执行 |
| 授权范围内写测试（2026-11-24 第三轮） | 同证据根 | `write-test-results.json`、`write-scenarios.json`（W01–W09）、`dom\S10-write-round.md`、`screenshots\S09-submitted-card.png`；确认卡追加执行对照 | 写测试 9 场景；独立区域，不计入 S/P 计数与 REA/craft 成功数 |
| 上传暂存副本（不并入证据包） | 证据目录之外 `staging/dev-expert-pro-test.zip` | 155 条目、572,686 字节；W01 上传用 zip 副本 | 不计入证据 zip 条目数；源目录 155 文件/11 目录/1,305,028 字节未修改 |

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
| n5_enterprise_detail | 企业专区-详情 | success | https://www.skillhub.cn/enterprise/org-<ID> | n5_enterprise_detail.png | n5_enterprise_detail.html | 6 | n5_enterprise_detail_result.json |
| n6_skillpay | SkillPay（X01 用户排除） | 排除归档 | https://www.skillhub.cn/skillpay | n6_skillpay.png | n6_skillpay.html | 3 | n6_skillpay_result.json（不计 active 覆盖/成功数） |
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
| enterprise-detail | enterprise-zone | success | https://www.skillhub.cn/enterprise/org-<ID> | enterprise-detail-bv6b8qcb<br>enterprise-detail-rwhv0nty |
| skillpay-landing | skillpay（X01 用户排除） | 排除归档 | https://www.skillhub.cn/skillpay | skillpay-landing（不计 active） |
| skillpay-pay-skill-list | skillpay（X01 用户排除） | 排除归档 | https://www.skillhub.cn/skills?category=pay-skill&sortBy=score | skillpay-pay-skill-list（不计 active） |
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
| loopforge-discovery | loopforge（X02 用户排除） | 排除归档 | —（无页面） | sitemap.xml<br>capture.json<br>home-nav-footer-1440.result.json<br>home-more-dropdown.result.json（不计 active） |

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
| 首页-社区源 | `evidence/network/bodies/n0_smoke__api_skills_page_pageSize_source.json` | enterprise total=90122 有正文；community total=172927 仅见于三处 scenario-index `observed_response_fields` 摘要；n0/n1/n2 三个 `..._source.json` 留存正文均被 enterprise 90122 覆盖，community 正文未独立留存，该 body 不作为两个 total 的直接正文证据 |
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
| 详情-评测 | `evidence/network/bodies/n13_detail_segments__api_v1_skills_multi_search_engine_evaluation_namespace.json` | dimensions 根含 items/reason/userReason；items.<维度键>.score 为数值（样本含小数，非整数）；summary/userSummary/skillId/versionId |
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
- 未渲染/未访问路由（活动专区 REA 壳）在矩阵中标注未验证，不得视为已取得字段证据。
- 登录轮次（Browser Use）：`http_get` 不带浏览器会话，鉴权接口返回 401；其字段轮廓以已渲染 DOM 为准，未留存鉴权响应正文；账号句柄/GitHub 名/实名 PII/评论与获奖作者信息/通知私密正文/浏览器 targetId 均不落盘。
- 范围排除：X01 SkillPay、X02 LoopForge 历史证据仅归档于 `excluded\EXCLUDED.md`，不计入 active 覆盖率、缺口与待确认项。
- 预检轮次（P01–P06）：源包 `_meta.json`/`_skillhub_meta.json` 中的 ownerId、命名空间、canonicalName、安装/发布时间戳、图标本地路径原值均未落盘（`<..._redacted>`）；仅保留 slug、版本、显示名称写法与结构/哈希事实；包内脚本/hooks 仅标记，未执行。
- 写测试轮次（W01–W09）：企业全称、账号句柄、ownerId/命名空间/时间戳均不落盘；未读取/展示任何 API 密钥值、Cookie、Token、localStorage；上传暂存 zip 位于证据目录之外，不并入证据包；源目录 155 文件/11 目录/1,305,028 字节未修改，包内脚本/hooks 未执行。

## 8. 登录轮次场景登记（2026-11-24，Browser Use 只读）

> 证据根：`logged-in-browser/evidence/`；文件名中 `dom\`、`screenshots\`、`excluded\` 为落盘文件名的一部分（反斜杠）。`browser ok / http_get 401` 表示浏览器内渲染正常、会话外直连 401，不代表已留存响应正文。证据 zip 现为 **26 条目**，旧 22 条目版与更早 16 条目版均已被取代。
> 场景记录中 `pending=[]` 仅表示未另列待办；未完成分支统一见矩阵 `write_branch_not_triggered` 字段，不得误读为无剩余事项。P01–P06 为独立预检区域，W01–W09 为独立写测试区域，均不并入下表 S 场景计数，也不计入 REA/craft 成功数。

| 场景 ID | 模块 | 页面 URL | 观测请求（方法·路径·状态） | 证据文件 | 限制/待确认 | 验证状态 |
|---|---|---|---|---|---|---|
| S01 | 首页/导航 | https://www.skillhub.cn/ | GET `/api/v1/showcase/trending` ok | `dom\S01-homepage.md`；`screenshots\S01-homepage.png` | 下拉需 hover；轮播分页时序未逐页点开 | 只读已观察 |
| S02a | 通知面板 | 首页铃铛入口 | GET `/api/v1/notifications?limit=20` ok；GET `/api/v1/notifications/unread-count` ok | `screenshots\S02-notification-panel.png` | 通知设置页未打开；未标记已读 | 只读已观察 |
| S02b | 个人中心 | `/dashboard` | GET `/api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at` ok；GET `/api/v1/categories` ok；GET `/api/v1/auth/me` ok；GET `/api/v1/auth/github/status` ok | `dom\S02-account.md` | 退出登录/解绑未点击；PII 不留存 | 只读已观察 |
| S02c | 我的收藏 | `/dashboard/stars` | 列表浏览器内渲染（具体路径未在网络摘要留存） | `dom\S02-account.md` | 取消收藏/批量下载未触发 | 部分解决 |
| S02d | 我的关注 | `/dashboard/following` | 未捕获独立请求 | `dom\S02-account.md` | 关注/取关未触发 | 只读已观察 |
| S02e | 实名认证 | `/dashboard/verify` | GET `/api/v1/auth/realname/status` ok | `dom\S02-account.md` | 证件值不留存；截图已删除；修改姓名未点击 | 只读已观察 |
| S02f | API 密钥 | `/dashboard/keys` | 未捕获独立请求 | `dom\S02-account.md` | 未创建/查看/复制密钥 | 只读已观察 |
| S02g | 账号设置 | `/dashboard/settings` | 未捕获独立请求 | `dom\S02-account.md` | 保存/换绑/命名空间变更/注销未点击；截图已删除 | 只读已观察 |
| S03a | 发布类型 | `/dashboard/publish?from=home` | 无独立业务请求 | `dom\S03-publish.md` | Pay Skill 分支随 X01 排除 | 只读已观察 |
| S03b | 发布 Skill 表单 | `/dashboard/publish` | 无独立业务请求留存 | `dom\S03-publish.md` | 未上传/未提交；非空账号审核状态不可见 | 部分解决 |
| S04a | 技能列表筛选分页 | `/skills?sortBy=score` | GET `/api/skills?page=&pageSize=24&sortBy=&order=&keyword=&source=` ok | `dom\S04-skill-detail.md`；`api-network-summary.md` §4 | 深筛选组合/深翻页未走查 | 部分解决 |
| S04b | 技能详情 | `/skills/<ns>/<slug>` | GET `…/evaluation、versions、recommendations?pageSize=3、token-usage、starred、files、comments?sort=hot&offset=0&limit=20` ok；GET `/api/v1/open/skills/<slug>/versions/<ver>/signature` ok | `dom\S04-skill-detail.md`；`screenshots\S04-skill-detail-overview.png` | 评论作者信息不留存；收藏/点赞/回复/下载/安装未触发 | 只读已观察 |
| S05a | 企业专区 | `/enterprise-zone` | GET `/api/v1/enterprises?sort=downloads&page=1&pageSize=18`；`/featured?pageSize=5\|6`；`/latest?pageSize=6`；`/hot-skills?pageSize=6`；`/industry-tags` ok | `dom\S05-enterprise.md` | 首屏后翻页未练习 | 只读已观察 |
| S05b | 企业主页 | `/enterprise/org-<ID>` | GET `/api/v1/enterprises/org-<ID>`；`/org-<ID>/skills?sort=downloads&page=1&pageSize=12`；`/org-<ID>/publisher-profiles` ok | `dom\S05-enterprise.md`；`screenshots\S05-enterprise-org.png` | 关注未点击；第三方联系方式/微信号不入证据 | 部分解决 |
| S06a | Plugin 广场 | `/plugins` | GET `/api/v1/plugins?page=1&page_size=24&sort=stars&scope=verified`；GET `/api/v1/plugins/categories` ok | `api-network-summary.md` §4 | 详情/安装流程未打开 | 只读已观察 |
| S06b | 专家包列表 | `/skillspackage` | GET `/api/v1/skillsets?page=1&pageSize=200` ok | `dom\S07-contest-soul-hermes.md` | 其余 52 个包详情未枚举 | 部分解决 |
| S07a | 大赛主页 | `/contest` | GET `/api/v1/contest/info`；`/seasons`；`/my-entries`（browser ok / http_get 401）；`/skills?sort=trasce&page=1&pageSize=9`；`/school/heat?limit=1`；`/skills/<slug>/joined` ok | `dom\S07-contest-soul-hermes.md`；`screenshots\S07-contest-hero.png`；`api-network-summary.md` §7 | 投稿/投票/小程序通道未触发；外链「去虾友会社区发帖拉票」仅登记、未进入；作者信息脱敏 | 部分解决 |
| S07b | 荣誉榜 | `/contest/winners?season=3` | GET `/api/v1/contest/<contestId>/final-awards?season=3` ok | `dom\S07-contest-soul-hermes.md` | 历史赛季未切换 | 只读已观察 |
| S07c | SOUL 广场 | `/soul` | GET `/api/v1/activity/20260415/souls`（browser ok / http_get 401） | `dom\S07-contest-soul-hermes.md`；`screenshots\S07-soul-plaza.png` | 详情抽屉被遮挡未展开；文案来源未定位 | 部分解决 |
| S07d | SOUL 测试 | `/hermes/soul-test` | GET `/activity/20260415/combinations?page=1&pageSize=1`、`/draw-state`（browser ok / http_get 401） | `dom\S07-contest-soul-hermes.md` | 未作答/提交；题库与结果映射不可见 | 部分解决 |
| S07e | Hermes 组合 | `/hermes/soul`；`/hermes/skills?matchedSoul=<SOUL>` | GET `/activity/20260415/combinations?page=1&pageSize=1`、`/draw-state`（browser ok / http_get 401）；GET `/api/v1/skillsets?page=1&pageSize=200` ok | `dom\S07-contest-soul-hermes.md` | 盲盒抽取/安装未触发 | 部分解决 |
| S07f | 专家包详情 | `/hermes/skill/<slug>` | GET `/api/v1/skillsets/<slug>` ok | `dom\S07-contest-soul-hermes.md` | 单包样本；成员技能经链接进入 | 只读已观察 |
| X01 | SkillPay（**用户排除**） | `/dashboard/merchant`；`/skillpay` | 无登记请求 | `excluded\EXCLUDED.md` | 不计入覆盖率/缺口/待确认；商户/价格/订单/结算/绑卡/支付均未触碰 | 范围排除 |
| X02 | LoopForge（**用户排除**） | 仅外链 GitHub Tencent/LoopForge 可见，未打开 | 无 | `excluded\EXCLUDED.md` | 本轮零触碰；不计入覆盖率/缺口 | 范围排除 |

### 8.1 测试 Skill 只读预检场景（P01–P06，独立区域）

> 唯一来源目录 `E:\Workspace\skills\dev-expert-pro-test`；只读核查，未修改源目录、未打包上传、未执行包内脚本；表单未选文件/未填写/未上传/未提交。P06 为拟写确认卡，未执行。

| 场景 ID | 模块 | 页面/对象 | 观测请求 | 证据文件 | 限制/待确认 | 验证状态 |
|---|---|---|---|---|---|---|
| P01 | 本地目录只读核查 | `E:\Workspace\skills\dev-expert-pro-test` | 本地递归列目录/大小/SHA256；无网络请求 | `test-skill-preflight.json`；`preflight-hashes.txt` | 155 文件 / 11 目录 / 1,305,028 字节；文件正文未复制进证据 | 只读已观察 |
| P02 | 元数据与约束核对 | SKILL.md、`_meta.json`、`_skillhub_meta.json`、`agents/openai.yaml` | 无网络请求 | `test-skill-preflight.md`；`test-skill-preflight.json` | slug `dev-expert-pro`、版本 `1.1.0` 三处一致；根 SKILL.md 7,646 B；约束通过；显示名称 `编程专家 Pro` / `编程专家Pro.Skill` 待确认；分类映射未选 | 部分解决 |
| P03 | 敏感信息与风险标记扫描 | 源目录全部文本文件 | 无网络请求 | `test-skill-preflight.json#risk_flags` | 无真实密钥/PII；本地元数据两份、33 脚本/hooks、`secret_scan.py`、归属文件已标记；打包范围待处置 | 只读已观察 |
| P04 | 发布表单只读复核 | `/dashboard/publish?from=home` | `GET /api/v1/categories` ok；无上传请求 | `dom\S08-publish-preflight.md` | 表单全空/默认，版本默认 1.0.0；未选文件/未提交；GitHub 导入未走查 | 只读已观察 |
| P05 | 资格与会话状态 | `/dashboard/verify` | `/auth/me`、`/auth/realname/status`、`/auth/github/status` ok | `dom\S08-publish-preflight.md` | 实名已通过、GitHub 已绑定、已发布 Skill 数 0；审核端/跨用户视角不可见，不申请第二账号 | 只读已观察 |
| P06 | 拟写确认卡（未执行） | `/dashboard/publish?from=home` | 无请求；仅拟定步骤与停止点 | `write-action-confirmation-card.md` | 上传→填元数据→提交审核每步需用户逐项授权；提交后撤回不确定性未验证 | 拟写待确认 |

### 8.2 授权范围内功能写测试场景（W01–W09，独立区域）

> 用户一次性强授权后执行的在范围内可逆写操作；禁止分支（SkillPay、LoopForge、注销/换绑/改实名/解绑身份、支付资金、本机 Agent 安装、大赛投稿投票）零触碰。上传/创建等未被网络缓冲保留的端点，不编造方法、路径或响应正文。W01–W09 不并入 S/P 场景计数，不计入 REA/craft 成功数。

| 场景 ID | 模块 | 页面/对象 | 观测请求（方法·路径·状态） | 证据文件 | 限制/待确认 | 验证状态 |
|---|---|---|---|---|---|---|
| W01 | 测试 Skill 上传提交 | `/dashboard/publish` | 上传/创建 POST 未捕获（缓冲排空）；以卡片与公开页标题为权威核实信号 | `screenshots\S09-submitted-card.png`；`dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json`；`test-skill-preflight.json`；`preflight-hashes.txt` | staging zip 155 条目/572,686 字节（证据目录外，不并入证据包）；slug `dev-expert-pro`、名称 `编程专家 Pro`、版本 `1.1.0`、分类 开发编程/代码生成/代码审查/Bug 修复、变更说明 `1.1.0 发布流程测试`；图标裁剪两次失败回退预设；`安全审核中`→`已发布`；公开页标题已观察；`更新`/`下架` 未调用；服务端校验/审核端/元数据剥离未验证 | 已执行（持久写，未回滚） |
| W02 | 收藏往返（公开技能） | `/skills/<REDACTED>/dev-god` | POST `/api/v1/skills/dev-god/star` ok ×2；GET `/api/v1/skills/dev-god/starred` ok | `dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 按钮 收藏→取消收藏→收藏；stars 列表复核不含 dev-god；既有无关收藏未动；时序异常一次后已还原；评论点赞/批量下载未执行 | 已执行并还原 |
| W03 | 关注往返（公开企业） | `/enterprise/org-<REDACTED>` | POST `/api/v1/enterprises/org-<REDACTED>/follow` ok ×2 | `dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 按钮 + 关注→已关注→+ 关注；following 恢复空态；企业全称不落盘；用户类型关注未测；DELETE vs POST toggle 变体未区分 | 已执行并还原 |
| W04 | 评论/回复 | `/skills/<REDACTED>/dev-god` 评论 Tab | 无评论 POST | `dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 评论项仅见 点赞/回复，无自删入口；自有测试 Skill 审核中；为避免第三方永久残留跳过；作者自删（管理控制台入口）未验证 | 跳过未验证 |
| W05 | 通知已读 | 通知面板 | GET `/api/v1/notifications` ok | `screenshots\S02-notification-panel.png`；`dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 面板 `暂无通知`，无未读条目；已读标记控件不适用；通知设置未改 | 只读不适用 |
| W06 | SOUL 测试提交 | `/hermes/soul-test` | POST `/api/v1/activity/20260415/souls/pick` ok | `dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 15 题作答；结果 `YYDS・神人` 渲染；刷新重置 `1/15`；服务端持久化与资料外露未证实；未见重置/删除控件 | 已执行·持久化未验证 |
| W07 | Hermes 盲盒抽取 | `/hermes/soul` | GET `/api/v1/activity/20260415/draw-state` ok；OPTIONS souls/pick 为 CORS 预检；无抽取 POST | `dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 按钮 `抽取Soul卡（1/3）`；宿主确认等待 1 小时超时；状态无变化；抽取归属与抽后卡片状态未验证 | 阻断未执行 |
| W08 | Hermes 组合装配 | `/hermes/skills?matchedSoul=YYDS` | GET `/api/v1/activity/20260415/combinations` ok | `dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 浏览复选框；`确定并前往安装` 导向本机 Agent 安装（禁止），未点击；未保存组合、未安装；组合保存接口与已存组合视图未验证 | 边界停止 |
| W09 | API 密钥 | `/dashboard/keys` | GET `/api/v1/auth/tokens` ok | `dom\S10-write-round.md`；`write-test-results.json`；`write-scenarios.json` | 空列表；创建弹窗名称输入框 + 取消/创建；空列表未见删除/吊销入口；弹窗取消关闭；未创建/读取/展示任何密钥值；密钥生命周期未验证 | 只读未验证 |

