# 测试 Skill 只读预检报告

- 采集时间：2026-11-24
- 设备：1500-IT-101203（env_id `client:1044603:1703556185091284`）
- 唯一来源目录：`E:\Workspace\skills\dev-expert-pro-test`
- 边界：只读核查；未修改源目录、未创建 zip/上传包、未跟随目录外链接、未执行包内脚本；未读取/导出 Cookie、Token、localStorage 或会话文件。
- 证据文件：`test-skill-preflight.json`（结构化结果）、`preflight-hashes.txt`（155 条 SHA256 清单）、`dom/S08-publish-preflight.md`（浏览器侧表单与会话观察）、`preflight-scenarios.json`（补充场景索引）、`write-action-confirmation-card.md`（拟执行写操作确认卡）。

## 1. 目录与规模

| 指标 | 观测值 |
|---|---|
| 文件数 | 155 |
| 目录数 | 11 |
| 总字节 | 1,305,028（约 1.24 MB） |
| 符号链接/联接 | 无 |
| 哈希清单 | `preflight-hashes.txt`（相对路径｜字节｜SHA256） |

按扩展名：`.md` 112（902,043 B）、`.py` 33（316,600 B）、`.json` 6（27,184 B）、`.yaml` 2（55,441 B）、`.txt` 1（1,392 B）、`.png` 1（2,368 B）。

按顶层目录：root 6、agents 1（243 B）、hooks 29（183,670 B）、licenses 1（1,392 B）、references 111（950,915 B）、scripts 7（154,466 B）。

## 2. 可提取元数据（已脱敏）

| 字段 | 值 | 来源 |
|---|---|---|
| slug | `dev-expert-pro` | SKILL.md metadata.slug、`_meta.json`、`_skillhub_meta.json` 三处一致 |
| 版本 | `1.1.0` | 同上三处一致 |
| 显示名称 | `编程专家 Pro`（SKILL.md / openai.yaml）；`编程专家Pro.Skill`（_skillhub_meta.json） | 三处拼写存在差异，发布前需确认最终名称 |
| 摘要 | 工程专题、鸿蒙与微信小程序开发的集成派生版 | SKILL.md metadata.summary |
| 描述（缩写） | 编程专家 Pro：融合编程专家 2.0.3 工程专题与鸿蒙 ArkTS/ArkUI、微信小程序/小游戏资料；用于项目实现、根因调试、审查、重构、测试、架构性能分析及多端开发验证 | SKILL.md frontmatter.description |
| openai 短描述 | 工程专题与鸿蒙、微信小程序开发的集成助手 | agents/openai.yaml |
| 来源 | skillhub | `_skillhub_meta.json` |
| 是否需要 API Key | false | labels.requires_api_key |
| 图标 | 本地 `_icon.png`；远程图标仅记录域名 cloudcache.tencent-cloud.com，资源路径已脱敏 | `_icon.png`、`_skillhub_meta.json` |

脱敏字段：ownerId、命名空间、canonicalName、安装/发布时间戳、图标本地路径在证据中均以 `<..._redacted>` 表示；未记录原值。

## 3. 发布约束核对

| 约束 | 规则 | 观测 | 结论 |
|---|---|---|---|
| 根目录 SKILL.md | 文件夹/zip 须含 SKILL.md | 根目录存在，7,646 B | 通过 |
| 文件数量 | ≤ 200 | 155 | 通过 |
| 总体积 | ≤ 10.00 MB | 1.24 MB | 通过 |
| Slug 格式 | 小写字母/数字/连字符 | `dev-expert-pro` | 通过 |
| 版本号 | 语义化版本 | `1.1.0` | 通过 |
| 显示名称 | 表单必填 | 存在，三处拼写不一 | 通过（待确认名称） |
| 描述 | SKILL.md 已含 | 存在 | 通过 |
| API Key | 元数据标签 | requires_api_key=false | 信息项 |

## 4. 风险标记（仅标记，未复制敏感值）

1. **本地安装元数据混入包内（中）**：`_meta.json`、`_skillhub_meta.json` 携带 ownerId、命名空间、时间戳、本地图标路径与远程图标 URL。发布器是否接受/剥离这些文件未验证；若整目录打包上传，建议先剔除该两份本地元数据。
2. **脚本与 hooks（中）**：33 个 Python 文件（hooks/ 29、scripts/ 7），含安装、部署、图谱构建、探测等脚本。SKILL.md 自身规定脚本不得在未授权情况下运行；本轮预检未执行任何脚本。服务端对包内可执行脚本的策略未知。
3. **命名匹配脚本（低）**：`hooks/secret_scan.py` 命中 secret 关键词，但属于扫描辅助脚本，正则扫描未发现硬编码密钥。
4. **派生归属（信息）**：LICENSE.md、THIRD_PARTY_NOTICES.md、licenses/dev-expert-MIT.txt 保留上游 MIT 归属；SKILL.md 注明名称不代表原作者、腾讯或华为背书。归属文件应随包保留。
5. **敏感信息扫描结果（信息）**：对全部文本文件扫描云密钥、私钥、Bearer、密码、API Key、邮箱、手机号：无真实命中。两处手机号正则命中为毫秒时间戳；一处邮箱形态命中为 SSH 主机名 ssh.github.com。

## 5. 浏览器会话与表单状态（详见 `dom/S08-publish-preflight.md`）

- 会话：同一已登录标签复用；活动标签曾短暂显示 about:blank，已切回既有 SkillHub 标签，未新建/重启/清会话。
- 账号：实名已通过（“现在就可以在 SkillHub 上发布你的 Skill”），GitHub 已绑定（名脱敏），已发布 Skill 数 0。
- 表单 `/dashboard/publish?from=home`：无预填；文件输入为空；Slug/显示名称/描述/变更说明为空；版本号默认 `1.0.0`；图标为预设默认；分类标签未选；提交审核按钮未点击，未产生上传请求。
- 观测接口：`/api/v1/auth/me`、`/auth/realname/status`、`/auth/github/status`、`/notifications`、`/notifications/unread-count`、`/categories` 均 ok；`/aipay/status` 仅记录存在（SkillPay 排除模块）。

## 6. 未验证项（单账号可覆盖范围内无法确认）

- 服务端文件校验（类型、体积、密文扫描、slug 重复判定）未触发，结果不可见。
- 分类标签可选项与本技能的匹配映射未展开选择。
- 本地 `_icon.png` 作为自定义图标上传的行为未测试。
- 审核队列时长、通过/驳回标准、审核端控制台，作者侧不可见。
- 跨用户通知、其他角色视角：单账号无法覆盖，标未验证，不申请第二账号。
- GitHub 导入分支未走查（本轮来源为本机目录）。
- 本地 `_meta.json`/`_skillhub_meta.json` 是否被发布器接受或剥离，未验证。
- 最终显示名称拼写待确认。

## 7. 排除模块

- **SkillPay**、**LoopForge**：延续用户范围变更，完全排除；本轮未访问其页面、未观察其接口、未列入待验证项。Pay Skill 发布分支未进入。
