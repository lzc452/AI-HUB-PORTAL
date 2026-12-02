# craft-anything 0.6.1 · SkillHub 整站公开扩展压缩汇总（本轮）

- 目标：`https://www.skillhub.cn/`（游客态，未登录）
- 工具：`craft-anything-cli 0.6.1`（官方 Linux 预编译包，复用旧安装）；浏览器 Chromium 146.0.7680.31，全新私密配置
- 运行时间：2026-11-23（Asia/Shanghai）
- 证据根目录：`/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft/`
- 机器可读索引：`craft/scenario-index.json`；逐场景汇总：`craft/run-summary.md`；证据包：`craft/craft-site-expansion-evidence.zip`（415 个证据文件 + manifest，`evidence-manifest.json` 含 sha256）

## 1. 本轮计数（实际输出判定，非退出码）

成功判定：结果未 `aborted`、步骤数等于声明步骤数、每步 `status=ok`；失败/503/半壳记录全部保留，不计入成功。

| 口径 | 数量 |
|---|---|
| 本轮 canonical 场景 | 32 |
| walkthrough 运行文件 | 43 |
| 运行成功 | 28 |
| 步骤失败（CDP 快照过期，重试成功，首轮保留） | 3 |
| 边缘瞬时 503（upstream connect error，重试区分） | 4 |
| 半壳/未渲染（503 致列表空壳或信息加载失败） | 4 |
| 登录拦截 | 1 |
| 路由 404 / 入口未确认 | 3 |
| 场景级成功 | 28 |
| 场景级登录拦截 | 1 |
| 场景级未确认/404 | 3 |

旧 craft 18/18 walkthrough 与旧首页 MCP capture/states 仅作旧证据引用（见索引 `reused_old_evidence`），不计入本轮成功数。

## 2. 本轮新增覆盖（按模块）

### 2.1 导航 / 页脚 / 路由 / 响应式
- 桌面 1440：首页导航 `全部技能 /skills?sortBy=score`、`企业专区 /enterprise-zone`、`SkillPay /skillpay`、`插件 /plugins`、`使用指南 /tutorials`；CTA `发布个人 Skill /dashboard/publish?from=home`；页脚 服务协议 / 隐私协议 / 建议反馈 / ClawHub / 邮箱。
- 「更多」下拉菜单（本轮新点开）：`专家包 /skillspackage`、`SOUL 广场 /soul`、`大赛 /contest`。
- 移动 390：出现「打开导航菜单」抽屉按钮；首页区块重排；MCP/插件列表在 390 宽度补取证（首轮 503 空壳，重试渲染成功）。
- 公开 sitemap 19 条路由全部登记（`evidence/sitemap/sitemap.xml`）；robots.txt 指向该 sitemap。
- MCP 同一会话：open → capture（1440/390 双宽度，47 链接、15 标题、50 图、0 表单，断点 600px）→ states（更多 / 开源 / 人气热榜 3 个控件状态）→ close。

### 2.2 企业专区（仅分析，不纳入此前实现范围）
- 列表 `/enterprise-zone`：精选企业 / 最新入驻 / 热门技能 HOT 标签、行业标签、「如何入驻」说明。
- 详情 `/enterprise/org-rwhv0nty`（中国银河证券）：企业简介、`publisher-profiles`、企业技能列表公开可读。
- 观察到的公开轮廓：`/api/v1/enterprises/featured`、`/latest`、`/hot-skills`、`/industry-tags`、`/enterprises?sort=downloads&page=1&pageSize=18`、`/{org}`、`/{org}/publisher-profiles`、`/{org}/skills`。
- 异常：`org-bv6b8qcb` 首轮落地「该企业不存在」（企业轮播仍列该卡）；完整字段以 REA 证据为准。

### 2.3 SkillPay（仅分析）
- 落地页 `/skillpay`：Pay Skill 按次付费调用、对话内闭环收费、普通 Skill 对比说明；本轮未观察到独立 SkillPay 列表接口。
- 付费技能列表 `/skills?category=pay-skill&sortBy=score`：复用全部技能列表框架，请求带 `category=pay-skill`。
- 边界：下单、支付核验、升级为 Pay Skill 属业务写入/支付，本轮未进入；价格/调用量等正文字段 craft 轮廓未取得。

### 2.4 SOUL 广场（仅分析）
- 列表 `/soul`：16 张人设卡片、「测试我的 SOUL」「搭配专家包安装」入口；本轮未观察到独立 persona 列表接口（数据疑为前端内嵌/静态）。
- 详情 `/soul/YYDS`：人格风格、人设解读、安装方式（对话安装 / Zip 包安装）、可复制提示词；游客可读。
- 待确认：测试问答流程、专家包搭配结果；其余 15 张卡片未逐一打开；「通过对话安装」的客户端/登录链路未触发。

### 2.5 大赛（仅分析）
- 首页 `/contest`：第 3 期「宝藏母校 Skill 大赛」信息、参赛须知 Q&A、参赛流程、参赛作品/获奖入口；首轮「加载中」/「Failed to fetch」为瞬时边缘错误，重试渲染成功。
- 参赛作品 `/contest/skills`：综合/下载/收藏/最新排序、综合分（TRACE）说明；首轮 503，重试成功。
- 荣誉榜 `/contest/winners`：获奖作品卡片、作者、下载/收藏数，链接到技能详情。
- 公开轮廓：`/api/v1/contest/info`、`/seasons`、`/school/heat?limit=1`、`/skills?sort=trasce&page=1&pageSize=9`、`/2026-s3/final-awards?season=3`、详情侧 `/contest/skills/{slug}/joined`。
- 边界：「我的参赛 Skills」需登录（按钮「登录后查看我的参赛作品」）；「发布参赛 Skill」为发布/报名流程，未点击。

