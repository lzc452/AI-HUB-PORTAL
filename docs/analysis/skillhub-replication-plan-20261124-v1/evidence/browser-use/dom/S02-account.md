# S02 通知 / 用户菜单 / 个人工作台（只读，脱敏）

> 账号标识脱敏：句柄 `user_<REDACTED>`；绑定 GitHub 昵称 `gh_<REDACTED>`。本目录截图凡露出侧栏身份的均已移除，仅保留 DOM 摘要。

## 通知面板（`/` 铃铛入口）
- 面板标题“通知”；按钮：“通知设置”“关闭通知面板”；正文“暂无通知”。
- 未点击通知设置、未标记已读、未打开任何通知详情。
- 接口：`GET /api/v1/notifications?limit=20`、`GET /api/v1/notifications/unread-count`，均 ok。
- 截图：`screenshots/S02-notification-panel.png`（面板正文为空，无身份标识）。

## 用户菜单（下拉）
- 展示显示名与 `@` 句柄（已脱敏）；菜单项：
  - 个人中心 → `/dashboard`
  - 账号设置 → `/dashboard/settings`
  - 退出登录（**未点击**）

## 个人中心 `/dashboard`
- 侧栏资料卡：头像首字母、显示名/句柄（脱敏）、简介“这个人很懒，什么也没留下～”、GitHub 已绑定（昵称脱敏），按钮“解绑 GitHub 账号”（**未点击**）。
- 侧栏入口：我的 Skills `/dashboard`；发布 Skill（按钮）；入驻 SkillPay `/dashboard/merchant`（**排除模块，隔离记录见 `excluded/`**）；我的收藏 `/dashboard/stars`；我的关注 `/dashboard/following`；实名认证 `/dashboard/verify`；API 密钥 `/dashboard/keys`；账号设置 `/dashboard/settings`；退出登录（未点击）。
- 主区“我的 Skills”：搜索框“搜索 skill 名称、描述、标签”；排序“最近更新”；分类“所有场景分类”；空状态“还没有发布任何 Skill”“发布你的第一个 Skill”。
- 接口：`GET /api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at`；`GET /api/v1/categories`。

## 我的收藏 `/dashboard/stars`
- 副标题“管理你收藏的 Skills，支持批量下载”；搜索“搜索 Skill 名称或描述”；排序“最近收藏”；分类“所有场景分类”；“全选”复选框；“下载”按钮（**未点击**）。
- 收藏列表 1 条（公开技能，标题/版本/收藏/下载数见页面；作者命名空间脱敏）；条目操作“取消收藏”（**未点击**）。

## 我的关注 `/dashboard/following`
- 副标题“管理你关注的用户与企业”；空状态“还没有关注任何人”；引导“浏览 Skills 列表或企业专区，关注你感兴趣的作者与企业”；CTA“浏览 Skills”→ `/skills`。
- 关注对象类型：用户 + 企业。

## 实名认证 `/dashboard/verify`（PII 不留存）
- 状态：实名认证已通过；页面字段：证件类型、姓名（站点已掩码）、身份证号（站点已掩码）、认证时间；按钮“修改姓名”（**未点击**）。
- **证据处置**：该页截图含身份信息，已删除不归档；摘要不记录姓名、证件号、时间等值，仅记录字段存在与“已通过”状态。

## API 密钥 `/dashboard/keys`
- 表头：名称 / Key / 创建日期 / 最新使用日期；空状态“还没有任何 API Token”；按钮“创建 API key”（**未点击**）；链接“如何用 CLI 把本地 Skill 发布到 SkillHub”→ `/tutorials#publish-via-cli`。
- 未查看、未复制、未新建任何密钥。

## 账号设置 `/dashboard/settings`（只读，未保存）
- 资料：头像“点击更换头像”（未上传）；昵称输入框（预填句柄，脱敏）；个人简介文本域，字数 `0 / 60`；按钮“保存设置”（**未点击**）。
- 账号绑定：手机号（站点掩码）“换绑”；微信“已绑定”“换绑”（均未点击）。
- 命名空间：说明命名空间决定公开坐标 `@命名空间/Slug`，社区版带 `indiv-` 前缀；每 7 天可改一次；改名后原坐标立即失效、原名释放；当前“还没有命名空间，发布第一个 Skill 后会自动创建”；命名空间输入框 + “保存”（未点击）。
- 账号管理：“注销账号”，说明注销将清空资料、解绑第三方、撤销 API 密钥（**未点击**）。
- **证据处置**：该页截图含掩码手机号与句柄，已删除不归档。
