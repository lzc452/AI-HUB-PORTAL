# craft-anything 0.6.1 本轮游客态公开扩展运行汇总

- 目标：`https://www.skillhub.cn/`
- 工具：`craft-anything` `0.6.1`；CLI：`/home/user/Doubao/chats/38455844138396418/craft-verification/craft-anything-0.6.1-linux-x86_64/bin/craft-anything-cli`
- 生成时间：2026-11-23T16:22:10+0800
- 运行方式：全新私密浏览器配置，游客未登录；仅公开页面与只读脚本交互；无登录、写操作、发布、支付、收藏、评论提交或鉴权绕过。
- 成功判定：结果未 aborted、步骤数等于声明步骤数、每步 `status=ok`；失败/503/半壳记录全部保留，不计入成功。
- 响应口径：craft 默认只保留网络轮廓（方法/状态/路径），请求/响应正文与认证头被丢弃；字段级结论以 REA `p1/`、`p1_rerun` 证据为准。

## 计数

- 本轮 canonical 场景：32（含 1 个无入口的 LoopForge 反向发现记录）
- walkthrough 运行文件：43
- 运行成功：28；步骤失败：3；边缘 503：4；半壳/未渲染：4；登录拦截：1；路由 404：3
- 场景级：成功 28，登录拦截 1，入口/路由未确认或 404 3，持续服务错误 0

## 同一 MCP 会话证据（open → capture → states → close）

- 会话说明：open -> capture -> states -> close executed in one MCP stdio session (CLI commands do not share a page).
- `web_site_open`：isError=False；Opened https://www.skillhub.cn/: "SkillHub - 专为中国用户优化的 AI Skills 社区". While loading: 0 error(s), 1 failed request(s).；证据 `mcp/mcp-home-open.json`
- `web_site_capture`：isError=False；Captured https://www.skillhub.cn/: 2 screenshot(s), 244 outline items, 15 headings, 50 images, 47 links, 0 forms → /home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/home-site-capture.；证据 `mcp/mcp-home-capture.json`
- `web_page_states_capture`：isError=False；Opened 3 of 3 control(s) on https://www.skillhub.cn/; 3 pictured in /home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/mcp/home-page-states.；证据 `mcp/mcp-home-states.json`
- `web_site_close`：isError=False；closed；证据 `mcp/mcp-home-close.json`
- 截图/DOM/蓝图目录：`mcp/home-site-capture`；状态截图目录：`mcp/home-page-states`；stderr：`mcp/session.stderr.log`

## 复用的旧证据（不计入本轮成功）

- 旧 craft walkthrough：18/18 old walkthroughs (home, skills-trending, detail files/preview/comments/versions/evaluation, guest comment/favorite login gates, publish gate, plugins, plugin detail, mcp list/detail, tutorials, expert packages list/detail/skills). 索引 `/home/user/Doubao/chats/38455844138396418/craft-verification/craft-verification-summary.json`
- 旧首页 MCP：open `/home/user/Doubao/chats/38455844138396418/craft-verification/mcp-home-open-2.json`；capture `/home/user/Doubao/chats/38455844138396418/craft-verification/mcp-home-capture-2.json`；states `/home/user/Doubao/chats/38455844138396418/craft-verification/mcp-home-states-2.json`
- 响应正文归属：REA p1/ p1_rerun hold full response bodies; craft outline must not be cited for response fields.

## 逐场景记录

### home-nav-footer-1440 — `success`

- 模块：nav-routing
- 页面 URL：https://www.skillhub.cn/
- 公开入口证据：公开首页链接；桌面 1440 宽度导航/页脚/路由清单。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto
- 结论：首页桌面导航、轮播卡片与页脚公开链接清单。
- 观察到的请求轮廓：
  - `GET` 200 `/`
  - `OPTIONS` None `/api/v1/enterprises/featured?pageSize=6`
  - `OPTIONS` None `/api/v1/enterprises/org-r64ixwde`
  - `OPTIONS` None `/api/v1/enterprises/org-1p7vfy73`
  - `OPTIONS` None `/api/v1/enterprises/org-yvge8exz`
  - `OPTIONS` None `/api/v1/enterprises/org-qm8l8iwu`
  - `OPTIONS` None `/api/v1/enterprises?page=1&pageSize=1`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/skills?page=1&pageSize=8&sortBy=stars&order=desc`
  - `GET` None `/api/v1/showcase/trending`
  - `GET` None `/api/v1/enterprises/featured?pageSize=6`
  - `GET` None `/api/v1/enterprises/org-r64ixwde`
  - `GET` None `/api/v1/enterprises/org-1p7vfy73`
  - `GET` None `/api/v1/enterprises/org-yvge8exz`
  - `GET` None `/api/v1/enterprises/org-qm8l8iwu`
  - `GET` None `/api/skills?page=1&pageSize=3&sortBy=downloads&order=desc`
  - `GET` None `/api/skills?page=1&pageSize=1&source=community`
  - `GET` None `/api/skills?page=1&pageSize=1&source=enterprise`
  - `GET` None `/api/v1/enterprises?page=1&pageSize=1`
  - `GET` None `/api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/home-nav-footer-1440/home-nav-footer-1440`, `evidence/home-nav-footer-1440/home-nav-footer-1440.503-attempt1`
- 异常：home-nav-footer-1440.503-attempt1: server_error
- 限制：首页企业轮播分页（第 2/3 页企业）未逐页点开；导航「开源」弹层内容仅在 MCP states 中留影。
- 待确认：首页企业轮播分页（第 2/3 页企业）未逐页点开；导航「开源」弹层内容仅在 MCP states 中留影。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `home-nav-footer-1440`：status=success，请求数=62，证据目录 `evidence/home-nav-footer-1440/home-nav-footer-1440`，步骤=[('goto', 'ok')]
  - 运行 `home-nav-footer-1440.503-attempt1`：status=server_error，请求数=2，证据目录 `evidence/home-nav-footer-1440/home-nav-footer-1440.503-attempt1`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### home-nav-mobile-390 — `success`

- 模块：nav-routing
- 页面 URL：https://www.skillhub.cn/
- 公开入口证据：公开首页链接；390px 移动宽度导航与响应式。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：移动宽度出现「打开导航菜单」抽屉按钮；首页区块重排。
- 观察到的请求轮廓：
  - `GET` 200 `/`
  - `OPTIONS` 204 `/api/v1/enterprises/featured?pageSize=6`
  - `OPTIONS` 204 `/api/v1/enterprises/org-r64ixwde`
  - `OPTIONS` 204 `/api/v1/enterprises/org-1p7vfy73`
  - `OPTIONS` 204 `/api/v1/enterprises/org-yvge8exz`
  - `OPTIONS` 204 `/api/v1/enterprises/org-qm8l8iwu`
  - `OPTIONS` 204 `/api/v1/enterprises?page=1&pageSize=1`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/skills?page=1&pageSize=8&sortBy=stars&order=desc`
  - `GET` 200 `/api/v1/showcase/trending`
  - `GET` None `/api/v1/enterprises/featured?pageSize=6`
  - `GET` None `/api/v1/enterprises/org-r64ixwde`
  - `GET` 200 `/api/v1/enterprises/org-1p7vfy73`
  - `GET` 200 `/api/v1/enterprises/org-yvge8exz`
  - `GET` 200 `/api/v1/enterprises/org-qm8l8iwu`
  - `GET` 200 `/api/skills?page=1&pageSize=3&sortBy=downloads&order=desc`
  - `GET` 200 `/api/skills?page=1&pageSize=1&source=community`
  - `GET` 200 `/api/skills?page=1&pageSize=1&source=enterprise`
  - `GET` 200 `/api/v1/enterprises?page=1&pageSize=1`
  - `GET` 200 `/api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/home-nav-mobile-390/home-nav-mobile-390`