### 2.6 LoopForge（仅分析）
- **入口未确认**：sitemap 19 条、首页导航/下拉/页脚、既有 REA bundle 预研摘录均无 LoopForge/Forge 命名；未猜测任何路由。若后续取得官方链接或登录后导航入口，再验证列表/详情/交互。

### 2.7 其他公开路由（IA 补整）
- 活动专区：`/areas/featured`（7 月精选）、`/areas/618`、`/areas/gaokao`（高考，首轮 503 重试成功）、`/areas/miniprogram`（微信小程序 AI 开发专区）；成员技能经 `POST /api/v1/skills/batch` 公开批量读取（与专家包成员读取同一模式，非业务写入）。
- `/hermes`（AI 搭子 / Hermes 抽卡页）：观察到 `/api/v1/activity/20260415/combinations?page=1&pageSize=1` 轮廓；抽卡交互未触发。
- 静态文档：`/docs/verify-signature` 验签文档公开（含 `/open/skills/getnote/versions/1.5.7/signature` 轮廓）；`/about`、`/updates` 在在线 SPA 落地 page not found 组件，与 sitemap 条目不一致，内容无法验证。

### 2.8 保留模块缺口补整
- 全部技能：默认 `sortBy=score`；分类下拉展开（含 Pay Skill 选项）；「最近上新」映射 `sortBy=updated_at&order=desc`。
- 详情概览段：作者/认证/描述/标签/版本、安装 prompt、侧栏推荐、下载入口；观察到 evaluation、files、signature、token-usage、recommendations、file SKILL.md、contest/info、joined 等公开轮廓。
- 评论：热门 `sort=hot&offset=0&limit=20` 与最新 `sort=new&limit=20` 均捕获。
- 推荐「换一换」：按钮点击成功，但轮廓内未捕获第二次推荐请求（可能前端本地轮换或轮廓遗漏，待复核）。
- 响应式：插件、MCP 列表 390 宽度取证。

## 3. 登录边界清单（游客态已观察，本轮未索要凭据、未触发回调）

1. `/team-skills`：整页拦截「需要登录才能访问」；未加载团队技能数据。拟登录后验证：团队技能列表、成员/权限、创建团队入口。
2. 大赛「我的参赛 Skills」：登录后查看个人参赛记录。
3. 大赛「发布参赛 Skill」：发布/报名流程入口，未点击；拟登录并确认规则后再验证投稿。
4. 旧证据已记录：详情「发表评论」「收藏」触发微信扫码登录；`/dashboard/publish` 游客拦截；`/api/v1/auth/me` 游客 401。
5. 未进入：企业入驻申请、SkillPay 下单/支付、SOUL 对话安装、大赛投稿、任何收藏/评论/发布写操作。

## 4. 失败与异常（保留，未计入成功）

- **CDP 快照过期**（3 个首轮点击失败）：`DOM.pushNodesByBackendIdsToFrontend: Document needs to be requested first`，涉及 soul 人设详情、推荐换一换、最近上新排序；延长等待后重试成功，首轮失败 Evidence 保留在 `scenarios/` 与 `evidence/`。
- **边缘瞬时 503**：`/contest/skills`、`/areas/featured`、`/areas/gaokao`、首页首批次、移动 MCP/插件首轮；upstream connect error 资源或资源 503，重试后区分瞬时错误。
- **半壳/加载失败**：大赛首页前两轮（加载中 / Failed to fetch）、移动插件首轮「共 0 个 Plugins」、移动 MCP 首轮仅留壳。
- **路由不一致**：`/about`、`/updates` 有 sitemap 条目但在线 404 组件。
- **工具口径限制**：craft 仅留网络轮廓（方法/状态/路径与公开查询参数），无响应正文；部分 GET 状态未捕获（标 None）；不据此推断后端内部实现或字段含义。

## 5. 证据与复现

- 原始 Evidence/日志/截图/DOM/轮廓：`craft/scenarios/*.result.json`、`*.stderr.txt`、`evidence/<场景>/<运行>/`（`dom.html`、`accessibility.json`、`screenshot.png`、`outline.json`）。
- MCP 会话：`craft/mcp/mcp-home-open.json`、`mcp-home-capture.json`、`mcp-home-states.json`、`mcp-home-close.json`、`home-site-capture/`、`home-page-states/`。
- 复现脚本：`craft/scripts/run_scenarios.py`、`run_second_pass.py`、`run_retries.py`、`run_mcp_session.py`、`build_index.py`、`build_summary_md.py`、`package_evidence.py`。
- 运行环境：`craft/runtime-environment.txt`。

## 6. 交叉口径提示

- 本轮新模块（企业专区/SkillPay/SOUL/大赛/活动专区/Hermes）的页面行为与请求路径为 **仅 craft-anything 支持**；REA 旧证据未覆盖这些模块。
- 保留模块（列表/详情/评论/插件/MCP/专家包）与旧 craft、REA 观察互补；响应字段一律以 REA `p1/`、`p1_rerun` 为准。
- 工具观察粒度与时序差异不写成冲突；craft 轮廓未见某请求不等于该接口不存在。

## 7. 待确认优先级

1. 登录后：团队技能页、大赛我的参赛作品/投稿、企业入驻、SkillPay 卖家视角。
2. 字段级复核：企业/SOUL/大赛/活动专区列表与详情响应体（需 REA 式正文抓取）。
3. LoopForge 入口：等待官方链接或登录后导航证据。
4. 推荐「换一换」是否重新请求后端；SOUL 数据来源接口；`/about`、`/updates` 404 是否为路由下线。
