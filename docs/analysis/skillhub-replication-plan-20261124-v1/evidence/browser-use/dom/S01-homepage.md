# S01 首页与登录态核验（只读）

- URL：`https://www.skillhub.cn/`
- 页面标题：SkillHub - 专为中国用户优化的 AI Skills 社区
- 附着状态：单标签页，`Ready`；非 about:blank、非登录阻断页。
- 顶部导航可见：全部技能 `/skills?sortBy=score`、企业专区 `/enterprise-zone`、SkillPay `/skillpay`（**用户排除模块，仅记录导航存在，未进入分析**）、插件 `/plugins`、使用指南 `/tutorials`、更多（下拉）、团队开源（下拉）、发布 Skill、通知、用户菜单。
- 登录态判断：导航出现“通知”铃铛与“用户菜单”入口；`/api/v1/auth/me`、`/api/v1/auth/realname/status`、`/api/v1/auth/github/status` 均由页面正常调用返回 ok。
- 首页区块（公开内容）：Hero 安装提示词与“复制给 AI 安装 / 浏览全部技能”；Plugin 广场卡片；SkillPay 卡片（排除）；企业专区卡片；近期飙升/人气热榜技能列表；发布引导（个人/企业发布、实名认证、安全准入说明）；企业展示；专家包入口 `/skillspackage`；页脚协议/反馈/友情链接 ClawHub。
- 可见路由（首页 DOM 锚点）：`/skills`、`/enterprise-zone`、`/plugins`、`/tutorials`、`/skillspackage`、`/dashboard/publish`、`/enterprise/org-<ID>`、`/skills/<ns>/<slug>`。
- 下拉菜单（悬停展开后读到的锚点）：
  - “更多”：`SOUL 广场` → `/soul`；`大赛` → `/contest`。
  - “团队开源”：`LoopForge 开源项目` → `https://github.com/Tencent/LoopForge`（**用户排除模块，未打开**）。
- 截图：`screenshots/S01-homepage.png`
- 限制：未读取任何本地存储/凭据；首页技能卡片中的其他用户命名空间已在证据中脱敏。