- 异常：无
- 限制：移动端抽屉展开后的菜单项未逐项点开取证。
- 待确认：移动端抽屉展开后的菜单项未逐项点开取证。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `home-nav-mobile-390`：status=success，请求数=83，证据目录 `evidence/home-nav-mobile-390/home-nav-mobile-390`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### home-more-dropdown — `success`

- 模块：nav-routing
- 页面 URL：https://www.skillhub.cn/
- 公开入口证据：首页导航 button「更多」（首轮 a11y 定位）。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait, click, wait
- 结论：「更多」下拉含 menuitem：专家包 /skillspackage、SOUL 广场 /soul、大赛 /contest。
- 观察到的请求轮廓：
  - `GET` 200 `/`
  - `OPTIONS` 204 `/api/v1/enterprises/featured?pageSize=6`
  - `OPTIONS` 503 `/api/v1/enterprises/org-r64ixwde`
  - `OPTIONS` 204 `/api/v1/enterprises/org-1p7vfy73`
  - `OPTIONS` 204 `/api/v1/enterprises/org-yvge8exz`
  - `OPTIONS` 204 `/api/v1/enterprises/org-qm8l8iwu`
  - `OPTIONS` 204 `/api/v1/enterprises?page=1&pageSize=1`
  - `OPTIONS` 503 `/api/v1/auth/me`
  - `GET` None `/api/skills?page=1&pageSize=8&sortBy=stars&order=desc`
  - `GET` 200 `/api/v1/showcase/trending`
  - `GET` 200 `/api/v1/enterprises/featured?pageSize=6`
  - `GET` None `/api/v1/enterprises/org-r64ixwde`
  - `GET` 200 `/api/v1/enterprises/org-1p7vfy73`
  - `GET` 200 `/api/v1/enterprises/org-yvge8exz`
  - `GET` 200 `/api/v1/enterprises/org-qm8l8iwu`
  - `GET` 200 `/api/skills?page=1&pageSize=3&sortBy=downloads&order=desc`
  - `GET` 200 `/api/skills?page=1&pageSize=1&source=community`
  - `GET` 200 `/api/skills?page=1&pageSize=1&source=enterprise`
  - `GET` 200 `/api/v1/enterprises?page=1&pageSize=1`
  - `GET` 200 `/api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/home-more-dropdown/home-more-dropdown`
- 异常：无
- 限制：无。
- 待确认：无。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `home-more-dropdown`：status=success，请求数=77，证据目录 `evidence/home-more-dropdown/home-more-dropdown`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'ok'), ('wait', 'ok')]

### sitemap-public-routes — `success`

