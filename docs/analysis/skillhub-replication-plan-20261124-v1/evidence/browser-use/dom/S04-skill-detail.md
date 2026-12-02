# S04 技能列表筛选分页 与 技能详情（只读）

## 列表 `/skills?sortBy=score`
- 标题“全部技能”；副标题“快速发现专家技能，让 AI 从通用走向专用 · 共 23.7 万 个技能”。
- 排序页签：全部 / 近期飙升 / 收藏量 / 最近上新。
- 筛选：
  - 所有来源：所有来源 / ClawHub / SkillHub
  - 所有场景分类：Pay Skill、办公效率、内容创作、开发编程、数据分析、设计多媒体、AI Agent、知识管理、商业运营、教育学习、行业专业、IT 运维与安全、生活服务（列表以页面实际渲染为准）
  - 不限 API Key：不限 API Key / 需要 API Key / 无需 API Key
  - 搜索框“搜索技能名称、描述或关键词…”；列表/卡片视图切换。
- 卡片字段：标题、已认证标识、分类、描述、收藏数、下载数、来源标签（如 SkillHub）、需配置 Key 标识。
- 分页：接口 `GET /api/skills?page=1&pageSize=24&sortBy=score&order=desc`；滚动加载第二页 `page=2`；未见独立页码器，为滚动加载模式。

## 详情 `/skills/<ns>/<slug>`（样本：公开技能，作者信息脱敏）
- 面包屑：返回 / 技能 / `<slug>`。
- 头部：图标、标题、“分享海报”、坐标 `@<ns>/<slug>`、AI 评分（如 `4.6 优秀`）、安全标识、认证企业/作者链接、描述、标签、更新时间、版本号（如 `v1.2.4`）。
- 页签：概述 / 文件 / 评论 / 版本历史 / 评测报告。
- **概述**：Markdown 文档；“安装说明”区：安装提示词 + “复制 prompt”；“下载 Zip 包安装”；“安装到本地 Agent（支持 WorkBuddy）”；收藏按钮（**未点击**）。
- 侧栏指标：tokens 预估消耗（含“Token 预估说明”）、下载次数、收藏次数、AI 评分 x/5、作者链接。
- **文件**：“共 72 个文件”；文件树（文件夹 / `SKILL.md` 及大小）。
- **评论**：
  - 输入区：“与 <作者> 一起讨论这个 Skill”；字数 `0/500`；表情按钮；“上传图片 (0/9)”；“发表评论”（**未填写、未提交**）。
  - 排序：热门 / 最新。
  - 条目字段：头像首字母、展示名、`@` 句柄、正文、点赞数按钮、回复按钮、嵌套回复、“加载更多回复”。
  - 接口：`GET /api/v1/skills/<slug>/comments?sort=hot&offset=0&limit=20&namespace=`。
  - 证据处置：评论正文与其他用户句柄/昵称不纳入摘要，仅记录结构与字段。
- **版本历史**：版本条目（版本号、“最新”标记、日期、变更说明）；每条“下载 v<ver>”；样本含 v1.2.4 / v1.2.3 / v1.2.2。
- **评测报告**：TRACE 体系 — T 可信任度 Trust、R 可靠性 Reliability、A 适用性 Adaptability、C 规范性 Convention、E 有效性 Effectiveness；综合评级（如 `4.6/5 优秀`）；每维分数 + AI 评语；说明“评测主要基于 AI 自动化检测，结果供参考”；链接 `/tutorials#trace-evaluation` 与反馈入口。
- 相关推荐：`GET /api/v1/skills/<slug>/recommendations?pageSize=3&namespace=`。
- 截图：`screenshots/S04-skill-detail-overview.png`（公开详情页概述）。
