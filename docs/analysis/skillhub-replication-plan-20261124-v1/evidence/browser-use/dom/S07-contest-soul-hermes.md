# S07 大赛 / SOUL / Hermes 组合（只读；未投稿、未投票、未抽取、未提交测试）

## 大赛 `/contest`（SkillHub 线上挑战赛）
- Hero：“SkillHub 线上挑战赛 / 第 3 期 · 赛果已揭晓”；本期主题“宝藏母校 Skill 大赛”；主办行“SkillHub · WorkBuddy 联合主办”。
- 按钮：“发布参赛 Skill”（**当前 disabled**，投稿通道已关闭）；“查看获奖作品”→ `/contest/winners?season=3`。
- 统计：已投稿 Skill 作品 1432；参与创作者 1052（来自 `/contest/info` 与页面渲染）。
- 赛事介绍：面向全国高校学生/教职工；命名规则“XXX 学校—XXXX Skill”；鼓励社媒传播。
- 两大赛道：创意脑洞赛道 / 实用刚需赛道；WorkBuddy 手册外链。
- 学生通道 / 教师通道：WorkBuddy 官方小程序二维码与积分说明（外链，未扫码未进入）。
- 参赛流程：创作 → 提交 → 完成（等待审核）。
- 作品合规提示：7 类禁止内容（价值观/公序良俗/恶意代码/隐私/不实信息/抄袭/造假）。
- **我的参赛 Skills**：说明“每期每账号最多上传 5 个 Skill，不可重复提交相同作品”；当前“暂无参赛作品”；外链“去虾友会社区发帖拉票”（未进入）。
- **全部参赛作品**：页签 综合 / 下载 / 收藏 / 最新；排序说明“综合分排名仅供参考……专家评审阶段复筛”。
- 接口：`/contest/info`、`/contest/seasons`、`/contest/my-entries`、`/contest/skills?sort=trasce&page=1&pageSize=9`、`/contest/school/heat?limit=1`、`/contest/<contestId>/final-awards?season=3`、`/contest/skills/<slug>/joined`。
- 截图：`screenshots/S07-contest-hero.png`。

### 荣誉榜 `/contest/winners?season=3`
- 面包屑 大赛专区 / 荣誉榜；期次切换下拉（第 3 期）。
- 奖项分区：校园创意大师（gold 5）、校园实用大师（silver 5）、校园人气大师（bronze 5）；`sparkle=0`。
- 获奖卡片：作品名、作者昵称/句柄（脱敏）、简介、下载数、收藏数、链接到技能详情。
- 页面未见投票/点赞控件；当前为赛果阶段。

## SOUL 广场 `/soul`
- Hero 文案：“给你的 Agent 挑一副会说话的灵魂：先逛逛哪张卡最对味，再把这套 SOUL 装进自己的 AI 搭子。”
- 入口链接：“测试我的 SOUL” → `/hermes/soul-test`；“搭配专家包安装” → `/hermes/soul`。
- 说明：“拿不准谁最合拍？先做个小测试摸摸气场。已经一眼心动的话，点开卡片详情，就能看到人设解读和安装说明。”
- **SOUL 人格库**：16 张人设卡（YYDS・神人、HHHH・幽默者、MIAO・喵之人、OH-NO・哦不人、WHY？・疑问者、GRASS・草人、MONK・僧侣、MUM・妈妈、SOLO・独行者、GOOD・好人、MALO・吗喽、FAKE・假面人、LOVE-R・情种、ZZZZ・装睡者、WORK-er・工作者、GOGO・行人）；卡片字段：代号・名称、SOUL 标签、人格短评、“查看详情”。
- 接口：`/api/v1/activity/20260415/souls`。
- 截图：`screenshots/S07-soul-plaza.png`。
- 备注：卡片“查看详情”为嵌套按钮，首次点击被内层元素遮挡（BU_TARGET_OBSCURED），抽屉/详情未展开；人设解读与安装说明的细则列为待确认项。

## SOUL 测试 `/hermes/soul-test`
- 标题“AI 搭子 Soul 人格测试”；副标题“先来了解一下你的灵魂画像”。
- 进度 `1 / 15`；“上一题”初始 disabled。
- 题型：单选题，每题 3 个选项（A/B/C）；首题为情境选择题（题面与选项不纳入摘要留存）。
- **未选择任何选项、未提交答案、未生成测试结果。**
- 接口：进入页面时调用 `/activity/20260415/combinations`、`/activity/20260415/draw-state`；未触发提交/抽取接口。

## Hermes 组合（专家包搭配）`/hermes/soul` 与 `/hermes/skills?matchedSoul=<SOUL>`
- `/hermes/soul`：标题“组装你的 Hermes Agent”；说明“以灵魂塑造独特个性，用技能解锁多元能力，打造只属于你的 AI 搭子（可无缝适配 Hermes、OpenClaw 等多款智能体平台）”。
- 步骤：`1 选择 Soul` → `2 选择技能包`；“返回 SOUL广场”。
- Soul 说明：“16 种 Soul 人设，定义 AI 的说话方式与思考逻辑。每日 3 次盲盒抽取，解锁你专属 AI 搭子的独特灵魂。”；按钮“速查！你的 AI 搭子「人格出厂设定」”。
- Soul 轮播：上一页/下一页；卡片含代号・名称、短评、“人设解读”。
- `/hermes/skills?matchedSoul=YYDS`：技能包选择页；行业筛选 全部/金融/科技/设计/营销/法律/学术/教育/人力/电商/玄学；搜索“搜索技能包名称、描述、标签”。
- 组合卡片：复选框 + 专家包名（`/hermes/skill/<slug>`）、简介、成员技能链接（`/skills/<ns>/<slug>`）、“+ N”溢出。
- 接口：`/api/v1/activity/20260415/combinations?page=1&pageSize=1`、`/api/v1/activity/20260415/draw-state`、`/api/v1/skillsets?page=1&pageSize=200`。

## 专家包详情 `/hermes/skill/<slug>`（样本：自动化测试）
- 面包屑 Hermes / 包名；图标、标题、认证标识、角色（如“高级开发工程师”）、安全标识、来源、简介、行业分类、“N 个技能模块”、专家包标识。
- 页签：概述 / 技能模块（`?tab=skills`）。
- 概述：工作流步骤，每步引用对应 Skill 与交付物清单。
- 技能模块：“包含的 Skill”“点击任一模块，查看单个 Skill 详情”；成员技能卡片含标题、简介、详情链接。
- 安装说明：提示词安装 `skillhub-pack-install.md` 与包 slug。
- 接口：`GET /api/v1/skillsets/<slug>`。

## 边界
- 未投稿、未投票/点赞、未关注、未盲盒抽取、未完成人格测试、未安装/复制任何组合。
- 盲盒抽取（draw-state 对应写操作）与测试提交接口均未触发。
