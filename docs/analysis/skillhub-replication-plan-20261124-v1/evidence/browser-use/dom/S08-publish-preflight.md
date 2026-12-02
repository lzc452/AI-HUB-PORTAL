# S08 发布页只读复核（本次预检会话，脱敏）

> 会话：复用同一受控浏览器已登录标签；未选文件、未填写、未上传、未提交审核；未读取/导出 Cookie、Token、localStorage 或会话文件。

## 会话与账号状态（页面渲染观察，脱敏）

- 附着：先 `list_tabs` 复核；活动标签一度显示 about:blank，按恢复流程切回既有 SkillHub 标签（targetId 见运行会话，证据中不记录），未新建/重启/清会话。
- 登录态：导航存在“通知”“用户菜单”；`/api/v1/auth/me`、`/api/v1/auth/github/status`、`/api/v1/auth/realname/status`、`/api/v1/notifications`、`/api/v1/categories` 均由页面正常调用返回 ok。
- 实名：`/dashboard/verify` 渲染“实名认证已通过，现在就可以在 SkillHub 上发布你的 Skill”；证件类型 身份证；证件姓名/号码/认证时间等 PII 未读取、未记录、未截图。
- GitHub：已绑定（绑定名脱敏 `gh_<REDACTED>`）；“解绑 GitHub 账号”未点击。
- 当前账号已发布 Skill 数：0（个人中心“我的 Skills”为空，沿用上一轮观察，本轮发布页未再回列表核对）。
- 账号句柄证据中统一记为 `user_<REDACTED>`。

## 发布类型选择 `/dashboard/publish?from=home`

- 标题“选择发布类型”；两张卡片：发布 Skill（最快上架）、发布 Pay Skill（需支付改造）。
- 普通 Skill 卡片点击后进入表单；Pay Skill 分支属排除模块，未进入。
- 旁注链接：CLI / Agent 发布指南 `/tutorials#publish-via-cli`。

## 普通 Skill 表单（进入后只读观察，无预填）

- 标题“发布新技能”；说明“上传您的 Skill 文件，审核通过后将同步展示在 SkillHub 技能广场”；“← 返回类型选择”。
- 上传方式页签：本地上传 / 从 GitHub 导入（本次来源为本机目录，GitHub 导入分支未走）。
- 控件实测状态（read_all 读取值，均为空/默认）：

| 字段 | 控件 | 当前值 | 约束/占位 |
|---|---|---|---|
| Skill 文件 * | file input（文件夹） | 空 | 拖拽文件夹或 zip；须含 SKILL.md；最多 200 个文件，总大小 ≤ 10.00 MB |
| Skill 文件 * | file input（zip） | 空 | 同上 |
| Slug * | text input | 空 | 小写字母、数字、连字符 |
| 显示名称 * | text input | 空 | Skill 显示名称 |
| 图标 | 预设图标 / 自定义 页签 | 已选图标（预设默认） | 未上传自定义 |
| Skill 概述 | 说明 + “编辑概述” | 未自定义概述 | 非必须；未自定义则默认展示 SKILL.md |
| 分类标签 | 下拉 | 未选择 | 选填：1 个一级 + 最多 3 个二级 |
| 描述 | textarea | 空 | 占位“请填写 Skill 描述，或使用下方从 SKILL.md 自动抓取的建议” |
| 版本号 * | text input | 默认 `1.0.0` | 必选 |
| 变更说明 | textarea | 空 | 描述本次版本主要变更 |
| 提交审核 | button | 未点击 | 表单未填写、无上传请求发出 |

## 观察到的相关接口（本轮）

- `GET /api/v1/auth/me` ok
- `GET /api/v1/auth/realname/status` ok
- `GET /api/v1/auth/github/status` ok
- `GET /api/v1/notifications?limit=20` ok；`GET /api/v1/notifications/unread-count` ok
- `GET /api/v1/categories` ok（分类选项来源）
- `GET /api/v1/aipay/status` ok（SkillPay 相关，排除模块，仅记录存在，未展开）

## 限制与未验证

- 未触发任何上传/校验请求，因此服务端文件校验（类型、大小、密文扫描、重复 slug 判定）结果不可见。
- 分类标签可选项与本技能的匹配映射未在本轮展开选择（避免选中写状态）。
- 审核队列时长、通过/驳回标准、审核端操作视角，作者侧页面不可见；单账号无法覆盖跨用户通知与审核端，标未验证，不申请第二账号。
- 发布后 slug 将落在当前账号命名空间（社区版 `indiv-` 前缀，沿用上一轮设置页观察），与源包元数据中的原命名空间不同。