- 模块：nav-routing
- 页面 URL：https://skillhub.cn/sitemap.xml
- 公开入口证据：robots.txt 声明的公开 Sitemap；旧 REA p0/sitemap.xml 为旧证据。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：sitemap 列出 /、/skills、/skillpay、/skillspackage、/soul、/mcp、/contest、/contest/skills、/contest/winners、/enterprise-zone、/tutorials、/updates、/about、/docs/verify-signature、/areas/*、/hermes。
- 观察到的请求轮廓：
  - `GET` 200 `/sitemap.xml`
  - `GET` 200 `/favicon.ico`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/sitemap-public-routes/sitemap-public-routes`
- 异常：无
- 限制：sitemap 为声明入口；个别条目（/about、/updates）在线 SPA 内落地为 404 组件，需以后端路由配置为准。
- 待确认：sitemap 为声明入口；个别条目（/about、/updates）在线 SPA 内落地为 404 组件，需以后端路由配置为准。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `sitemap-public-routes`：status=success，请求数=3，证据目录 `evidence/sitemap-public-routes/sitemap-public-routes`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### enterprise-zone-list — `success`

- 模块：enterprise-zone
- 页面 URL：https://www.skillhub.cn/enterprise-zone
- 公开入口证据：首页导航「企业专区」/enterprise-zone。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：专区公开列表：精选企业 / 最新入驻 / 热门技能 HOT 标签，「如何入驻」说明；列表与企业卡片为公开可见。
- 观察到的请求轮廓：
  - `GET` 200 `/enterprise-zone`
  - `OPTIONS` None `/api/v1/enterprises/featured?pageSize=5`
  - `OPTIONS` None `/api/v1/enterprises/latest?pageSize=6`
  - `OPTIONS` None `/api/v1/enterprises/hot-skills?pageSize=6`
  - `OPTIONS` None `/api/v1/enterprises/industry-tags`
  - `OPTIONS` None `/api/v1/enterprises?sort=downloads&page=1&pageSize=18`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/v1/enterprises/featured?pageSize=5`
  - `GET` None `/api/v1/enterprises/latest?pageSize=6`
  - `GET` None `/api/v1/enterprises/hot-skills?pageSize=6`
  - `GET` None `/api/v1/enterprises/industry-tags`
  - `GET` None `/api/v1/enterprises?sort=downloads&page=1&pageSize=18`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/enterprise-zone-list/enterprise-zone-list`
- 异常：无
- 限制：企业分页、行业标签筛选的交互未逐项触发；入驻表单属登录/业务流程，本轮未进入。
- 待确认：企业分页、行业标签筛选的交互未逐项触发；入驻表单属登录/业务流程，本轮未进入。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `enterprise-zone-list`：status=success，请求数=42，证据目录 `evidence/enterprise-zone-list/enterprise-zone-list`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### enterprise-detail — `success`

- 模块：enterprise-zone
- 页面 URL：https://www.skillhub.cn/enterprise/org-rwhv0nty
- 公开入口证据：首页企业轮播卡片锚点（旧首页 DOM 与本轮 MCP capture 链接）。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：企业详情公开：企业简介、publisher-profiles、企业技能列表；org-bv6b8qcb 首轮落地「该企业不存在」，org-rwhv0nty（中国银河证券）正常渲染。
- 观察到的请求轮廓：
  - `GET` 200 `/enterprise/org-rwhv0nty`
  - `OPTIONS` 204 `/api/v1/enterprises/org-rwhv0nty`
  - `OPTIONS` 204 `/api/v1/enterprises/org-rwhv0nty/publisher-profiles`
  - `OPTIONS` 204 `/api/v1/enterprises/org-rwhv0nty/skills?sort=downloads&page=1&pageSize=12`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/enterprises/org-rwhv0nty`
  - `GET` None `/api/v1/enterprises/org-rwhv0nty/publisher-profiles`
  - `GET` 200 `/api/v1/enterprises/org-rwhv0nty/skills?sort=downloads&page=1&pageSize=12`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/enterprise-detail/enterprise-detail-bv6b8qcb`, `evidence/enterprise-detail/enterprise-detail-rwhv0nty`
- 异常：enterprise-detail-bv6b8qcb: not_found
- 限制：企业联系方式/入驻申请等可能含登录门槛的动作未点击；企业详情完整响应字段以 REA 证据为准。
- 待确认：企业联系方式/入驻申请等可能含登录门槛的动作未点击；企业详情完整响应字段以 REA 证据为准。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `enterprise-detail-bv6b8qcb`：status=not_found，请求数=41，证据目录 `evidence/enterprise-detail/enterprise-detail-bv6b8qcb`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `enterprise-detail-rwhv0nty`：status=success，请求数=48，证据目录 `evidence/enterprise-detail/enterprise-detail-rwhv0nty`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### skillpay-landing — `success`

- 模块：skillpay
- 页面 URL：https://www.skillhub.cn/skillpay
- 公开入口证据：首页导航「SkillPay」/skillpay；sitemap 条目。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：SkillPay 公开营销页：Pay Skill 按次付费调用、对话内闭环收费、普通 Skill 对比说明；本轮未观察到独立 SkillPay 列表 API。
- 观察到的请求轮廓：
  - `GET` 200 `/skillpay`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/skillpay-landing/skillpay-landing`
- 异常：无
- 限制：付费下单、支付核验、升级为 Pay Skill 的流程属业务写入/支付，本轮未进入；登录后卖家视角未验证。
- 待确认：付费下单、支付核验、升级为 Pay Skill 的流程属业务写入/支付，本轮未进入；登录后卖家视角未验证。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `skillpay-landing`：status=success，请求数=42，证据目录 `evidence/skillpay-landing/skillpay-landing`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### skillpay-pay-skill-list — `success`

- 模块：skillpay
- 页面 URL：https://www.skillhub.cn/skills?category=pay-skill&sortBy=score
- 公开入口证据：SkillPay 页内「查看更多」锚点（bundle 预研字符串）。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：技能列表带 category=pay-skill 参数；页面复用全部技能列表框架与筛选/排序控件。
- 观察到的请求轮廓：
  - `GET` 200 `/skills?category=pay-skill&sortBy=score`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/skills?page=1&pageSize=24&sortBy=score&order=desc&category=pay-skill`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/skillpay-pay-skill-list/skillpay-pay-skill-list`
- 异常：无
- 限制：付费技能的价格、调用量、购买按钮在本轮列表轮廓中未取得正文字段（craft 无响应正文）。
- 待确认：付费技能的价格、调用量、购买按钮在本轮列表轮廓中未取得正文字段（craft 无响应正文）。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `skillpay-pay-skill-list`：status=success，请求数=32，证据目录 `evidence/skillpay-pay-skill-list/skillpay-pay-skill-list`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### soul-square — `success`

- 模块：soul-square
- 页面 URL：https://www.skillhub.cn/soul
- 公开入口证据：sitemap「Soul 人格广场」/soul；首页「更多」下拉「SOUL 广场」。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：SOUL 广场公开 persona 卡片墙（16 张人设卡片）、「测试我的 SOUL」「搭配专家包安装」入口；本轮未观察到独立 persona 列表 API，数据疑为前端静态/内嵌。
- 观察到的请求轮廓：
  - `GET` 200 `/soul`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/soul-square/soul-square`
- 异常：无
- 限制：「测试我的 SOUL」问答流程、专家包搭配结果未展开；persona 数据来源接口未确认。
- 待确认：「测试我的 SOUL」问答流程、专家包搭配结果未展开；persona 数据来源接口未确认。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `soul-square`：status=success，请求数=73，证据目录 `evidence/soul-square/soul-square`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### soul-persona-detail — `success`

- 模块：soul-square
- 页面 URL：https://www.skillhub.cn/soul/YYDS
- 公开入口证据：广场卡片 button「YYDS・神人 人设详情」。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait, click, wait
- 结论：人设详情落地 /soul/YYDS：人格风格、人设解读、安装方式（对话安装 / Zip 包安装）、可复制提示词；游客可读。
- 观察到的请求轮廓：
  - `GET` 200 `/soul`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/soul-persona-detail/soul-persona-detail`, `evidence/soul-persona-detail/soul-persona-detail-re1`
- 异常：soul-persona-detail: failed
- 限制：「通过对话安装」跳转客户端/登录链路未触发；其余 15 张人设卡片未逐一打开。
- 待确认：「通过对话安装」跳转客户端/登录链路未触发；其余 15 张人设卡片未逐一打开。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `soul-persona-detail`：status=failed，请求数=71，证据目录 `evidence/soul-persona-detail/soul-persona-detail`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'error')]
  - 运行 `soul-persona-detail-re1`：status=success，请求数=74，证据目录 `evidence/soul-persona-detail/soul-persona-detail-re1`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'ok'), ('wait', 'ok')]

### contest-home — `success`

- 模块：contest
- 页面 URL：https://www.skillhub.cn/contest
- 公开入口证据：sitemap「大赛活动首页」/contest；首页「更多」下拉「大赛」。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：大赛首页公开：第 3 期「宝藏母校 Skill 大赛」信息、参赛须知 Q&A、参赛流程、参赛作品与获奖入口；信息接口 /api/v1/contest/info、/contest/school/heat、/contest/skills?sort=trasce。
- 观察到的请求轮廓：
  - `GET` 200 `/contest`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/contest/info`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
  - `GET` 200 `/api/v1/contest/school/heat?limit=1`
  - `GET` 200 `/api/v1/contest/skills?sort=trasce&page=1&pageSize=9`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/contest-home/contest-home`, `evidence/contest-home/contest-home-retry`, `evidence/contest-home/contest-home-re2`
- 异常：contest-home: partial_shell; contest-home-retry: partial_shell
- 限制：「我的参赛 Skills」需登录（按钮「登录后查看我的参赛作品」）；「发布参赛 Skill」属发布/报名流程，本轮未点击。
- 待确认：「我的参赛 Skills」需登录（按钮「登录后查看我的参赛作品」）；「发布参赛 Skill」属发布/报名流程，本轮未点击。
- 登录边界：团队技能页整体登录拦截；大赛「我的参赛 Skills」需登录；发布/支付/评论/收藏未进入
  - 运行 `contest-home`：status=partial_shell，请求数=31，证据目录 `evidence/contest-home/contest-home`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `contest-home-retry`：status=partial_shell，请求数=38，证据目录 `evidence/contest-home/contest-home-retry`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `contest-home-re2`：status=success，请求数=50，证据目录 `evidence/contest-home/contest-home-re2`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### contest-skills — `success`

- 模块：contest
- 页面 URL：https://www.skillhub.cn/contest/skills
- 公开入口证据：sitemap「大赛技能列表」/contest/skills。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：参赛作品列表公开：综合/下载/收藏/最新排序与综合分（TRACE）说明；首轮 503 为边缘瞬时错误，重试渲染成功。
- 观察到的请求轮廓：
  - `GET` 200 `/contest/skills`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/v1/contest/info`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/contest-skills/contest-skills`, `evidence/contest-skills/contest-skills-retry`
- 异常：contest-skills: server_error
- 限制：排序切换的请求参数仅观察到列表轮廓；参赛作品详情跳转技能详情页，未在大赛分支内展开。
- 待确认：排序切换的请求参数仅观察到列表轮廓；参赛作品详情跳转技能详情页，未在大赛分支内展开。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `contest-skills`：status=server_error，请求数=2，证据目录 `evidence/contest-skills/contest-skills`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `contest-skills-retry`：status=success，请求数=30，证据目录 `evidence/contest-skills/contest-skills-retry`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### contest-winners — `success`

- 模块：contest
- 页面 URL：https://www.skillhub.cn/contest/winners
- 公开入口证据：sitemap「大赛获奖者展示」/contest/winners。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：荣誉榜公开：第 3 期获奖作品卡片、作者、下载/收藏数，链接到对应技能详情。
- 观察到的请求轮廓：
  - `GET` 200 `/contest/winners`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/contest/seasons`
  - `GET` 200 `/api/v1/contest/info`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
  - `GET` 200 `/api/v1/contest/2026-s3/final-awards?season=3`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/contest-winners/contest-winners`
- 异常：无
- 限制：往期赛季榜单切换未展开。
- 待确认：往期赛季榜单切换未展开。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `contest-winners`：status=success，请求数=40，证据目录 `evidence/contest-winners/contest-winners`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### areas-featured — `success`

- 模块：campaign-areas
- 页面 URL：https://www.skillhub.cn/areas/featured
- 公开入口证据：sitemap /areas/featured。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：精选榜单专区公开；成员技能经 POST /api/v1/skills/batch 公开批量读取（与专家包成员读取同一模式）。
- 观察到的请求轮廓：
  - `GET` 200 `/areas/featured`
  - `OPTIONS` 204 `/api/v1/skills/batch`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `POST` 200 `/api/v1/skills/batch`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/areas-featured/areas-featured`, `evidence/areas-featured/areas-featured-retry`
- 异常：areas-featured: server_error
- 限制：榜单条目完整字段以 REA 证据为准；专区换期规则未验证。
- 待确认：榜单条目完整字段以 REA 证据为准；专区换期规则未验证。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `areas-featured`：status=server_error，请求数=2，证据目录 `evidence/areas-featured/areas-featured`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `areas-featured-retry`：status=success，请求数=48，证据目录 `evidence/areas-featured/areas-featured-retry`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### areas-618 — `success`

- 模块：campaign-areas
- 页面 URL：https://www.skillhub.cn/areas/618
- 公开入口证据：sitemap /areas/618。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：618 购物节专区公开榜单；成员技能经 skills/batch 批量读取。
- 观察到的请求轮廓：
  - `GET` 200 `/areas/618`
  - `OPTIONS` 204 `/api/v1/skills/batch`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `POST` 200 `/api/v1/skills/batch`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/areas-618/areas-618`
- 异常：无
- 限制：活动期结束后页面是否下线未验证。
- 待确认：活动期结束后页面是否下线未验证。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `areas-618`：status=success，请求数=53，证据目录 `evidence/areas-618/areas-618`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### areas-gaokao — `success`

- 模块：campaign-areas
- 页面 URL：https://www.skillhub.cn/areas/gaokao
- 公开入口证据：sitemap /areas/gaokao。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：高考查分填报专区公开榜单；首轮 503 为边缘瞬时错误，重试渲染成功。
- 观察到的请求轮廓：
  - `GET` 200 `/areas/gaokao`
  - `OPTIONS` None `/api/v1/skills/batch`
  - `OPTIONS` None `/api/v1/auth/me`
  - `POST` None `/api/v1/skills/batch`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/areas-gaokao/areas-gaokao`, `evidence/areas-gaokao/areas-gaokao-re1`
- 异常：areas-gaokao: server_error
- 限制：活动期结束后页面是否下线未验证。
- 待确认：活动期结束后页面是否下线未验证。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `areas-gaokao`：status=server_error，请求数=2，证据目录 `evidence/areas-gaokao/areas-gaokao`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `areas-gaokao-re1`：status=success，请求数=39，证据目录 `evidence/areas-gaokao/areas-gaokao-re1`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### areas-miniprogram — `success`

- 模块：campaign-areas
- 页面 URL：https://www.skillhub.cn/areas/miniprogram
- 公开入口证据：sitemap /areas/miniprogram。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto
- 结论：微信小程序 AI 开发专区公开榜单；成员技能经 skills/batch 批量读取。
- 观察到的请求轮廓：
  - `GET` 200 `/areas/miniprogram`
  - `OPTIONS` None `/api/v1/skills/batch`
  - `OPTIONS` None `/api/v1/auth/me`
  - `POST` None `/api/v1/skills/batch`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/areas-miniprogram/areas-miniprogram`
- 异常：无
- 限制：专区内两个示例技能的详情跳转未展开。
- 待确认：专区内两个示例技能的详情跳转未展开。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `areas-miniprogram`：status=success，请求数=36，证据目录 `evidence/areas-miniprogram/areas-miniprogram`，步骤=[('goto', 'ok')]

### hermes-page — `success`

- 模块：hermes
- 页面 URL：https://www.skillhub.cn/hermes
- 公开入口证据：sitemap「Hermes 抽卡页面」/hermes（邻接模块，仅 IA 观察）。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：标题「AI 搭子 - SkillHub」；观察到 /api/v1/activity/20260415/combinations?page=1&pageSize=1 请求轮廓。
- 观察到的请求轮廓：
  - `GET` 200 `/hermes`
  - `OPTIONS` None `/api/v1/activity/20260415/combinations?page=1&pageSize=1`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/v1/activity/20260415/combinations?page=1&pageSize=1`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/hermes-page/hermes-page`
- 异常：无
- 限制：抽卡/组合交互属业务行为，本轮未触发；页面正文在本轮轮廓内较薄，待后续复核。
- 待确认：抽卡/组合交互属业务行为，本轮未触发；页面正文在本轮轮廓内较薄，待后续复核。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `hermes-page`：status=success，请求数=33，证据目录 `evidence/hermes-page/hermes-page`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### about-page — `not_found`

- 模块：static-docs
- 页面 URL：https://www.skillhub.cn/about
- 公开入口证据：sitemap /about。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：SPA 落地「? page not found 你访问的页面已不存在或已下线～ 返回首页」；sitemap 条目与在线路由内容不一致。
- 观察到的请求轮廓：
  - `GET` 200 `/about`
  - `OPTIONS` None `/api/v1/auth/me`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/about-page/about-page`
- 异常：about-page: not_found
- 限制：若后端存在静态关于页，需登录态/后端路由配置进一步确认；本轮游客态观察为 404 组件。
- 待确认：若后端存在静态关于页，需登录态/后端路由配置进一步确认；本轮游客态观察为 404 组件。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `about-page`：status=not_found，请求数=32，证据目录 `evidence/about-page/about-page`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### updates-page — `not_found`

- 模块：static-docs
- 页面 URL：https://www.skillhub.cn/updates
- 公开入口证据：sitemap /updates。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：同 /about，落地 page not found 组件；sitemap 条目与在线路由内容不一致。
- 观察到的请求轮廓：
  - `GET` 200 `/updates`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/updates-page/updates-page`
- 异常：updates-page: not_found
- 限制：同上，更新日志正文未在游客在线页面取得。
- 待确认：同上，更新日志正文未在游客在线页面取得。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `updates-page`：status=not_found，请求数=29，证据目录 `evidence/updates-page/updates-page`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### docs-verify-signature — `success`

- 模块：static-docs
- 页面 URL：https://www.skillhub.cn/docs/verify-signature
- 公开入口证据：sitemap /docs/verify-signature。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：验签文档公开：概述、发给 Agent 验签内容、终端命令、开发者集成、如何验证；观察到 /api/v1/open/skills/getnote/versions/1.5.7/signature 轮廓。
- 观察到的请求轮廓：
  - `GET` 200 `/docs/verify-signature`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/v1/open/skills/getnote/versions/1.5.7/signature`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/docs-verify-signature/docs-verify-signature`
- 异常：无
- 限制：文档命令的实际执行未在本轮开展。
- 待确认：文档命令的实际执行未在本轮开展。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `docs-verify-signature`：status=success，请求数=30，证据目录 `evidence/docs-verify-signature/docs-verify-signature`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### static-pages-combined — `success`

- 模块：static-docs
- 页面 URL：https://www.skillhub.cn/about
- 公开入口证据：首轮组合脚本依次 goto /about、/updates、/docs/verify-signature（已被拆分场景取代，保留原始记录）。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait, goto, wait, goto, wait
- 结论：组合脚本末态仅保留 docs 页 DOM；/about、/updates 内容由拆分场景单独取证。
- 观察到的请求轮廓：
  - `GET` 200 `/about`
  - `GET` 200 `/updates`
  - `GET` 200 `/docs/verify-signature`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/static-pages-combined/static-pages-about-updates-docs`
- 异常：无
- 限制：该记录为过渡产物，结论以 about-page / updates-page / docs-verify-signature 为准。
- 待确认：该记录为过渡产物，结论以 about-page / updates-page / docs-verify-signature 为准。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `static-pages-about-updates-docs`：status=success，请求数=17，证据目录 `evidence/static-pages-combined/static-pages-about-updates-docs`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('goto', 'ok'), ('wait', 'ok'), ('goto', 'ok'), ('wait', 'ok')]

### team-skills-gate — `login_blocked`

- 模块：nav-routing
- 页面 URL：https://www.skillhub.cn/team-skills
- 公开入口证据：bundle 预研导航项「团队技能」/team-skills。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：游客被登录拦截：「需要登录才能访问 该页面需要登录后才能查看，请先登录您的账号 登录/注册」；页面未加载团队技能数据。
- 观察到的请求轮廓：
  - `GET` 200 `/team-skills`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/team-skills-gate/team-skills-gate`
- 异常：team-skills-gate: login_blocked
- 限制：用户手动登录后拟验证：团队技能列表、成员/权限、创建团队入口；本轮不索要凭据、不触发回调。
- 待确认：用户手动登录后拟验证：团队技能列表、成员/权限、创建团队入口；本轮不索要凭据、不触发回调。
- 登录边界：团队技能页整体登录拦截；大赛「我的参赛 Skills」需登录；发布/支付/评论/收藏未进入
  - 运行 `team-skills-gate`：status=login_blocked，请求数=37，证据目录 `evidence/team-skills-gate/team-skills-gate`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### skills-list-default — `success`

- 模块：skills-list
- 页面 URL：https://www.skillhub.cn/skills
- 公开入口证据：首页导航「全部技能」/skills。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：列表公开：来源/分类/API Key 筛选、全部/近期飙升/收藏量/最近上新排序、列表/卡片视图；默认请求 /api/skills?page=1&pageSize=24&sortBy=score&order=desc。
- 观察到的请求轮廓：
  - `GET` 200 `/skills`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/skills?page=1&pageSize=24&sortBy=score&order=desc`
  - `POST` None `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/skills-list-default/skills-list-default`
- 异常：无
- 限制：分页/无限滚动的下一页请求未触发；筛选下拉逐项选择未展开。
- 待确认：分页/无限滚动的下一页请求未触发；筛选下拉逐项选择未展开。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `skills-list-default`：status=success，请求数=34，证据目录 `evidence/skills-list-default/skills-list-default`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### skills-filter-category — `success`

- 模块：skills-list
- 页面 URL：https://www.skillhub.cn/skills
- 公开入口证据：列表筛选 button「所有场景分类」。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait, click, wait
- 结论：分类下拉展开，可见含 Pay Skill 在内的分类选项；未选择具体分类提交。
- 观察到的请求轮廓：
  - `GET` 200 `/skills`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/skills?page=1&pageSize=24&sortBy=score&order=desc`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/skills-filter-category/skills-filter-category`
- 异常：无
- 限制：选择具体分类后的列表请求参数待后续复核。
- 待确认：选择具体分类后的列表请求参数待后续复核。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `skills-filter-category`：status=success，请求数=51，证据目录 `evidence/skills-filter-category/skills-filter-category`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'ok'), ('wait', 'ok')]

### skills-sort-newest — `success`

- 模块：skills-list
- 页面 URL：https://www.skillhub.cn/skills
- 公开入口证据：列表排序 button「最近上新」。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait, click, wait
- 结论：「最近上新」映射 /api/skills?page=1&pageSize=24&sortBy=updated_at&order=desc。
- 观察到的请求轮廓：
  - `GET` 200 `/skills`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/skills?page=1&pageSize=24&sortBy=score&order=desc`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
  - `GET` 200 `/api/skills?page=1&pageSize=24&sortBy=updated_at&order=desc`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/skills-sort-newest/skills-sort-newest`, `evidence/skills-sort-newest/skills-sort-newest-re1`
- 异常：skills-sort-newest: failed
- 限制：其余排序（收藏量/近期飙升）参数沿用旧 craft 与 REA 结论，本轮未重复逐项点击。
- 待确认：其余排序（收藏量/近期飙升）参数沿用旧 craft 与 REA 结论，本轮未重复逐项点击。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `skills-sort-newest`：status=failed，请求数=50，证据目录 `evidence/skills-sort-newest/skills-sort-newest`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'error')]
  - 运行 `skills-sort-newest-re1`：status=success，请求数=57，证据目录 `evidence/skills-sort-newest/skills-sort-newest-re1`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'ok'), ('wait', 'ok')]

### detail-overview-segments — `success`

- 模块：skill-detail
- 页面 URL：https://www.skillhub.cn/skills/zcwl/multi-search-engine
- 公开入口证据：旧 craft detail-* 同详情路由。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait
- 结论：默认概览段公开：标题/作者/认证/描述/标签/版本 v3.0.4、安装 prompt、侧栏推荐；评测入口与下载入口可见。
- 观察到的请求轮廓：
  - `GET` 200 `/skills/zcwl/multi-search-engine`
  - `OPTIONS` None `/api/v1/auth/me`
  - `GET` None `/api/v1/skills/multi-search-engine/evaluation?namespace=zcwl`
  - `GET` None `/api/v1/contest/info`
  - `GET` None `/api/v1/contest/skills/multi-search-engine/joined`
  - `GET` None `/api/v1/skills/multi-search-engine/files?version=3.0.4&namespace=zcwl`
  - `GET` None `/api/v1/open/skills/multi-search-engine/versions/3.0.4/signature?namespace=zcwl`
  - `GET` None `/api/v1/skills/multi-search-engine/token-usage?namespace=zcwl`
  - `GET` None `/api/v1/skills/multi-search-engine/recommendations?pageSize=3&namespace=zcwl`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` None `/api/v1/categories`
  - `GET` None `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/detail-overview-segments/detail-overview-segments`
- 异常：无
- 限制：完整响应字段以 REA p1/ p1_rerun 证据为准；craft 仅留网络轮廓。
- 待确认：完整响应字段以 REA p1/ p1_rerun 证据为准；craft 仅留网络轮廓。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `detail-overview-segments`：status=success，请求数=56，证据目录 `evidence/detail-overview-segments/detail-overview-segments`，步骤=[('goto', 'ok'), ('wait', 'ok')]

### detail-comments-newest — `success`

- 模块：skill-detail-comments
- 页面 URL：https://www.skillhub.cn/skills/zcwl/multi-search-engine
- 公开入口证据：详情「评论」Tab 内「最新」排序按钮。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait, click, wait, click, wait
- 结论：评论热门/最新切换公开；观察到 comments?sort=hot 与 comments?sort=new&limit=20 轮廓；详情段同时观察到 evaluation、contest/info、contest/skills/{slug}/joined、files、signature、token-usage、recommendations、file SKILL.md 等公开请求。
- 观察到的请求轮廓：
  - `GET` 200 `/skills/zcwl/multi-search-engine`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/skills/multi-search-engine/evaluation?namespace=zcwl`
  - `GET` 200 `/api/v1/contest/info`
  - `GET` 200 `/api/v1/contest/skills/multi-search-engine/joined`
  - `GET` 200 `/api/v1/skills/multi-search-engine/files?version=3.0.4&namespace=zcwl`
  - `GET` 200 `/api/v1/open/skills/multi-search-engine/versions/3.0.4/signature?namespace=zcwl`
  - `GET` 200 `/api/v1/skills/multi-search-engine/token-usage?namespace=zcwl`
  - `GET` 200 `/api/v1/skills/multi-search-engine/recommendations?pageSize=3&namespace=zcwl`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
  - `GET` 200 `/api/v1/skills/multi-search-engine/file?path=SKILL.md&version=3.0.4&namespace=zcwl`
  - `GET` 200 `/api/v1/skills/multi-search-engine/comments?sort=hot&offset=0&limit=20&namespace=zcwl`
  - `GET` 200 `/api/v1/skills/multi-search-engine/comments?sort=new&limit=20&namespace=zcwl`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/detail-comments-newest/detail-comments-newest`
- 异常：无
- 限制：评论正文字段以 REA comments_hot/new 证据为准；发表评论为登录/写操作，本轮未提交。
- 待确认：评论正文字段以 REA comments_hot/new 证据为准；发表评论为登录/写操作，本轮未提交。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `detail-comments-newest`：status=success，请求数=81，证据目录 `evidence/detail-comments-newest/detail-comments-newest`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'ok'), ('wait', 'ok'), ('click', 'ok'), ('wait', 'ok')]

### detail-recommendations-refresh — `success`

- 模块：skill-detail
- 页面 URL：https://www.skillhub.cn/skills/zcwl/multi-search-engine
- 公开入口证据：详情侧栏「换一换」按钮。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto, wait, click, wait
- 结论：推荐接口 /api/v1/skills/{slug}/recommendations?pageSize=3&namespace=zcwl 公开；「换一换」点击成功，但本轮轮廓内未捕获到第二次推荐请求（可能前端本地轮换或轮廓遗漏）。
- 观察到的请求轮廓：
  - `GET` 200 `/skills/zcwl/multi-search-engine`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/skills/multi-search-engine/evaluation?namespace=zcwl`
  - `GET` 200 `/api/v1/contest/info`
  - `GET` 200 `/api/v1/contest/skills/multi-search-engine/joined`
  - `GET` 200 `/api/v1/skills/multi-search-engine/files?version=3.0.4&namespace=zcwl`
  - `GET` 200 `/api/v1/open/skills/multi-search-engine/versions/3.0.4/signature?namespace=zcwl`
  - `GET` 200 `/api/v1/skills/multi-search-engine/token-usage?namespace=zcwl`
  - `GET` 200 `/api/v1/skills/multi-search-engine/recommendations?pageSize=3&namespace=zcwl`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
  - `GET` 200 `/api/v1/skills/multi-search-engine/file?path=SKILL.md&version=3.0.4&namespace=zcwl`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/detail-recommendations-refresh/detail-recommendations-refresh`, `evidence/detail-recommendations-refresh/detail-recommendations-refresh-re1`
- 异常：detail-recommendations-refresh: failed
- 限制：推荐刷新是否重新请求后端待复核。
- 待确认：推荐刷新是否重新请求后端待复核。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `detail-recommendations-refresh`：status=failed，请求数=65，证据目录 `evidence/detail-recommendations-refresh/detail-recommendations-refresh`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'error')]
  - 运行 `detail-recommendations-refresh-re1`：status=success，请求数=64，证据目录 `evidence/detail-recommendations-refresh/detail-recommendations-refresh-re1`，步骤=[('goto', 'ok'), ('wait', 'ok'), ('click', 'ok'), ('wait', 'ok')]

### plugins-mobile-390 — `success`

- 模块：plugins
- 页面 URL：https://www.skillhub.cn/plugins
- 公开入口证据：旧 craft plugins-list 为 1440；本轮补 390 响应式。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto
- 结论：移动宽度 Plugin 广场渲染：插件列表与分类；首轮 503 致列表空渲染，重试后共 2.5 万 Plugins 轮廓。
- 观察到的请求轮廓：
  - `GET` 200 `/plugins`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/plugins/categories`
  - `GET` 200 `/api/v1/plugins?page=1&page_size=24&sort=stars&scope=verified`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` 401 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/plugins-mobile-390/plugins-mobile-390`, `evidence/plugins-mobile-390/plugins-mobile-390-re1`
- 异常：plugins-mobile-390: partial_shell
- 限制：插件卡片在移动宽度下的详情跳转未展开。
- 待确认：插件卡片在移动宽度下的详情跳转未展开。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `plugins-mobile-390`：status=partial_shell，请求数=33，证据目录 `evidence/plugins-mobile-390/plugins-mobile-390`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `plugins-mobile-390-re1`：status=success，请求数=51，证据目录 `evidence/plugins-mobile-390/plugins-mobile-390-re1`，步骤=[('goto', 'ok')]

### mcp-mobile-390 — `success`

- 模块：mcp
- 页面 URL：https://www.skillhub.cn/mcp
- 公开入口证据：旧 craft mcp-list 为 1440；本轮补 390 响应式。
- 工具版本：0.6.1
- 运行方式：web_walkthrough_record (--allow-run --deep; fresh private profile)
- 输入动作：goto
- 结论：移动宽度 MCP 广场渲染：共 27 个 MCP、分类 chips；首轮 503 仅留壳，重试渲染成功。
- 观察到的请求轮廓：
  - `GET` 200 `/mcp`
  - `OPTIONS` 204 `/api/v1/auth/me`
  - `GET` 200 `/api/v1/mcp/servers?page=1&pageSize=24&sortBy=updated_at&order=desc`
  - `GET` 200 `/api/v1/mcp/categories`
  - `POST` 200 `/ajax/rainbow?action=getRainbowConfig`
  - `GET` None `/api/v1/auth/me`
  - `GET` 200 `/api/v1/categories`
  - `GET` 200 `/api/skills?page=1&pageSize=24`
- 响应字段口径：craft 仅保留网络轮廓，无响应正文；字段级结论以 REA p1/ p1_rerun 证据为准
- 原始证据：`evidence/mcp-mobile-390/mcp-mobile-390`, `evidence/mcp-mobile-390/mcp-mobile-390-re1`
- 异常：mcp-mobile-390: partial_shell
- 限制：MCP 详情移动布局未展开。
- 待确认：MCP 详情移动布局未展开。
- 登录边界：游客可公开阅读；写操作与登录后视角本轮未验证
  - 运行 `mcp-mobile-390`：status=partial_shell，请求数=7，证据目录 `evidence/mcp-mobile-390/mcp-mobile-390`，步骤=[('goto', 'ok'), ('wait', 'ok')]
  - 运行 `mcp-mobile-390-re1`：status=success，请求数=50，证据目录 `evidence/mcp-mobile-390/mcp-mobile-390-re1`，步骤=[('goto', 'ok')]

### loopforge-discovery — `not_found`

- 模块：loopforge
- 页面 URL：无（未打开猜测 URL）
- 公开入口证据：sitemap 19 条无 LoopForge/Forge 条目；本轮首页导航、「更多」下拉、页脚链接清单均无 LoopForge 入口；既有 REA bundle 预研材料对 loop/forge 零命中。
- 工具版本：0.6.1
- 运行方式：negative-discovery (no browser run; entry search over public sitemap/nav/footer and existing pre-research materials)
- 输入动作：enumerate sitemap.xml loc entries, enumerate homepage nav/footer anchors from walkthrough + MCP capture, grep existing bundle pre-research extract for loop/forge
- 结论：本轮公开材料中未确认 LoopForge 的页面入口或公开接口；不猜测路由。
- 观察到的请求轮廓：
  - 无公开 API 请求轮廓（或未打开页面）
- 响应字段口径：不适用/未验证（未打开任何猜测 URL）
- 原始证据：`evidence/sitemap/sitemap.xml`, `mcp/home-site-capture/capture.json`, `scenarios/home-nav-footer-1440.result.json`, `scenarios/home-more-dropdown.result.json`
- 异常：无
- 限制：仅覆盖本轮可访问的公开首页、导航、页脚、sitemap 与既有预研摘录；隐藏路由或登录后入口不在范围。
- 待确认：若用户提供官方链接或登录后在导航中发现入口，再验证其列表/详情/交互。
- 登录边界：无入口可判定；未确认是否存在登录后入口。

## 登录边界清单（游客态已观察）

1. `/team-skills`：整页拦截「需要登录才能访问」；未加载团队技能数据。拟登录后验证：团队技能列表、成员与权限、创建团队入口。
2. 大赛「我的参赛 Skills」：按钮「登录后查看我的参赛作品」；个人参赛记录需登录。
3. 大赛「发布参赛 Skill」：发布/报名流程入口，本轮未点击；拟登录并确认规则后再验证投稿动作。
4. 旧证据已记录：详情「发表评论」「收藏」触发微信扫码登录；`/dashboard/publish` 游客拦截；`/api/v1/auth/me` 游客 401。
5. 本轮未索要任何凭据，未执行登录回调或写操作。

## 异常与不可验证项

- 边缘瞬时 503：`/contest/skills`、`/areas/featured`、`/areas/gaokao`、首页首次批次、移动 MCP/插件首轮均出现 upstream connect error 或资源 503；重试后多数渲染成功，保留首轮失败记录。
- CDP 快照过期：3 个点击步骤报 `DOM.pushNodesByBackendIdsToFrontend: Document needs to be requested first`（soul 人设详情、推荐换一换、最近上新排序）；延长等待后重试成功，首轮失败保留。
- `/about`、`/updates`：sitemap 有条目，但在线 SPA 落地 page not found 组件；内容无法验证。
- LoopForge：公开导航/页脚/sitemap 与既有 bundle 预研均无入口，未猜测路由，标未确认。
- 响应正文：craft 轮廓无正文，价格、调用量、人设正文等字段级结论需 REA 证据或后续登录态复核。