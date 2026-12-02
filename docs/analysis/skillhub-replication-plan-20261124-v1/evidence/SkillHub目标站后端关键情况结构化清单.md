# SkillHub 目标站后端关键情况结构化清单

> 分析对象：`skillhub.cn`（`www.skillhub.cn`；API 实测落在 `api.skillhub.cn`）。本清单是整站游客态公开逆向报告的下游结构化归纳，**不分析、不混入任何用户自有项目实现**；本轮未发起新的网络请求、DNS 查询、目录/端口/子域枚举、漏洞探测或登录尝试，全部结论只读复用既有公开证据包。

## 1. 范围与证据边界

**纳入范围**：① 后端可见业务逻辑；② 接口—数据流；③ 逻辑数据实体/候选关系（非物理 schema）；④ 服务分发/部署公开线索；⑤ 跨域、审核、扫描、缓存、异步、统计、支付边界、第三方依赖、配置与可观测性等更多维度；⑥ P0/P1/P2 关键未知项。

**证据基线**：REA（rea-agents 6.10.1）本轮 20 场景与 craft-anything 0.6.1 本轮 32 canonical 场景；叠加旧 REA 21 场景、旧 craft 18/18 与首页 MCP 轮廓（旧证据不计入本轮成功数）。craft 仅记录方法/状态/路径/公开参数轮廓，无响应正文；字段级结论以 REA 正文与旧 p1 为准。

**卫生边界**：不记录 Cookie/Token/认证头取值/验证码/一次性 state/ts/设备标识；响应头仅保留头名，未保留取值；签名外链参数取值不收录。公开前端证据不证明后端内部实现；不提出目标架构或改造建议。

**登录边界**：登录后流程一律 C，或仅把已观察到的拦截信号记为 A；后续验证统一写「需用户手动登录并明确确认范围」，本轮不索要凭据、不绕过鉴权、不发布/支付/投票/评论写操作。

## 2. A/B/C 判定口径与汇总计数

- **A 可确认**：直接公开观察到的请求/响应/页面/文档/头名/资源事实；措辞限「公开请求/响应/页面/文档可确认」，不升级为后端内部事实。置信度：高-直接观察。
- **B 合理推断**：由可见行为/主机名/字段反推；每条含推断链与至少一个替代解释；置信度：高/中/低。
- **C 无法确定**：缺一手证据或被登录/业务边界阻断；写明缺什么证据及为何不能判断；置信度：不适用。
- 每条分类单选 A/B/C，不写 A+B、A/C、B/C 混合分类；复合观察中的推断与未知已拆为独立条目。

| 章节 | 前缀 | 条数 | A | B | C |
|---|---|---|---|---|---|
| 业务逻辑 | BL | 38 | 21 | 4 | 13 |
| 接口—数据流 | IF | 39 | 28 | 0 | 11 |
| 逻辑实体/关系 | DE | 34 | 14 | 18 | 2 |
| 服务分发/部署 | SD | 12 | 6 | 2 | 4 |
| 更多维度 | EX | 64 | 26 | 9 | 29 |
| 关键未知项 | UK | 10 | 0 | 0 | 10 |
| **合计** | — | **197** | **95** | **33** | **69** |

**UK 优先级分布**：P0 2 条、P1 4 条、P2 4 条。

> 计数由脚本按条目分类字段统计；DE 章节「观察到字段」可记 A，候选实体归并、逻辑主外键、唯一约束、1-N/N-M 关系为主结论时记 B；物理表/库/DDL/索引/分片集中登记于 DE-034（C）。

## 3. 后端业务逻辑候选清单（BL）

### BL-001 ｜ 内容浏览/首页：首页多榜单与来源分流
- **结论或问题**：公开页面与响应可确认首页并行展示多组技能榜单，并可按来源（community / enterprise）分流计数。stars 榜快照 total=236301（n0 正文）。
- **分类**：A
- **判断依据**：报告 §3.1、§4.3 首页两行；REA `n0_smoke`、`n1_nav_desktop_menus`、`n2_nav_mobile_menu`；正文 `n0_smoke__api_skills_page_pageSize_sortBy_order.json`（total=236301）。来源分流计数中，community total=172927 仅见于三处 `rea/scenario-index.json` 的 `observed_response_fields` 抽取摘要；n0/n1/n2 三个 `..._source.json` 留存正文（`n0_smoke__api_skills_page_pageSize_source.json`、`n1_nav_desktop_menus__api_skills_page_pageSize_source.json`、`n2_nav_mobile_menu__api_skills_page_pageSize_source.json`）均被 enterprise total=90122 覆盖，community 正文未独立留存，这些 body 不作为两个 total 的直接正文证据。
- **置信度**：高-直接观察
- **后续验证方向**：轮播/榜单排序权重与刷新周期；懒加载后续分页。
- **最小权限或资料**：游客态公开列表多次翻页观察；榜单配置页面资料（若存在）。

### BL-002 ｜ 内容浏览/列表排序：列表排序枚举与非法排序处置
- **结论或问题**：公开响应可确认 `sortBy` 合法枚举为 `updated_at / downloads / stars / installs / score`；传入不支持值返回 400 参数错误。
- **分类**：A
- **判断依据**：旧正文 `p1/skills_sort_trending.json`（`code:400,message:"参数错误：sortBy 不支持（updated_at/downloads/stars/installs/score）"`）；旧场景 `s2c_trending_isolated`、`s2d_trending_from_stars`；报告 §3.2、§6.2；craft `skills-trending`、`skills-sort-newest` 轮廓。
- **置信度**：高-直接观察
- **后续验证方向**：收藏量/安装量排序实测；排序枚举与前端标签的映射对照。
- **最小权限或资料**：游客态列表交互记录。

### BL-003 ｜ 内容浏览/列表排序：trending/newest 入口与排序映射
- **结论或问题**：「近期飙升」等前端入口未把 `trending` 透传给列表排序枚举；其数据来源形态需推断。
- **分类**：B
- **判断依据**：旧 `p1_rerun/showcase_trending.json`（`section:"trending"` 独立清单结构）；n1 `observed_requests` 记录 `GET /api/v1/showcase/trending` 200；报告 §3.2、§6.2。
- **置信度**：中
- **推断链**：推断链——存在独立 `/api/v1/showcase/trending` 200 响应与 `section:trending` 结构，说明飙升入口有独立展示数据通道。
- **替代解释**：替代解释——该独立清单可能为历史/灰度展示位，前端「近期飙升」标签仍归默认/score 请求；本轮未完成入口点击链路，两种形态无法区分。
- **后续验证方向**：trending 入口点击后命中的接口；是否为独立聚合展示接口。
- **最小权限或资料**：游客态列表交互记录；前端排序映射配置（bundle 线索 `bundle_sort_mapping.txt`，未独立复核）。

### BL-004 ｜ 内容浏览/搜索：关键词搜索路径与命中
- **结论或问题**：旧证据可确认存在关键词搜索路径，`keyword=Excel` 命中 `kunlungrowth/excel` 等条目。
- **分类**：A
- **判断依据**：旧正文 `p1/skills_excel.json`（`skills[]`、`total`）；旧场景 `s2b_skills_search`；报告 §3.2、§4.3 搜索行；本轮 `n12_*` 未重跑搜索。
- **置信度**：高-直接观察
- **后续验证方向**：多关键词/空关键词/特殊字符搜索行为；搜索结果分页与排序。
- **最小权限或资料**：游客态搜索多次查询记录。

### BL-005 ｜ 内容浏览/搜索：搜索匹配字段与召回范围
- **结论或问题**：搜索匹配字段（标题/描述/标签/命名空间）、相关度排序与召回范围本轮未取得证据，无法判断。
- **分类**：C
- **判断依据**：本轮无搜索请求正文留存；报告 §3.2 限制条件；证据索引 §5 无搜索字段级 body。
- **置信度**：不适用
- **缺失证据**：缺本轮搜索请求/响应正文；未观察到按字段高亮或相关度排序结构，无法判断匹配与召回逻辑。
- **后续验证方向**：搜索字段高亮、过滤、相关度排序响应结构复核。
- **最小权限或资料**：游客态搜索记录。

### BL-006 ｜ 技能详情：详情页多子段公开读取
- **结论或问题**：公开页面与请求可确认详情页独立读取评测、文件树、签名、用量预估、推荐、参赛状态等子段；页面信息由这些子段组合呈现。
- **分类**：A
- **判断依据**：REA `n13_detail_segments` 11 条请求；正文 `..._evaluation_namespace.json`、`..._files_version_namespace.json`、`..._signature_namespace.json`、`..._token_usage_namespace.json`、`..._recommendations_pageSize_namespace.json`、`..._joined.json`；报告 §3.3、§4.3 详情行。
- **置信度**：高-直接观察
- **后续验证方向**：子段缺失/失败时页面降级行为；是否存在详情聚合接口。
- **最小权限或资料**：游客态详情加载网络记录；接口响应结构对照。

### BL-007 ｜ 技能详情：详情聚合方式
- **结论或问题**：详情子段的装配方式（前端并发拼装或后端聚合网关）需推断，公开证据不能区分。
- **分类**：B
- **判断依据**：n13 观察到多个独立端点响应；报告 §3.3 子段清单。
- **置信度**：中
- **推断链**：推断链——多个子段各自独立返回结构，页面可能由前端并发请求后拼装。
- **替代解释**：替代解释——后端存在详情聚合网关，按技能一次装配后下发；本轮观察到的是多个独立端点，未见聚合网关响应，两种装配方式无法区分。
- **后续验证方向**：子段并发依赖关系；是否存在一次装配的聚合响应。
- **最小权限或资料**：游客态详情加载时序记录。

### BL-008 ｜ 文件与版本：文件树按版本与命名空间列出
- **结论或问题**：公开响应可确认文件树按 `version + namespace` 返回文件清单，条目含 `path / sha256 / size`，并给出版本号与计数。
- **分类**：A
- **判断依据**：正文 `n13_detail_segments__..._files_version_namespace.json`（count=4）；旧 `p1/files.json`；旧场景 `s3b_detail_filetree`；报告 §3.4。
- **置信度**：高-直接观察
- **后续验证方向**：目录展开/折叠、非 Markdown 文件预览、下载与哈希校验展示。
- **最小权限或资料**：游客态文件树与单文件预览记录。

### BL-009 ｜ 文件与版本：版本时间线
- **结论或问题**：公开响应可确认一个技能存在多个历史版本，条目含 `version / changelog / createdAt / versionId / securityReports`；旧证据 DOM 时间线圆点计数与版本数一致。
- **分类**：A
- **判断依据**：旧 `p1/versions.json`、`p1_rerun/versions.json`（namespace/slug/source/versions[]）；旧场景 `s3_detail_tabs`、`s9b_versions_click`；报告 §3.6。
- **置信度**：高-直接观察
- **后续验证方向**：点选历史版本后文件树/正文是否联动切换；旧版本下载包入口。
- **最小权限或资料**：游客态版本切换交互记录。

### BL-010 ｜ 文件与版本：单文件 302 跳转获取
- **结论或问题**：公开请求可确认单文件接口返回 302 跳转，跟随请求后正文渲染进 Markdown 主体；旧证据跟随正文已落盘。
- **分类**：A
- **判断依据**：REA `n13` 请求 `.../file?path=SKILL.md&version=3.0.4&namespace=zcwl`（302）；旧 `p1/file_skill_md.json`、`p1/file_skill_md_followed.txt`；报告 §3.3 异常点、§3.4。
- **置信度**：高-直接观察
- **后续验证方向**：其他文件类型（脚本/参考文档）跟随链路；下载 URL 是否带时效签名。
- **最小权限或资料**：游客态文件请求响应头与跳转链记录。

### BL-011 ｜ 文件与版本：桶目录/ACL/签名有效期/内部存储架构
- **结论或问题**：COS 主机与 302→200 跳转链可见（见 SD-03）；但桶目录结构、对象级 ACL、签名 URL 有效期、生命周期规则与内部存储架构无法判断。
- **分类**：C
- **判断依据**：报告 §3.4 限制条件；留存证据仅有主机名、资源类型与响应头名；`header_values:false`；无存储配置类正文。
- **置信度**：不适用
- **缺失证据**：缺桶策略/目录/生命周期配置与签名有效期证据；主机名与跳转链不足以判断内部存储架构。
- **后续验证方向**：桶目录与对象清单；签名 URL 有效期；存储生命周期规则；内部存储架构线索（授权后）。
- **最小权限或资料**：游客态请求响应头记录；授权环境内桶策略只读导出。

### BL-012 ｜ 文件与版本：内容签名字段可见
- **结论或问题**：公开响应可确认存在开放签名接口，返回 `content_hash / hash_version / key_id / payload / signature / signed / signed_at` 七字段；详情侧栏可见「内容指纹/签名」标识。
- **分类**：A
- **判断依据**：正文 `n13_detail_segments__..._signat_namespace.json`；文档示例 `n14c_docs_signature__..._getnote_versions_1_5_7_signature.json`；旧 `p1/signature.json`；报告 §3.3、§3.7 验签行。
- **置信度**：高-直接观察
- **后续验证方向**：签名与版本对应关系；公钥获取入口。
- **最小权限或资料**：公开验签文档；受控终端环境（不执行越权操作）。

### BL-013 ｜ 文件与版本：服务端签名生成推断
- **结论或问题**：签名由服务端按内容哈希与密钥生成、用于发布内容完整性核验，属推断；本轮未实际执行验签命令。
- **分类**：B
- **判断依据**：签名字段结构与文档四步描述（取版本签名 → 取平台公钥 → 验签 → 指纹比对）；报告 §3.7。
- **置信度**：低
- **推断链**：推断链——响应回带内容哈希、签名、key_id 与签署时间，符合服务端签名快照形态。
- **替代解释**：替代解释——字段仅为发布时记录的离线签名快照，验签由客户端/独立工具完成；密钥分发与校验流程无法判断。
- **后续验证方向**：受控环境复核签名生成对应关系与公钥分发。
- **最小权限或资料**：公开验签文档；受控验签环境。

### BL-014 ｜ 文件与版本：公钥分发与密钥管理
- **结论或问题**：公钥获取入口未单独核验；签名算法实现、密钥轮换与验签流程在公开证据中无法确认。
- **分类**：C
- **判断依据**：报告 §3.7 待确认项；无公钥端点或密钥管理正文。
- **置信度**：不适用
- **缺失证据**：缺公钥获取响应与密钥策略证据；未执行验签命令，无法判断校验链路。
- **后续验证方向**：公钥分发端点；密钥轮换策略；多版本签名对应关系。
- **最小权限或资料**：验签实现说明、公钥分发端点文档（授权后）。

### BL-015 ｜ 评论：评论树形结构与排序
- **结论或问题**：公开响应可确认评论为树形结构（`parentId / rootId / replyToUserId / replyToUserName / replies{total,preview}`），支持 `hot` 与 `new` 两种排序，返回 `total / items / nextCursor`。
- **分类**：A
- **判断依据**：旧 `p1/comments_hot.json`、`p1/comments_new.json`、`p1_rerun/comments_hot.json`；旧场景 `s9_comments_latest`；本轮 craft `detail-comments-newest` 轮廓；报告 §3.5、§4.3 评论行。
- **置信度**：高-直接观察
- **后续验证方向**：回复展开/发表、点赞、nextCursor 翻页、图片上传。
- **最小权限或资料**：游客态评论只读记录；写评论需登录后确认。

### BL-016 ｜ 评论：评论状态字段样本
- **结论或问题**：公开响应可确认评论带 `status=visible`、`auditStatus=passed`、`likeCount / liked / replyCount` 等状态字段（样本取值）。
- **分类**：A
- **判断依据**：旧 `p1/comments_hot.json` 条目字段；报告 §3.5 异常点；旧 craft `guest-comment-login` 登录拦截轮廓。
- **置信度**：高-直接观察
- **后续验证方向**：不同审核状态样本；评论提交后的状态回写（登录后）。
- **最小权限或资料**：游客态只读样本。

### BL-017 ｜ 评论：评论审核状态机
- **结论或问题**：pending/rejected 等其他审核状态样本、审核动作回写接口、审核规则与人工/自动分流均未观察到，无法判断。
- **分类**：C
- **判断依据**：报告 §3.5 限制条件；证据索引 §5 仅单状态样本 body。
- **置信度**：不适用
- **缺失证据**：缺其他审核状态样本与审核回写接口证据；无法判断状态机与审核主体。
- **后续验证方向**：审核状态枚举全集；回写接口；审核分流规则。
- **最小权限或资料**：需用户手动登录并明确确认评论相关范围。

### BL-018 ｜ 评测：评测五维结构可见
- **结论或问题**：公开响应可确认评测按五维返回：Trust 信任 / Reliability 可靠性 / Adaptability 适用性 / Convention 规范性 / Effectiveness 有效性；`dimensions.<维度键>` 根下含 `items{<子项键>: {score（数值，样本含小数）, reason, userReason}}`、`reason`、`userReason`（`score` 位于 `items.<子项键>.score`，`reason/userReason` 挂在维度根而非每个子项条目）；另有 `summary / userSummary / createdAt / updatedAt / skillId / versionId`。
- **分类**：A
- **判断依据**：旧 `p1/evaluation.json`；本轮 `n13_detail_segments__..._evaluation_namespace.json`；旧场景 `s3_detail_tabs`、旧 craft `detail-evaluation`；报告 §3.7。
- **置信度**：高-直接观察
- **后续验证方向**：评分更新时间口径；用户评价展示逻辑；雷达图数值与接口逐项对齐。
- **最小权限或资料**：游客态评测接口多版本对照。

### BL-019 ｜ 评测：评测生成与更新机制
- **结论或问题**：评测提交/重算触发、维度子键与分值计算来源未观察到，无法判断评测为定时任务、发布时计算还是用户反馈聚合。
- **分类**：C
- **判断依据**：报告 §3.7 限制条件；无评测任务类事件记录。
- **置信度**：不适用
- **缺失证据**：缺评测提交/重算触发证据；无索引/任务类接口记录。
- **后续验证方向**：评测历史版本；维度子键全集；更新触发事件。
- **最小权限或资料**：评测生成与更新流程说明（授权后）。

### BL-020 ｜ 插件/MCP：上游同步痕迹字段可见
- **结论或问题**：公开响应可确认插件条目携带 GitHub 上游字段（`githubId / fullName / defaultBranch / headSha / githubCreatedAt / githubUpdatedAt / lastSyncedAt / forks`）；MCP 条目携带 `sourceUrl / repoUrl / publisher / publisherType`。
- **分类**：A
- **判断依据**：旧 `p1/plugins_list.json`、`p1/plugin_detail.json`、`p1/mcp_list.json`、`p1/mcp_detail.json`；旧场景 `s6_plugins / s11_plugin_detail / s6_mcp / s10_mcp_detail`；报告 §3.8、§3.9。
- **置信度**：高-直接观察
- **后续验证方向**：`lastSyncedAt` 是否随上游更新变化；README 跟随正文与上游版本一致性。
- **最小权限或资料**：游客态插件/MCP 列表与详情多次对照。

### BL-021 ｜ 插件/MCP：上游同步机制推断
- **结论或问题**：存在从 GitHub 等上游仓库同步清单与 README 的流程属推断，`lastSyncedAt` 为同步痕迹线索。
- **分类**：B
- **判断依据**：上游字段与 `lastSyncedAt` 时间字段；报告 §3.8、§3.9。
- **置信度**：中
- **推断链**：推断链——条目回带上游仓库标识、分支、headSha 与最近同步时间，符合平台主动拉取同步的字段形态。
- **替代解释**：替代解释——上游字段为发布者手工登记的引用元数据，不代表平台主动拉取；本轮未观察到同步任务或拉取接口，两种可能无法区分。
- **后续验证方向**：同步触发事件与频率；README 与上游一致性复核。
- **最小权限或资料**：游客态多次对照样本。

### BL-022 ｜ 插件/MCP：上下架状态字段可见
- **结论或问题**：公开响应可确认插件/MCP 条目携带 `banned`、`contentAuditStatus`（插件）、`status`（MCP）等状态字段。
- **分类**：A
- **判断依据**：旧 `p1/plugin_detail.json`、`p1/mcp_list.json` 条目字段；报告 §3.8、§3.9。
- **置信度**：高-直接观察
- **后续验证方向**：不同状态条目样本；状态变更触发链路（多为登录/管理态）。
- **最小权限或资料**：游客态公开样本；管理态需另行授权，本轮不进入。

### BL-023 ｜ 插件/MCP：审核策略与状态枚举
- **结论或问题**：非默认状态样本、审核后台或状态变更接口未观察到，状态枚举全集、审核主体与下架触发条件无法判断。
- **分类**：C
- **判断依据**：报告 §3.8、§3.9 限制条件；无管理态证据。
- **置信度**：不适用
- **缺失证据**：缺非默认状态样本与状态变更接口证据。
- **后续验证方向**：状态枚举全集；下架触发条件；审核主体。
- **最小权限或资料**：管理态需另行授权；本轮不进入。

### BL-024 ｜ 专家包：成员关联与发布状态可见
- **结论或问题**：公开响应可确认专家包（skillset）详情含 `skillSlugs` 与 `skills[]{slug, namespace}` 成员关联，以及 `published` 发布状态、`scene / subScene / scope` 分组字段。
- **分类**：A
- **判断依据**：旧 `p1/skillset_detail.json`（id/slug/displayName/scene/subScene/scope/content/published/skillSlugs/skills/createdAt/updatedAt）；旧 `p1/skillsets.json`（skillSets[]+total=54）；旧场景 `s6_skillspackage / s12_skillspackage_detail`、旧 craft `expert-packages / expert-package-detail / expert-package-skills`；报告 §3.11。
- **置信度**：高-直接观察
- **后续验证方向**：包分类 Tab、搜索过滤、成员跳转、包内步骤编排字段。
- **最小权限或资料**：游客态专家包列表/详情记录。

### BL-025 ｜ 专家包：遗留 packages 端点归属
- **结论或问题**：旧证据存在另一组 `packages[]{packageId,name,description,logoUrl,targetClients,latestVersion,publishedAt}`（total=2）结构，与 skillsets 结构不同；其业务归属本轮未复核，无法判断。
- **分类**：C
- **判断依据**：旧 `p1/expert_packages.json`；遗留映射 `legacy-evidence-map.json` 专家包模块；报告 §3.11 异常点。
- **置信度**：不适用
- **缺失证据**：无本轮该端点请求/响应；未观察到前端入口调用该端点，无法判断其为旧版专家包、独立客户端包还是废弃接口。
- **后续验证方向**：端点可达性与入口来源；与 skillsets 的关系。
- **最小权限或资料**：游客态网络记录；接口归属说明资料。

### BL-026 ｜ 登录：游客鉴权边界
- **结论或问题**：公开请求可确认游客访问受保护接口时返回 401 `{"error":"unauthorized"}`；登录态通过 `GET /api/v1/auth/me` 判定。
- **分类**：A
- **判断依据**：正文 `n7b_soul_test__api_v1_auth_me.json`、`n11_hermes__..._auth_me.json`；旧 `p1/auth_me.json`；REA `n7b/n7c/n11`；craft 多场景 401 轮廓（`team-skills-gate`、`contest-home` 等）；报告 §3.12、§2.5、§6.4。
- **置信度**：高-直接观察
- **后续验证方向**：登录后 `auth/me` 返回结构与会话保持方式。
- **最小权限或资料**：需用户手动登录并明确确认范围；本轮不索要凭据、不完成扫码。

### BL-027 ｜ 登录：微信扫码登录轮廓
- **结论或问题**：公开请求可确认触发登录时请求 `wechat/qrcode` 取得 `{authUrl, state}`，页面内嵌微信 `qrconnect` 文档；回调路径出现在跳转 URL 中（一次性 `state/ts` 已脱敏）。
- **分类**：A
- **判断依据**：正文 `n7b_soul_test__api_v1_auth_wechat_qrcode.json`；REA `n7b_soul_test`；旧场景 `s7_login`；报告 §3.12、§6.4 登录协作表。
- **置信度**：高-直接观察
- **后续验证方向**：微信回调后会话结构；其他登录方式入口与流程（登录后确认）。
- **最小权限或资料**：需用户手动登录并明确确认范围；认证凭据不记录。

### BL-028 ｜ 登录：会话建立与其他登录方式
- **结论或问题**：未完成扫码与回调；会话 Cookie/Token 下发、用户信息拉取、回跳落地均未观察。手机验证码、团队登录、GitHub OAuth、实名流程均未实测。
- **分类**：C
- **判断依据**：报告 §3.12 限制条件；bundle 路径字符串线索（见 EX-04）未形成 live 事件。
- **置信度**：不适用
- **缺失证据**：缺回调请求/响应与会话存储证据；bundle 路径不等于已上线流程。
- **后续验证方向**：回调后会话结构；其他登录方式可用性。
- **最小权限或资料**：需用户手动登录并明确确认范围；认证凭据不记录。

### BL-029 ｜ 发布审核：发布路由登录拦截
- **结论或问题**：公开页面可确认游客直开发布页时同页渲染「需要登录才能访问」拦截块，无发布业务接口请求。
- **分类**：A
- **判断依据**：旧场景 `s5_publish_guard`、旧 craft `guest-publish-gate`；报告 §3.13、§6.4；矩阵 `dashboard/publish` 行。
- **置信度**：高-直接观察
- **后续验证方向**：发布表单字段与提交接口；审核状态枚举；CLI/Agent 替代发布路径（文档线索）。
- **最小权限或资料**：需用户手动登录并明确确认发布相关范围；本轮不发布任何内容。

### BL-030 ｜ 发布审核：发布提交与审核链路
- **结论或问题**：发布表单、提交接口、审核状态链路本轮未进入；`pending_review` 等审核状态仅为旧 bundle/文档线索，未获公开响应证实，发布字段、审核流转与 Pay Skill 上架流程无法判断。
- **分类**：C
- **判断依据**：报告 §3.13 待确认项；无发布请求体或状态回写记录。
- **置信度**：不适用
- **缺失证据**：缺发布请求体、草稿/提交/状态回写记录；bundle 线索未独立复核，不能作为后端事实。
- **后续验证方向**：发布字段、提交接口、审核状态枚举；上架流程。
- **最小权限或资料**：需用户手动登录并明确确认发布相关范围。

### BL-031 ｜ 企业：企业主页三段与只读关注字段
- **结论或问题**：公开响应可确认企业主页聚合企业资料、发布者档案、成员技能三段；资料含 `followed / followersCount` 关注字段（只读出现，未执行关注写操作）。
- **分类**：A
- **判断依据**：正文 `n5_enterprise_detail__api_v1_enterprises_org_2orcbd4z.json`（13 字段）、`..._publisher_profiles.json`（items[1],total=1）、`..._skills_sort_page_pageSize.json`；REA `n5_enterprise_detail`；craft `enterprise-detail`；报告 §3.14、§4.3 企业详情行。
- **置信度**：高-直接观察
- **后续验证方向**：关注写回（登录后）；其他企业样本字段差异；成员技能翻页筛选。
- **最小权限或资料**：游客态详情记录；写操作需登录后确认。

### BL-032 ｜ 企业：关注写操作与通知链路
- **结论或问题**：未观察到关注/取关请求；关注关系存储、粉丝计数更新时机与通知机制无法判断。
- **分类**：C
- **判断依据**：报告 §3.14 限制条件；无写类事件。
- **置信度**：不适用
- **缺失证据**：缺关注/取关请求与计数更新事件证据。
- **后续验证方向**：关注写回接口；计数更新时机；通知机制。
- **最小权限或资料**：写操作需登录后确认。

### BL-033 ｜ 企业专区：专区三段数据可见
- **结论或问题**：公开页面与响应可确认企业专区并行读取精选企业、最新入驻、热门技能、行业标签与企业列表；行业标签条目含 `tagKey / displayNameZh / displayNameEn / sortOrder`。featured items[5] total=7、hot-skills total=89002、industry-tags items[12]、列表 items[18] total=2205。
- **分类**：A
- **判断依据**：REA `n4_enterprise_zone` 正文 `..._enterprises_featured_pageSize.json`、`..._hot_skills_pageSize.json`、`..._industry_tags.json`、`..._enterprises_sort_page_pageSize.json`；craft `enterprise-zone-list`；报告 §3.14、§6.3。
- **置信度**：高-直接观察
- **后续验证方向**：latest 接口重跑；标签筛选与列表分页/排序；入驻申请链路。
- **最小权限或资料**：游客态专区网络记录；入驻表单属登录/业务流程。

### BL-034 ｜ 企业专区：latest 子段与标签映射
- **结论或问题**：`latest?pageSize=6` 在观察窗内 request-unfinished，无状态码与正文；行业标签筛选、排序、分页交互未操作，标签到企业的映射规则与列表排序权重无法判断。
- **分类**：C
- **判断依据**：报告 §3.14、§6.3 未完成登记；证据索引 §5 无 latest 正文。
- **置信度**：不适用
- **缺失证据**：缺 latest 成功响应与标签筛选交互证据。
- **后续验证方向**：latest 重跑；标签筛选映射；排序权重。
- **最小权限或资料**：游客态专区记录。

### BL-035 ｜ SkillPay：招商落地页与付费分类复用
- **结论或问题**：公开页面可确认 `/skillpay` 为招商/说明落地页；付费技能复用全部技能框架，分类键 `pay-skill` 来自全局分类首项。
- **分类**：A
- **判断依据**：REA `n6_skillpay`（仅导航级 auth/me、categories、/api/skills）；craft `skillpay-landing`、`skillpay-pay-skill-list`；旧 `p1/categories.json` 首项 key=`pay-skill`；报告 §3.15、§4.3 SkillPay 两行。
- **置信度**：高-直接观察
- **后续验证方向**：Pay Skill 列表筛选字段；商户绑定与成交链路；渠道（登录/业务写范围）。
- **最小权限或资料**：游客态落地页与列表轮廓；卖家视角需登录后确认。

### BL-036 ｜ SkillPay：定价/成交/商户链路
- **结论或问题**：无价格、调用量、购买按钮、商户号、成交记录类响应；未进入支付/商户入驻流程；计费维度、渠道与结算方式无法判断。卡片调用量/收益为页面自标示例，不能当作真实业务基线。
- **分类**：C
- **判断依据**：报告 §3.15 限制条件；证据索引 §5 无价格/订单类 body；bundle `precheck-alipay` 路径仅为线索（见 EX-12 同类口径）。
- **置信度**：不适用
- **缺失证据**：缺订单/支付/商户/成交接口轮廓；bundle 字符串不等于已上线能力。
- **后续验证方向**：下单与成交链路；商户入驻；结算方式。
- **最小权限或资料**：卖家/买家视角需登录后确认；本轮不接触支付。

### BL-037 ｜ SOUL/大赛/LoopForge/活动/Hermes：已观察边界信号汇总
- **结论或问题**：公开观察到的边界信号：SOUL 人格卡片网格与两个子路由入口可见；大赛赛季制三页公开数据可读；LoopForge 仅桌面「开源」下拉观察到外链；活动专区精选经 batch 批量取技能；618/gaokao/miniprogram 仅 craft 轮廓渲染、REA 仅 CSR 壳；Hermes 活动路径含日期段 `20260415`，`combinations` 接口游客 401；`/hermes` 标题为「AI 搭子 - SkillHub」，不是 LoopForge。
- **分类**：A
- **判断依据**：REA `n7_soul / n7b_soul_test / n7c_soul_install / n8_contest / n9_contest_skills / n10_contest_winners / n11_hermes / n15_area_featured`；craft `soul-square / soul-persona-detail / contest-home / contest-skills / contest-winners / loopforge-discovery / areas-featured / areas-618 / areas-gaokao / areas-miniprogram / hermes-page / team-skills-gate`；报告 §3.16、§3.17、§3.18、§3.14 活动行、§6.3。
- **置信度**：高-直接观察
- **后续验证方向**：见各模块待确认项；登录后流程需用户手动登录并明确确认范围。
- **最小权限或资料**：游客态公开页面与轮廓；隐藏路由或登录后入口不在本轮范围。

### BL-038 ｜ SOUL/大赛/LoopForge/活动/Hermes：各模块内部业务未知项
- **结论或问题**：SOUL persona 接口与文案来源、大赛报名/投稿/投票/我的作品、LoopForge 站内入口与业务、活动专区换期/下线规则与三专区条目字段、Hermes 组合结果与活动有效期，均无法判断。
- **分类**：C
- **判断依据**：报告 §3.16、§3.18、§3.14 活动行、§6.3；证据索引 §3 对应 craft 轮廓无正文。
- **置信度**：不适用
- **缺失证据**：缺 persona 列表/详情接口响应；缺 LoopForge 站内页面/接口证据；缺活动专区字段级正文；缺 Hermes 登录后成功响应。
- **后续验证方向**：persona 数据来源接口；大赛写操作；LoopForge 站内入口；活动字段级复核；Hermes 组合结果。
- **最小权限或资料**：登录后流程需用户手动登录并明确确认范围。

## 4. 接口—数据流清单（IF）

### IF-001 ｜ 内容浏览/技能列表：技能列表读取接口
- **结论或问题**：技能列表是常规浏览/搜索/筛选/排序的统一公开读取入口，返回包装结构与技能条目字段。
- **分类**：A
- **判断依据**：REA `n12_skills_list` 正文 `..._api_skills_page_pageSize_sortBy_order.json`（total=236303）；`n0/n1/n2` 榜单正文；旧 `p1/skills_*.json`；报告 §3.2、§4.3。
- **置信度**：高-直接观察
- **入口/方法/路径**：首页榜单与 `/skills` 列表；`GET /api/skills`。
- **公开参数**：`page`、`pageSize`、`sortBy`、`order`、`source`、`keyword`、`category`（keyword 见旧搜索证据，category 见 craft 付费列表轮廓）。
- **响应字段**：包装 `{code, data:{skills[], total}, message}`；条目含 `category, downloads, installs, stars, description, description_zh, iconUrl, homepage, namespace, slug, claim_state, claimable, claimed_user_handle, isServiceized, labels, created_at, last_synced_at`（旧 `p1/skills_excel.json` 条目）。
- **分页/筛选/排序**：`page/pageSize`；排序枚举见 BL-002；来源筛选 `source=community|enterprise`；分类 `category=pay-skill` 等。
- **鉴权/错误状态码**：游客可读；非法 `sortBy` 返回 400（旧 `p1/skills_sort_trending.json`）。
- **数据流**：页面列表请求 → `/api/skills` → 技能检索结果；图标/首页链接指向公开静态资源或技能详情。检索后端实现不可见。
- **后续验证方向**：翻页/懒加载下一页参数；来源与分类组合筛选；搜索匹配范围。
- **最小权限或资料**：游客态列表网络记录。

### IF-002 ｜ 内容浏览/技能列表：检索后端实现
- **结论或问题**：底层搜索引擎、分词、权重、索引结构与新鲜度无法从公开参数判断。
- **分类**：C
- **判断依据**：报告 §3.2 限制条件；无索引/检索实现类证据。
- **置信度**：不适用
- **缺失证据**：缺索引结构、分词与权重实现证据；仅见请求参数与响应条目。
- **后续验证方向**：检索后端、排序权重与索引更新时机。
- **最小权限或资料**：检索接口参数与排序规则说明（授权后）。

### IF-003 ｜ 内容浏览/分类：全局分类接口
- **结论或问题**：全局分类接口为列表/筛选控件提供分类清单，条目含层级、名称与排序/启用状态。
- **分类**：A
- **判断依据**：旧 `p1/categories.json`；本轮 `n12/n4/n5/n6/n7/n8/n9/n10/n11/n13/n14a/b/c/n15` 多场景同接口正文；报告 §3.2。
- **置信度**：高-直接观察
- **入口/方法/路径**：列表/筛选下拉；`GET /api/v1/categories`。
- **公开参数**：无公开业务参数。
- **响应字段**：`{count, items[]}`；条目 `key, level, version, name, nameEn, sortOrder, active`（首项 `key=pay-skill`）。
- **分页/筛选/排序**：未观察到分页；`sortOrder` 控制展示顺序。
- **鉴权/错误状态码**：游客可读；错误码未观察。
- **数据流**：前端筛选控件 → 分类清单 → 列表筛选参数回填。
- **后续验证方向**：分类层级（`level`）与父子关系；`active=false` 分类是否前端隐藏。
- **最小权限或资料**：游客态分类响应对照。

### IF-004 ｜ 技能详情/评测：详情评测子段
- **结论或问题**：详情评测子段独立返回五维评测结构，供雷达图与摘要渲染。
- **分类**：A
- **判断依据**：`n13_detail_segments__..._evaluation_namespace.json`；旧 `p1/evaluation.json`；报告 §3.7。
- **置信度**：高-直接观察
- **入口/方法/路径**：详情评测 Tab；`GET /api/v1/skills/{slug}/evaluation?namespace={ns}`。
- **公开参数**：`namespace`；`skillId/versionId` 由响应回带。
- **响应字段**：`createdAt, dimensions, skillId, summary, updatedAt, userSummary, versionId`；`dimensions.<维度键>{items{<子项键>: {score, reason, userReason}}, reason, userReason}`，`score` 位于 `items.<子项键>.score`，`reason/userReason` 挂在维度根。
- **分页/筛选/排序**：无子分页。
- **鉴权/错误状态码**：游客可读；错误码未观察。
- **数据流**：详情页 → 评测子段 → 雷达图/摘要渲染。
- **后续验证方向**：维度子键完整枚举；评测与版本绑定关系。
- **最小权限或资料**：游客态详情记录。

### IF-005 ｜ 技能详情/文件树：技能文件树
- **结论或问题**：文件树按版本与命名空间返回文件清单及哈希、大小。
- **分类**：A
- **判断依据**：`n13_detail_segments__..._files_version_namespace.json`；旧 `p1/files.json`；报告 §3.4。
- **置信度**：高-直接观察
- **入口/方法/路径**：详情文件 Tab；`GET /api/v1/skills/{slug}/files?version={v}&namespace={ns}`。
- **公开参数**：`version`、`namespace`。
- **响应字段**：`count, files[]{path, sha256, size}, namespace, version`。
- **分页/筛选/排序**：未观察到目录级分页。
- **鉴权/错误状态码**：游客可读。
- **数据流**：文件树控件 → 清单 → 单文件接口。
- **后续验证方向**：目录展开、文件类型支持范围。
- **最小权限或资料**：游客态文件树记录。

### IF-006 ｜ 技能详情/文件树：单文件内容 302 链路
- **结论或问题**：单文件内容经 302 跳转跟随获取；文件清单接口返回 `count` 与 `files[]{path,sha256,size}`。
- **分类**：A
- **判断依据**：n13 事件 302→200；body `n13_detail_segments__..._files_version_namespace.json`；旧 `p1/file_skill_md.json`、`p1/file_skill_md_followed.txt`；报告 §3.3、§3.4。
- **置信度**：高-直接观察
- **入口/方法/路径**：文件树条目；`GET /api/v1/skills/{slug}/file?path={p}&version={v}&namespace={ns}`。
- **公开参数**：`path`、`version`、`namespace`。
- **响应字段**：302 跳转；跟随正文为文件内容（旧 `p1/file_skill_md_followed.txt`）。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：302（跳转）；未观察到 401/404 样本。
- **数据流**：文件树 → 单文件接口 302 → 静态资源跟随 → Markdown 渲染。
- **后续验证方向**：跳转响应头缓存/签名字段；非文本文件预览。
- **最小权限或资料**：游客态请求与响应头记录。

### IF-007 ｜ 技能详情/文件树：桶目录/ACL/签名有效期/内部存储架构
- **结论或问题**：COS 主机与 302→200 跳转链可见（见 SD-03）；桶目录结构、对象级 ACL、签名 URL 有效期、生命周期规则与内部存储架构无法判断。
- **分类**：C
- **判断依据**：报告 §3.4 限制条件；留存证据仅有主机名、资源类型与响应头名；`header_values:false`；无存储配置证据。
- **置信度**：不适用
- **缺失证据**：缺桶策略/目录/生命周期配置与签名有效期证据；主机名与跳转链不足以判断内部存储架构。
- **后续验证方向**：桶目录与对象清单；存储桶策略；签名 URL 有效期；文件访问控制；生命周期规则。
- **最小权限或资料**：对象存储策略只读导出（授权环境）。

### IF-008 ｜ 技能详情/版本：版本历史
- **结论或问题**：版本历史返回多版本条目与变更日志、安全报告线索。
- **分类**：A
- **判断依据**：旧 `p1/versions.json`、`p1_rerun/versions.json`；报告 §3.6。
- **置信度**：高-直接观察
- **入口/方法/路径**：详情版本 Tab；`GET /api/v1/skills/{slug}/versions?namespace={ns}`。
- **公开参数**：`namespace`。
- **响应字段**：包装层 `namespace, slug, source, versions[]`；版本条目字段仅 `version, changelog, createdAt, versionId, securityReports`。`source` 属 versions 包装层（与 `namespace/slug` 同级），不属于版本条目字段。
- **分页/筛选/排序**：未观察到分页；按时间线返回。
- **鉴权/错误状态码**：游客可读。
- **数据流**：版本 Tab → 时间线；版本选择联动文件树/签名（联动交互未验证，见 BL-009）。
- **后续验证方向**：版本点选联动；旧版本下载入口。
- **最小权限或资料**：游客态版本记录。

### IF-009 ｜ 技能详情/签名：开放内容签名接口
- **结论或问题**：开放签名接口按技能与版本返回签名快照七字段。
- **分类**：A
- **判断依据**：`n13_detail_segments__..._signature_namespace.json`；`n14c_docs_signature__..._getnote_versions_1_5_7_signature.json`；旧 `p1/signature.json`；报告 §3.7、验签文档行。
- **置信度**：高-直接观察
- **入口/方法/路径**：详情「使用说明」链接与验签文档示例；`GET /api/v1/open/skills/{slug}/versions/{version}/signature?namespace={ns}`。
- **公开参数**：路径 `slug/version`；查询 `namespace`。
- **响应字段**：`content_hash, hash_version, key_id, payload, signature, signed, signed_at`。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读（open 前缀）；文档示例固定技能 `getnote@1.5.7` 亦 200。
- **数据流**：详情/文档 → 签名快照 → 客户端/工具核验（核验链路未执行）。
- **后续验证方向**：公钥获取入口；多版本签名对应关系。
- **最小权限或资料**：公开文档与受控验签环境。

### IF-010 ｜ 技能详情/签名：签名密钥与验签细节
- **结论或问题**：公钥端点、密钥轮换、算法实现与验签流程未在公开证据中确认，无法判断。
- **分类**：C
- **判断依据**：报告 §3.7 待确认项；无公钥响应。
- **置信度**：不适用
- **缺失证据**：缺公钥获取响应与密钥策略证据。
- **后续验证方向**：公钥分发、签名校验链路、密钥轮换策略。
- **最小权限或资料**：验签实现说明、公钥分发端点文档（授权后）。

### IF-011 ｜ 技能详情/用量：Token 用量预估
- **结论或问题**：用量预估接口返回 Token 可用性、估算口径与模型/查询类型回带值。
- **分类**：A
- **判断依据**：`n13_detail_segments__..._token_usage_namespace.json`；旧 `p1/token_usage.json`；报告 §3.3。
- **置信度**：高-直接观察
- **入口/方法/路径**：详情侧栏；`GET /api/v1/skills/{slug}/token-usage?namespace={ns}`。
- **公开参数**：`namespace`。
- **响应字段**：`available, found, estimated, model, requestId, queryType, updatedAt, usage{inputTokens, outputTokens, cachedInputTokens...}, referenceNote`。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读。
- **数据流**：详情侧栏 → 预估结果展示；`model`/`queryType` 为响应回带取值，不等于固定后端模型配置。
- **后续验证方向**：预估口径与刷新时机；缓存命中字段含义。
- **最小权限或资料**：游客态详情记录。

### IF-012 ｜ 技能详情/推荐：相关推荐首轮响应
- **结论或问题**：相关推荐接口返回条目列表与游标；首轮响应字段可见。
- **分类**：A
- **判断依据**：`n13_detail_segments__..._recommendations_pageSize_namespace.json`；旧 `p1/recommendations.json`；craft `detail-recommendations-refresh`；报告 §3.3、§6.3。
- **置信度**：高-直接观察
- **入口/方法/路径**：详情侧栏推荐；`GET /api/v1/skills/{slug}/recommendations?pageSize={n}&namespace={ns}`。
- **公开参数**：`pageSize`、`namespace`。
- **响应字段**：`hasMore, items[], namespace, nextCursor, slug, traceId`；条目 `category, displayName, downloads, homepage, iconUrl, namespace, ownerHandle, slug, stars, summary, summaryZh`。
- **分页/筛选/排序**：游标 `nextCursor`；`hasMore` 标记是否可继续。
- **鉴权/错误状态码**：游客可读。
- **数据流**：详情 → 推荐列表；「换一换」点击后第二次请求未捕获（报告 §6.3）。
- **后续验证方向**：换一换是否重新请求后端；游标翻页；推荐候选范围。
- **最小权限或资料**：游客态详情交互记录。

### IF-013 ｜ 技能详情/推荐：推荐算法与二次刷新
- **结论或问题**：推荐算法、候选范围与「换一换」二次刷新行为未捕获，无法判断。
- **分类**：C
- **判断依据**：报告 §3.3、§6.3；无二刷请求记录。
- **置信度**：不适用
- **缺失证据**：缺二次刷新请求与推荐策略证据。
- **后续验证方向**：二次刷新是否重新请求后端；推荐候选范围与排序。
- **最小权限或资料**：游客态详情交互记录。

### IF-014 ｜ 评论：评论列表只读结构
- **结论或问题**：评论列表支持热度/最新排序与树形回复结构；写评论受登录拦截。
- **分类**：A
- **判断依据**：旧 `p1/comments_hot.json`、`p1/comments_new.json`；报告 §3.5、§4.3。
- **置信度**：高-直接观察
- **入口/方法/路径**：详情评论 Tab；`GET /api/v1/skills/{slug}/comments?sort={hot|new}&offset={n}&limit={n}&namespace={ns}`。
- **公开参数**：`sort`、`offset`（hot）、`limit`、`namespace`；最新排序观察到 `limit` 而无 `offset`。
- **响应字段**：`total, items[], nextCursor`；条目 `id, skillId, parentId, rootId, userId, authorName, authorAvatar, replyToUserId, replyToUserName, content, imageUrls, status, auditStatus, replyCount, likeCount, liked, createdAt`；`replies{total,preview}`。
- **分页/筛选/排序**：`hot/new`；游标/偏移分页。
- **鉴权/错误状态码**：游客可读；发表评论触发登录（无 POST 记录）。
- **数据流**：评论 Tab → 树形列表；写评论 → 登录弹窗（写接口未观察）。
- **后续验证方向**：回复展开/翻页/点赞；评论提交体与状态回写。
- **最小权限或资料**：游客态只读；写操作需登录后确认。

### IF-015 ｜ 评论：评论写回与审核接口
- **结论或问题**：评论提交、回复展开、点赞、图片上传与审核回写接口未观察到，无法判断。
- **分类**：C
- **判断依据**：报告 §3.5 限制条件；无写类事件。
- **置信度**：不适用
- **缺失证据**：缺写请求体与回写响应证据。
- **后续验证方向**：写接口字段、幂等与状态回写。
- **最小权限或资料**：写操作需登录后确认。

### IF-016 ｜ 活动/专家包：技能批量读取接口
- **结论或问题**：批量接口按入参技能集合一次返回多条卡片数据与未命中标识；响应结构可见。
- **分类**：A
- **判断依据**：`n15_area_featured__api_v1_skills_batch.json`（count=10, missing=[]）；旧 `p1/skillset_detail.json` 成员关联；报告 §3.11、§3.14 活动行。
- **置信度**：高-直接观察
- **入口/方法/路径**：活动专区、专家包详情；`POST /api/v1/skills/batch`。
- **公开参数**：请求体本轮不落盘（`request_body:false`）；未取得字段清单。
- **响应字段**：`count, items[]{latestVersion{version,changelog,createdAt}, owner{displayName,handle,image}, securityReports{...}, skill{...}}, missing[]}`。
- **分页/筛选/排序**：未观察到分页；`missing[]` 返回未命中标识。
- **鉴权/错误状态码**：游客可读（公开批量读取语义，非发布/写入）。
- **数据流**：专区/包页 → 批量取技能卡片 → 列表渲染。
- **后续验证方向**：请求体字段（id/slug/namespace 集合形式）；批量上限与未命中处理。
- **最小权限或资料**：游客态批量请求记录（请求体按规范不落盘，需受控资料补全）。

### IF-017 ｜ 活动/专家包：批量请求体契约
- **结论或问题**：批量请求体字段、集合形式与规模上限未取得，无法判断。
- **分类**：C
- **判断依据**：采集配置 `request_body:false`；报告 §3.11/§3.14 限制条件。
- **置信度**：不适用
- **缺失证据**：缺请求体留存证据；无法判断入参集合形式。
- **后续验证方向**：请求体字段清单；批量上限与未命中策略。
- **最小权限或资料**：批量读取接口契约（授权后）。

### IF-018 ｜ 插件：插件列表
- **结论或问题**：插件列表返回分页条目与上游同步/审核状态字段。
- **分类**：A
- **判断依据**：旧 `p1/plugins_list.json`、`p1/plugins_categories.json`；REA `n0` 首页插件轮廓；craft `plugins-mobile-390`；报告 §3.8。
- **置信度**：高-直接观察
- **入口/方法/路径**：`/plugins`；`GET /api/v1/plugins?page={n}&page_size={n}&sort={stars}&scope={verified}`。
- **公开参数**：`page`、`page_size`、`sort`、`scope`。
- **响应字段**：`items[], page, pageSize, total`；条目 `githubId, fullName, defaultBranch, headSha, forks, lastSyncedAt, installability, banned, contentAuditStatus, categoryKey, avatarUrl, stars, topics...`。
- **分页/筛选/排序**：`page/page_size`；`sort=stars`；`scope=verified`。
- **鉴权/错误状态码**：游客可读。
- **数据流**：插件广场 → 列表卡片；详情跳转插件详情接口。
- **后续验证方向**：分类筛选交互；安装/下载按钮；分页参数。
- **最小权限或资料**：游客态插件列表记录。

### IF-019 ｜ 插件：插件分类
- **结论或问题**：插件分类为列表筛选提供分类清单。
- **分类**：A
- **判断依据**：旧 `p1/plugins_categories.json`；报告 §3.8。
- **置信度**：高-直接观察
- **入口/方法/路径**：插件广场筛选；`GET /api/v1/plugins/categories`。
- **公开参数**：未观察到公开参数。
- **响应字段**：旧证据保留分类清单（结构见旧 `p1/plugins_categories.json`）。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读。
- **数据流**：筛选控件 → 分类参数回填插件列表。
- **后续验证方向**：分类计数与标签关系。
- **最小权限或资料**：游客态分类响应。

### IF-020 ｜ 插件：插件详情与 README
- **结论或问题**：插件详情返回仓库元数据，README 经 302 跟随渲染。
- **分类**：A
- **判断依据**：旧 `p1/plugin_detail.json`、`p1/plugin_readme.json`、`p1/plugin_readme_followed.json`；报告 §3.8。
- **置信度**：高-直接观察
- **入口/方法/路径**：插件卡片；`GET /api/v1/plugins/{owner}/{slug}`；README `.../readme`（302 跟随）。
- **公开参数**：路径 `owner/slug`。
- **响应字段**：详情条目字段同插件列表；README 跟随正文（旧样本 33167B）。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读；readme 302 跟随。
- **数据流**：列表 → 详情 → README 静态资源跟随渲染。
- **后续验证方向**：README 与上游版本一致性；安装按钮行为。
- **最小权限或资料**：游客态详情记录。

### IF-021 ｜ MCP：MCP 服务列表
- **结论或问题**：MCP 服务列表返回分页条目与发布方、状态、标签字段。
- **分类**：A
- **判断依据**：旧 `p1/mcp_list.json`、`p1_rerun/mcp_list.json`；craft `mcp-mobile-390`（轮廓 27 个 MCP）；报告 §3.9。
- **置信度**：高-直接观察
- **入口/方法/路径**：`/mcp`；`GET /api/v1/mcp/servers?page={n}&pageSize={n}&sortBy={updated_at}&order={desc}`。
- **公开参数**：`page`、`pageSize`、`sortBy`、`order`。
- **响应字段**：`items[], page, pageSize, total`；条目 `banned, category, createdAt, iconUrl, name, nameEn, publisher, publisherType, slug, stats, status, summary, summaryZh, tags`。
- **分页/筛选/排序**：`page/pageSize`；`sortBy=updated_at&order=desc`。
- **鉴权/错误状态码**：游客可读。
- **数据流**：MCP 广场 → 服务卡片 → MCP 详情。
- **后续验证方向**：卡片完整字段；分类筛选与分页；安装命令复制/客户端选择。
- **最小权限或资料**：游客态 MCP 列表记录。

### IF-022 ｜ MCP：MCP 分类轮廓
- **结论或问题**：前端分类 chips 轮廓可见；12 类名称仅为 craft 前端 chips 轮廓，不是接口正文；分类响应字段结构未知，由 IF-023（C）承担。
- **分类**：A
- **判断依据**：旧 craft `mcp-list`；craft `mcp-mobile-390`；路径 `GET /api/v1/mcp/categories` 属旧证据线索（本轮未取得该接口响应正文）；报告 §3.9。
- **置信度**：高-直接观察
- **入口/方法/路径**：MCP 广场分类 chips；`GET /api/v1/mcp/categories`（路径属旧证据线索，本轮未实测）。
- **公开参数**：—。
- **响应字段**：craft 前端 chips 轮廓记录 12 类名称（全部/腾讯产品 MCP/搜索与信息检索/开发者工具/文档工具/支付与交易/数据库与文件/位置服务/内容抓取/浏览器自动化/社交媒体/设计与创意）；响应正文未保留，字段结构未知。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读。
- **数据流**：分类 chips → MCP 列表筛选参数。
- **后续验证方向**：分类键值与计数；分类接口响应字段结构（见 IF-023）。
- **最小权限或资料**：游客态分类响应正文。

### IF-023 ｜ MCP：MCP 分类字段结构
- **结论或问题**：分类键值、计数与字段结构未留存，无法判断。
- **分类**：C
- **判断依据**：报告 §3.9 工具粒度限制；craft 无响应正文。
- **置信度**：不适用
- **缺失证据**：缺分类响应正文；仅页面 chips 轮廓。
- **后续验证方向**：分类键对照表；分类计数。
- **最小权限或资料**：游客态分类响应正文。

### IF-024 ｜ MCP：MCP 详情与 README
- **结论或问题**：MCP 详情返回发布方、来源仓库、统计与 README 字段。
- **分类**：A
- **判断依据**：旧 `p1/mcp_detail.json`、`p1/mcp_readme.json`、`p1/mcp_readme_followed.json`；报告 §3.9。
- **置信度**：高-直接观察
- **入口/方法/路径**：MCP 卡片；`GET /api/v1/mcp/servers/{slug}`；README `/readme`。
- **公开参数**：路径 `slug`。
- **响应字段**：`banned, category, createdAt, homepage, iconUrl, name, nameEn, publisher, publisherType, readme, repoUrl, slug, sourceUrl, stats, status, summary, summaryZh, tags`；readme 旧样本 2885B。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读。
- **数据流**：列表 → 详情 → README 渲染；页面含 npx/安装命令展示。
- **后续验证方向**：安装命令复制与客户端选择；详情移动布局。
- **最小权限或资料**：游客态详情记录。

### IF-025 ｜ 专家包：专家包列表
- **结论或问题**：专家包列表返回包条目与总数。
- **分类**：A
- **判断依据**：旧 `p1/skillsets.json`、`p1_rerun/skillsets.json`；报告 §3.11。
- **置信度**：高-直接观察
- **入口/方法/路径**：`/skillspackage`；`GET /api/v1/skillsets?page={n}&pageSize={n}`。
- **公开参数**：`page`、`pageSize`（旧证据一次拉取 200）。
- **响应字段**：`skillSets[], total`（旧 total=54）；条目 `id, slug, displayName, displayNameEn, summary, summaryEn...`。
- **分页/筛选/排序**：`page/pageSize`；分类 Tab/搜索过滤未观察到参数。
- **鉴权/错误状态码**：游客可读。
- **数据流**：专家包广场 → 包卡片 → 包详情。
- **后续验证方向**：包分类与搜索参数；包内步骤编排。
- **最小权限或资料**：游客态专家包列表记录。

### IF-026 ｜ 专家包：专家包详情与成员补全
- **结论或问题**：专家包详情返回包元数据与成员技能关联，成员经批量接口补全。
- **分类**：A
- **判断依据**：旧 `p1/skillset_detail.json`；旧 craft `expert-package-detail / expert-package-skills`；报告 §3.11。
- **置信度**：高-直接观察
- **入口/方法/路径**：包卡片；`GET /api/v1/skillsets/{slug}`；成员经 `POST /api/v1/skills/batch` 补全。
- **公开参数**：路径 `slug`。
- **响应字段**：`id, slug, displayName, displayNameEn, summary, summaryEn, remark, scene, subScene, scope, content, contentEn, iconUrl, published, skillSlugs, skills[]{slug, namespace}, createdAt, updatedAt`。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读。
- **数据流**：包详情 → 成员技能 batch → 成员卡片跳转技能详情。
- **后续验证方向**：成员 namespace 为空时的解析规则；包内容版本化。
- **最小权限或资料**：游客态包详情记录。

### IF-027 ｜ 企业：企业列表
- **结论或问题**：企业列表返回分页企业摘要条目。
- **分类**：A
- **判断依据**：`n4_enterprise_zone__..._enterprises_sort_page_pageSize.json`；craft `enterprise-zone-list`；报告 §3.14。
- **置信度**：高-直接观察
- **入口/方法/路径**：`/enterprise-zone`；`GET /api/v1/enterprises?sort={downloads}&page={n}&pageSize={n}`。
- **公开参数**：`sort`、`page`、`pageSize`（旧样本 18，total=2205）。
- **响应字段**：`items[], total`；条目企业摘要字段（名称/图标/技能数/下载/Stars 等）。
- **分页/筛选/排序**：`sort=downloads`；分页；行业标签筛选未观察到参数。
- **鉴权/错误状态码**：游客可读。
- **数据流**：企业专区 → 列表卡片 → 企业详情。
- **后续验证方向**：分页与排序枚举；标签筛选。
- **最小权限或资料**：游客态专区记录。

### IF-028 ｜ 企业专区：专区精选/热门/标签子段
- **结论或问题**：专区三段已落端子接口分别提供精选企业、热门技能与行业标签；latest 未取得成功响应。
- **分类**：A
- **判断依据**：`n4_enterprise_zone__..._featured_pageSize.json`、`..._hot_skills_pageSize.json`、`..._industry_tags.json`；报告 §3.14、§6.3。
- **置信度**：高-直接观察
- **入口/方法/路径**：专区首页三段；`GET /api/v1/enterprises/featured?pageSize={n}`、`/hot-skills?pageSize={n}`、`/industry-tags`。
- **公开参数**：`pageSize`；`latest` 无成功响应。
- **响应字段**：featured `items[5], total=7`；hot-skills `items[], total=89002`；industry-tags `items[12]{tagKey, displayNameZh, displayNameEn, sortOrder}`。
- **分页/筛选/排序**：`pageSize` 限流；无子分页观察。
- **鉴权/错误状态码**：游客可读；`latest` 状态/正文未保留（request-unfinished）。
- **数据流**：专区首页并发读三段 → 卡片/标签渲染。
- **后续验证方向**：latest 重跑；标签到企业映射；热门技能口径。
- **最小权限或资料**：游客态专区网络记录。

### IF-029 ｜ 企业专区：latest 子段与标签映射
- **结论或问题**：latest 无状态码与正文；标签到企业映射与列表排序权重无法判断。
- **分类**：C
- **判断依据**：报告 §3.14、§6.3 未完成登记。
- **置信度**：不适用
- **缺失证据**：缺 latest 成功响应与标签筛选交互证据。
- **后续验证方向**：latest 重跑；标签筛选；映射规则。
- **最小权限或资料**：游客态专区记录。

### IF-030 ｜ 企业：企业详情
- **结论或问题**：企业详情返回企业资料与关注/计数字段；不存在样本落地「该企业不存在」。
- **分类**：A
- **判断依据**：`n5_enterprise_detail__..._org_2orcbd4z.json`；craft `enterprise-detail`；报告 §3.14、§6.3。
- **置信度**：高-直接观察
- **入口/方法/路径**：企业卡片；`GET /api/v1/enterprises/{orgId}`（路径样本 `org-2orcbd4z`）。
- **公开参数**：路径 `orgId`。
- **响应字段**：`description, enterpriseFullName, enterpriseShortName, followed, followersCount, industryTags, isFeatured, logoUrl, name, orgId, publishedSkillCount, totalDownloads, totalStars`。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读；craft 样本 `org-bv6b8qcb` 落地「该企业不存在」（旧轮播仍列该卡）。
- **数据流**：列表 → 详情资料 → 发布者档案 / 成员技能。
- **后续验证方向**：不存在企业的状态码；多企业样本字段差异。
- **最小权限或资料**：游客态详情记录。

### IF-031 ｜ 企业：企业发布者档案
- **结论或问题**：发布者档案返回企业名下档案条目（样本 1 条）。
- **分类**：A
- **判断依据**：`n5_enterprise_detail__..._publisher_profiles.json`；报告 §3.14。
- **置信度**：高-直接观察
- **入口/方法/路径**：企业详情；`GET /api/v1/enterprises/{orgId}/publisher-profiles`。
- **公开参数**：路径 `orgId`。
- **响应字段**：`items[], total`；条目 `displayName, isDefault, logoUrl, publishedSkillCount`（样本 items[1], total=1）。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读。
- **数据流**：企业资料 → 档案条目展示；与技能作者/发布者关系待确认。
- **后续验证方向**：多档案企业样本；档案与用户实体关联。
- **最小权限或资料**：游客态详情记录。

### IF-032 ｜ 企业：企业成员技能
- **结论或问题**：企业成员技能返回归属技能列表并支持下载量排序。
- **分类**：A
- **判断依据**：`n5_enterprise_detail__..._skills_sort_page_pageSize.json`；报告 §3.14。
- **置信度**：高-直接观察
- **入口/方法/路径**：企业详情成员 Tab；`GET /api/v1/enterprises/{orgId}/skills?sort={downloads}&page={n}&pageSize={n}`。
- **公开参数**：`sort`、`page`、`pageSize`。
- **响应字段**：条目 `createdAt, description, descriptionZh, displayName, downloads, iconUrl, namespace, slug, stars`。
- **分页/筛选/排序**：`sort=downloads`；分页。
- **鉴权/错误状态码**：游客可读。
- **数据流**：企业详情 → 成员技能列表 → 技能详情系列子段。
- **后续验证方向**：成员技能筛选与翻页；归属关系口径（企业发布 vs 关联）。
- **最小权限或资料**：游客态详情记录。

### IF-033 ｜ 大赛：大赛赛季信息
- **结论或问题**：大赛 info 返回赛季状态、日期、奖项、赞助与统计聚合。
- **分类**：A
- **判断依据**：`n8_contest__api_v1_contest_info.json`、`n9/n10` 同接口正文；报告 §3.17。
- **置信度**：高-直接观察
- **入口/方法/路径**：`/contest`；`GET /api/v1/contest/info`。
- **公开参数**：—（赛季由响应回带）。
- **响应字段**：`contestId, name, seasonNumber, status, startDate, endDate, resultDate, nextSeasonStart, submissionEndDate, awards, sponsors, stats{entryCount, totalAuthors}`。样本：name=母校宝藏skill大赛，seasonNumber=3，status=result，entryCount=1432，totalAuthors=1052。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：游客可读。
- **数据流**：大赛落地页 → 赛季信息/赛程/奖项/赞助/统计渲染。
- **后续验证方向**：赛季切换参数；统计口径（作品数/作者数去重规则）。
- **最小权限或资料**：游客态大赛记录。

### IF-034 ｜ 大赛：大赛热度/作品榜/赛季/获奖/参赛状态
- **结论或问题**：大赛五个公开接口返回榜单与赛季数据；投稿投票不在游客范围。排序参数字面量按实测保留为 `trasce`，不擅自改为 trace。
- **分类**：A
- **判断依据**：`n8_contest__..._school_heat_limit.json`、`..._contest_skills_*.json`；`n9_contest_skills__..._contest_skills_*.json`；`n10_..._contest_seasons.json`、`..._final_awards_season.json`；`n13_..._joined.json`；craft `contest-home/contest-skills/contest-winners`；报告 §3.17、§4.3 大赛三行。
- **置信度**：高-直接观察
- **入口/方法/路径**：校园热度 `GET /api/v1/contest/school/heat?limit={n}`；参赛技能 `GET /api/v1/contest/skills?sort=trasce&page={n}&pageSize={n}`；赛季 `GET /api/v1/contest/seasons`；获奖 `GET /api/v1/contest/2026-s3/final-awards?season={3}`；参赛状态 `GET /api/v1/contest/skills/{slug}/joined`。
- **公开参数**：`limit`、`page/pageSize`、`sort=trasce`、`season`；路径 `slug`。
- **响应字段**：school/heat `items[], total`（样本 total=495）；contest/skills `items[], page, pageSize, total`（total=1432），条目 `category, downloads, iconUrl, joinedAt, name, namespace{canonicalName, displayName, handle, publicSlug}, ownerName, ownerNickname, priority, slug, stars, summary, summaryZh, trasceScore`；seasons `items[3]`；final-awards `data{awardCounts{gold, silver, bronze, sparkle}, awards[], contestId, seasonNumber}`，条目 `awardName, awardTier, awardedAt, category, contestId, displayName, downloads, iconUrl, namespace, ownerHandle, ownerNickname, seasonNumber, skillSlug, stars, summary, summaryZh`（样本 gold5/silver5/bronze5/sparkle0，awards[15]）；joined `{joined:false, slug}`。
- **分页/筛选/排序**：`page/pageSize`；`sort=trasce`；获奖按 `season` 切换。
- **鉴权/错误状态码**：游客可读；报名/投稿/投票未取得写接口。
- **数据流**：落地页/作品榜/荣誉榜 → 对应子段；技能条目跳转普通技能详情。
- **后续验证方向**：作品翻页与排序枚举；票数/状态字段；历史赛季数据；报名与我的作品（登录后）。
- **最小权限或资料**：游客态大赛记录；参赛操作需登录后确认。

### IF-035 ｜ 大赛：报名/投稿/投票写接口
- **结论或问题**：报名关系、投稿、投票、我的作品与票数字段未观察到，无法判断。
- **分类**：C
- **判断依据**：报告 §3.17 限制条件；§6.4 登录协作表。
- **置信度**：不适用
- **缺失证据**：缺写请求与参赛关系回写证据；joined 仅返回当前游客 `joined:false`。
- **后续验证方向**：投稿状态、票数字段；作者与报名账号关系。
- **最小权限或资料**：报名需登录后确认。

### IF-036 ｜ 登录：登录接口轮廓
- **结论或问题**：登录相关接口仅观察到 me 401 与扫码轮廓；回调与会话建立未走通。
- **分类**：A
- **判断依据**：`n7b_soul_test__..._auth_me.json`、`..._wechat_qrcode.json`；旧 `p1/auth_me.json`；报告 §3.12、§6.4。
- **置信度**：高-直接观察
- **入口/方法/路径**：`GET /api/v1/auth/me`；`GET /api/v1/auth/wechat/qrcode`；微信 `qrconnect` iframe；回调路径 `/api/v1/auth/wechat/login/callback`（仅 URL 路径可见，未走通）。
- **公开参数**：扫码一次性 `state/ts` 已脱敏，不记录；回调 query 结构未观察。
- **响应字段**：me `{error:"unauthorized"}`；qrcode `{authUrl, state}`。
- **分页/筛选/排序**：—。
- **鉴权/错误状态码**：me 401；qrcode 200（游客可拉取扫码图）。
- **数据流**：拦截入口 → me 判定 401 → qrcode → 微信 iframe → 回调（未完成）→ 会话建立（未观察）。
- **后续验证方向**：回调后会话结构与用户信息接口；其他登录方式。
- **最小权限或资料**：需用户手动登录并明确确认；凭据不记录。

### IF-037 ｜ 登录：回调与会话接口
- **结论或问题**：回调参数结构、会话下发、用户信息拉取与回跳落地未观察到，无法判断。
- **分类**：C
- **判断依据**：报告 §3.12 限制条件；本轮未完成回调。
- **置信度**：不适用
- **缺失证据**：缺回调请求/响应与会话存储证据。
- **后续验证方向**：回调后会话字段、权限模型。
- **最小权限或资料**：需用户手动登录并明确确认范围。

### IF-038 ｜ 活动/配置/汇总：受保护活动接口与公开配置/错误码轮廓
- **结论或问题**：受保护活动接口游客 401；rainbow 同站配置端点轮廓与本轮观察到的错误/状态码在此汇总。
- **分类**：A
- **判断依据**：`n11_hermes__..._combinations_page_pageSize.json`、`n7c_soul_install__..._combinations_*.json`；craft `areas-*` 等轮廓中的 POST 200/OPTIONS 204（hermes-page 预检状态未留存）；报告 §3.14 Hermes 行、§6.2、§6.3；旧 `p1/expert_packages.json`。
- **置信度**：高-直接观察
- **入口/方法/路径**：受保护 `GET /api/v1/activity/20260415/combinations?page={n}&pageSize={n}`（401）；公开配置 `POST /ajax/rainbow?action=getRainbowConfig`（craft 轮廓 200；字段未保留）；遗留 `p1/expert_packages.json` 对应端点路径未在本轮请求轮廓中复核。
- **公开参数**：`page/pageSize`；rainbow `action`；活动路径日期段 `20260415`。
- **响应字段**：combinations `{error:"unauthorized"}`；rainbow 正文缺失；遗留 packages 字段见 BL-025。
- **分页/筛选/排序**：combinations `page/pageSize` 受 401 阻断；rainbow 无分页观察；遗留端点分页未复核。
- **鉴权/错误状态码**：combinations 游客 401；其余状态：302 文件跳转；400 非法排序；其他场景轮廓瞬时 503 与 OPTIONS 204 预检；404 为前端 SPA 占位组件，非接口状态码。
- **数据流**：Hermes 页 → combinations（401，不可见推荐结果）；页面初始化 → rainbow 公开配置；前端跨域预检 OPTIONS 先于业务请求。
- **后续验证方向**：combinations 登录后返回结构；rainbow 配置键值；遗留 packages 端点可达性。
- **最小权限或资料**：游客态轮廓；活动登录后范围需用户确认。

### IF-039 ｜ 活动/配置/汇总：活动组合/配置内容/遗留端点归属
- **结论或问题**：combinations 结果、rainbow 配置键值与鉴权、遗留 packages 端点归属无法判断。
- **分类**：C
- **判断依据**：报告 §3.14、§3.11 限制条件；无配置正文留存。
- **置信度**：不适用
- **缺失证据**：缺 combinations 登录后成功响应、rainbow 响应正文与遗留端点本轮请求记录。
- **后续验证方向**：组合推荐结果；rainbow 配置项；遗留端点归属。
- **最小权限或资料**：活动登录后范围需用户确认；配置样例（脱敏）。

## 5. 逻辑数据实体/候选表关系清单（DE，非物理 schema）

### DE-001 ｜ Skill：Skill 观察字段
- **结论或问题**：公开响应条目可确认以下技能字段：`category, description, description_zh, downloads, installs, stars, iconUrl, homepage, labels, isServiceized, createdAt/created_at, last_synced_at, claim_state, claimable, claimed_user_handle`；详情聚合侧栏另见下载量、收藏数、Token 预估、AI 评分等展示值。
- **分类**：A
- **判断依据**：旧 `p1/skills_excel.json`、`p1/skills_sort_*.json`；REA `n0/n12` 列表正文；报告 §3.2、§3.3。
- **置信度**：高-直接观察
- **后续验证方向**：技能数值 ID（评论/评测回带 `skillId`，列表未直接返回）；认领字段含义与流转。
- **最小权限或资料**：游客态多列表样本对照。

### DE-002 ｜ Skill：Skill 候选实体与逻辑定位/关系
- **结论或问题**：Skill 归并为核心候选实体，以 `namespace + slug` 为逻辑定位线索；候选关联版本/文件/签名/评测/评论/包/企业/大赛。该归并与关联方向为推断，非库内约束。
- **分类**：B
- **判断依据**：列表/详情/推荐/大赛条目均回带 `namespace, slug`；评论/评测回带 `skillId`；报告 §3.2、§3.3、§3.5、§3.7、§3.11、§3.14、§3.17。
- **置信度**：中
- **推断链**：推断链——多个独立响应都以同一组 `namespace+slug` 定位同一技能，且子段回带 `skillId/versionId`，可归并为同一候选实体并支撑上述关联方向。
- **替代解释**：替代解释——`namespace/slug` 可能为各列表前端拼接的展示引用，后端采用冗余快照而非外键关联；本轮无库内关系定义可核对，数值主键与归属规则无法确认。
- **后续验证方向**：数值主键与句柄映射；认领归属规则；各关联是否为库内外键。
- **最小权限或资料**：游客态多模块样本；登录后作者视角核对。

### DE-003 ｜ SkillVersion：SkillVersion 观察字段
- **结论或问题**：版本条目可确认字段：`version, changelog, createdAt, versionId, securityReports`；`source` 属 versions 包装层（与 `namespace/slug` 同级），不属于版本条目字段。
- **分类**：A
- **判断依据**：旧 `p1/versions.json`、`p1_rerun/versions.json`；报告 §3.6。
- **置信度**：高-直接观察
- **后续验证方向**：版本与发布记录、安全报告的更新关联。
- **最小权限或资料**：游客态版本记录。

### DE-004 ｜ SkillVersion：SkillVersion 候选实体与关系
- **结论或问题**：SkillVersion 为挂在 Skill 下的候选版本实体；`versionId` 为候选逻辑主键，候选唯一约束 `(Skill 复合键, version)`；关联文件、签名与评测版本。
- **分类**：B
- **判断依据**：versions 条目回带 `versionId`；文件树/签名/评测分别按版本参数或 `versionId` 回带；报告 §3.4、§3.6、§3.7。
- **置信度**：中
- **推断链**：推断链——版本条目独立回带 `versionId`，文件/签名/评测均以版本为参数或回带版本标识，符合版本子实体形态。
- **替代解释**：替代解释——版本条目可能为发布记录快照，文件/签名/评测按版本号冗余拼接，不保证存在独立版本实体与外键。
- **后续验证方向**：版本与发布记录、安全报告的关联一致性。
- **最小权限或资料**：游客态版本对照。

### DE-005 ｜ SkillFile：SkillFile 观察字段
- **结论或问题**：文件条目可确认字段：`path, sha256, size, namespace, version`。
- **分类**：A
- **判断依据**：`n13_..._files_version_namespace.json`；旧 `p1/files.json`；报告 §3.4。
- **置信度**：高-直接观察
- **后续验证方向**：目录层级文件；文件类型与权限。
- **最小权限或资料**：游客态文件树记录。

### DE-006 ｜ SkillFile：SkillFile 候选实体与版本内定位
- **结论或问题**：SkillFile 为版本下文件候选实体；候选逻辑主键 `(version, path)`，候选唯一约束同一版本内 `path` 唯一；N–1 SkillVersion。
- **分类**：B
- **判断依据**：文件树按版本返回条目，`path` 为条目内定位字段；报告 §3.4。
- **置信度**：中
- **推断链**：推断链——同一版本下文件以 `path` 区分并携带哈希/大小，符合版本内文件子实体形态。
- **替代解释**：替代解释——文件清单可能为存储目录的索引快照，`path` 唯一仅为对象键线索，不保证存在独立文件表与版本外键。
- **后续验证方向**：目录层级文件；路径遍历防护；文件类型权限。
- **最小权限或资料**：游客态文件树记录。

### DE-007 ｜ ContentSignature：ContentSignature 观察字段
- **结论或问题**：签名条目可确认字段：`content_hash, hash_version, key_id, payload, signature, signed, signed_at`。
- **分类**：A
- **判断依据**：`n13_..._signature_namespace.json`；`n14c_..._signature.json`；旧 `p1/signature.json`；报告 §3.7 验签行。
- **置信度**：高-直接观察
- **后续验证方向**：签名与哈希的生成对应关系；公钥获取。
- **最小权限或资料**：公开验签文档与受控环境。

### DE-008 ｜ ContentSignature：ContentSignature 候选一对一关系
- **结论或问题**：ContentSignature 为版本级签名快照候选实体，候选 1–1 SkillVersion；`key_id` 为密钥标识线索。
- **分类**：B
- **判断依据**：签名接口按技能+版本返回单条结构；报告 §3.7。
- **置信度**：中
- **推断链**：推断链——每个版本返回一条签名快照，字段含签署标记与时间，符合版本一对一签名记录形态。
- **替代解释**：替代解释——签名字段为发布时计算后内嵌的快照，不保证存在独立签名实体与版本外键；密钥本体与分发属 C（见 IF-010）。
- **后续验证方向**：签名与版本对应关系；密钥标识到密钥实体的映射。
- **最小权限或资料**：公开验签文档；授权后密钥策略说明。

### DE-009 ｜ Evaluation：Evaluation 观察字段
- **结论或问题**：评测条目可确认字段：`skillId, versionId, summary, userSummary, createdAt, updatedAt, dimensions{trust, reliability, adaptability, convention, effectiveness}`；`dimensions.<维度键>{items{<子项键>: {score, reason, userReason}}, reason, userReason}`，`score` 位于 `items.<子项键>.score`，`reason/userReason` 挂在维度根。
- **分类**：A
- **判断依据**：`n13_..._evaluation_namespace.json`；旧 `p1/evaluation.json`；报告 §3.7。
- **置信度**：高-直接观察
- **后续验证方向**：评测历史版本；维度子键全集。
- **最小权限或资料**：游客态评测接口对照。

### DE-010 ｜ Evaluation：Evaluation 候选实体与版本关联
- **结论或问题**：Evaluation 为评测候选实体；候选逻辑主键回带 `skillId + versionId`，候选唯一约束 `(Skill, Version)` 一条当前评测；N–1 Skill、N–1 SkillVersion；维度为内嵌结构。
- **分类**：B
- **判断依据**：评测响应回带 `skillId/versionId`；维度字段内嵌于同响应；报告 §3.7。
- **置信度**：中
- **推断链**：推断链——回带 `skillId/versionId` 且五维分数内嵌，符合按技能+版本挂接评测记录的形态。
- **替代解释**：替代解释——维度与评分为前端拼装的展示结构，或评测结果按技能冗余保存；不保证存在独立评测表与外键。
- **后续验证方向**：维度是否独立存储；评测历史版本留存。
- **最小权限或资料**：游客态评测对照。

### DE-011 ｜ Comment：Comment 观察字段
- **结论或问题**：评论条目可确认字段：`id, skillId, parentId, rootId, userId, authorName, authorAvatar, replyToUserId, replyToUserName, content, imageUrls, status, auditStatus, replyCount, likeCount, liked, createdAt, replies{total,preview}`；`id` 为条目直接回带字段，候选主键与关系由 DE-012（B）承担。
- **分类**：A
- **判断依据**：旧 `p1/comments_hot.json`、`p1/comments_new.json`；报告 §3.5。
- **置信度**：高-直接观察
- **后续验证方向**：评论 ID 与技能 ID 的数值体系；回复分页。
- **最小权限或资料**：游客态只读；写回需登录后确认。

### DE-012 ｜ Comment：Comment 候选实体/树形自关联
- **结论或问题**：Comment 为评论候选实体；候选外键 `skillId → Skill`、`userId → User`；`parentId/rootId` 自关联，`replyToUserId/replyToUserName` 指向被回复用户；自关联树形回复。
- **分类**：B
- **判断依据**：评论条目回带 `skillId/parentId/rootId/userId/replyToUserId`；报告 §3.5。
- **置信度**：中
- **推断链**：推断链——回带父子/根/被回复用户标识，符合树形自关联评论记录形态。
- **替代解释**：替代解释——回复树可能为前端按 `parentId/rootId` 拼装的展示引用，不保证存在评论外键与用户外键约束。
- **后续验证方向**：回复展开与翻页；评论幂等规则。
- **最小权限或资料**：游客态只读。

### DE-013 ｜ User：User 候选实体同一性
- **结论或问题**：User 为跨模块作者/评论者候选实体；评论/作品回带 `userId`、`ownerHandle/handle/claimed_user_handle` 等句柄线索；同一性由片段字段归纳，证据中等偏弱。
- **分类**：B
- **判断依据**：旧 `p1/comments_hot.json`（userId/authorName/authorAvatar）、`p1/skills_excel.json`（claimed_user_handle）；`n9_contest_skills__..._contest_skills_*.json`（ownerName/ownerNickname/ownerHandle）；`n5_..._publisher_profiles.json`（displayName/publishedSkillCount）；报告 §3.5、§3.14、§3.17。
- **置信度**：中
- **推断链**：推断链——评论作者、技能 owner、大赛作者、企业档案均回带用户标识与昵称/头像，可归并为用户候选实体。
- **替代解释**：替代解释——各模块可能使用独立的展示账号字段（昵称/头像快照），不指向统一用户实体；本轮无用户详情接口验证同一性。
- **后续验证方向**：用户公开主页；作者与企业档案关联；句柄与数值 ID 映射。
- **最小权限或资料**：游客态公开资料；登录后用户中心需确认。

### DE-014 ｜ Plugin：Plugin 观察字段
- **结论或问题**：插件条目可确认字段：`avatarUrl, banned, categoryKey, contentAuditStatus, defaultBranch, description, forks, fullName, githubCreatedAt, githubId, githubUpdatedAt, headSha, homepage, installability, lastSyncedAt, stars, topics, owner`。
- **分类**：A
- **判断依据**：旧 `p1/plugins_list.json`、`p1/plugin_detail.json`；报告 §3.8。
- **置信度**：高-直接观察
- **后续验证方向**：`installability` 枚举；与 MCP 条目的边界。
- **最小权限或资料**：游客态插件样本。

### DE-015 ｜ Plugin：Plugin 候选实体与上游/分类关联
- **结论或问题**：Plugin 为插件候选实体；候选逻辑主键 `githubId` 或 `fullName`（owner/repo），路径 `{owner}/{slug}`；分类关联 Category 线索；上游仓库为外部代码源线索。
- **分类**：B
- **判断依据**：条目回带 `githubId/fullName/defaultBranch/headSha` 与 `categoryKey`；报告 §3.8。
- **置信度**：中
- **推断链**：推断链——条目回带 GitHub 标识与分支/提交，且带分类键，符合以仓库为来源的插件候选实体形态。
- **替代解释**：替代解释——上游字段为发布者手工登记的引用元数据，分类键为独立枚举；不保证存在插件实体表、上游关联约束或分类外键。
- **后续验证方向**：上游仓库与本站条目的对应一致性；分类键映射。
- **最小权限或资料**：游客态插件样本。

### DE-016 ｜ McpServer：McpServer 观察字段
- **结论或问题**：MCP 条目可确认字段：`banned, category, createdAt, homepage, iconUrl, name, nameEn, publisher, publisherType, readme, repoUrl, slug, sourceUrl, stats, status, summary, summaryZh, tags`。
- **分类**：A
- **判断依据**：旧 `p1/mcp_list.json`、`p1/mcp_detail.json`；报告 §3.9。
- **置信度**：高-直接观察
- **后续验证方向**：`publisherType` 枚举；stats 子字段结构。
- **最小权限或资料**：游客态 MCP 样本。

### DE-017 ｜ McpServer：McpServer 候选实体与发布方关联
- **结论或问题**：McpServer 为 MCP 服务候选实体；候选逻辑主键 `slug`；`publisher/publisherType` 为发布方线索，`repoUrl/sourceUrl` 为上游仓库线索。
- **分类**：B
- **判断依据**：条目回带 `slug/publisher/publisherType/repoUrl/sourceUrl`；报告 §3.9。
- **置信度**：中
- **推断链**：推断链——以 `slug` 定位详情并回带发布方与来源仓库，符合 MCP 服务候选实体形态。
- **替代解释**：替代解释——发布方/来源为展示字段快照，不保证存在发布方实体表或上游关联约束。
- **后续验证方向**：发布方与企业/用户实体的对应；上游来源一致性。
- **最小权限或资料**：游客态 MCP 样本。

### DE-018 ｜ Category：Category 观察字段
- **结论或问题**：分类条目可确认字段：`key, level, version, name, nameEn, sortOrder, active`。
- **分类**：A
- **判断依据**：旧 `p1/categories.json`；报告 §3.2。
- **置信度**：高-直接观察
- **后续验证方向**：父子分类关系；各模块分类键对照表。
- **最小权限或资料**：游客态分类响应。

### DE-019 ｜ Category：Category 候选实体与跨模块映射
- **结论或问题**：Category 为分类候选实体，候选逻辑主键 `key`，`level` 提示层级；被 Skill/Plugin/MCP/专家包各自分类键引用，映射口径未统一观察到。
- **分类**：B
- **判断依据**：全局 categories 条目；插件 `categoryKey`、MCP `category`、企业 `industryTags` 等分散键；报告 §3.2、§3.8、§3.9、§3.14。
- **置信度**：低
- **推断链**：推断链——多模块条目回带分类键且全局分类接口提供层级/名称，可归并为分类候选实体。
- **替代解释**：替代解释——各模块分类键为独立枚举或前端标签，不指向同一分类实体；本轮未观察到跨模块映射表。
- **后续验证方向**：各模块分类键与全局 key 的对照表；父子层级。
- **最小权限或资料**：游客态多模块分类对照。

### DE-020 ｜ Skillset：Skillset 观察字段
- **结论或问题**：专家包条目可确认字段：`id, slug, displayName, displayNameEn, summary, summaryEn, remark, scene, subScene, scope, content, contentEn, iconUrl, published, skillSlugs, skills[]{slug, namespace}, createdAt, updatedAt`。
- **分类**：A
- **判断依据**：旧 `p1/skillsets.json`、`p1/skillset_detail.json`；报告 §3.11。
- **置信度**：高-直接观察
- **后续验证方向**：成员关联的唯一约束；包版本化。
- **最小权限或资料**：游客态专家包记录。

### DE-021 ｜ Skillset：Skillset N–M 成员关联
- **结论或问题**：Skillset 为专家包候选实体；候选逻辑主键 `id`（数值）或 `slug`；与 Skill 为候选 N–M 成员关联（经 `skills[]/skillSlugs`）；`published` 为发布状态。
- **分类**：B
- **判断依据**：包详情回带 `skillSlugs` 与 `skills[]{slug, namespace}`；成员经 batch 补全；报告 §3.11。
- **置信度**：中
- **推断链**：推断链——包详情直接回带成员技能句柄集合，符合多对多成员关联形态。
- **替代解释**：替代解释——成员列表为发布时写入的冗余快照，不保证存在独立成员关联表与 Skill 外键。
- **后续验证方向**：成员关联是否独立存储；成员增减与版本化。
- **最小权限或资料**：游客态专家包记录。

### DE-022 ｜ Enterprise：Enterprise 观察字段
- **结论或问题**：企业条目可确认字段：`description, enterpriseFullName, enterpriseShortName, followed, followersCount, industryTags, isFeatured, logoUrl, name, orgId, publishedSkillCount, totalDownloads, totalStars`。
- **分类**：A
- **判断依据**：`n5_..._org_2orcbd4z.json`；`n4` 列表正文；报告 §3.14。
- **置信度**：高-直接观察
- **后续验证方向**：`followed` 标记在登录前后的差异；企业认领/入驻状态。
- **最小权限或资料**：游客态详情记录。

### DE-023 ｜ Enterprise：Enterprise 候选实体与归属关系
- **结论或问题**：Enterprise 为企业候选实体；候选逻辑主键 `orgId`，路径句柄 `org-{handle}`；候选 1–N PublisherProfile、1–N 成员 Skill；行业标签为 Category 线索。
- **分类**：B
- **判断依据**：企业详情下挂档案与成员技能两段；回带 `orgId` 与计数字段；报告 §3.14。
- **置信度**：中
- **推断链**：推断链——企业详情聚合档案段与成员技能段并回带 `orgId`，符合企业下挂子实体的归属形态。
- **替代解释**：替代解释——计数与成员列表可能为聚合快照或前端拼接，不保证存在企业外键约束与子实体表。
- **后续验证方向**：档案/成员与企业的归属口径；计数更新时机。
- **最小权限或资料**：游客态详情记录。

### DE-024 ｜ PublisherProfile：PublisherProfile 候选子实体
- **结论或问题**：PublisherProfile 为企业发布者档案候选子实体；候选逻辑主键为企业内档案标识（未回带 ID）；候选部分唯一约束：同一 Enterprise 下 `isDefault=true` 至多一条（非默认档案不受此约束）；单一样本不足以确认；与 User 关联未观察到。
- **分类**：B
- **判断依据**：`n5_enterprise_detail__..._publisher_profiles.json`（items[1], total=1，displayName/isDefault/logoUrl/publishedSkillCount）；报告 §3.14。
- **置信度**：低
- **推断链**：推断链——档案挂在企业名下并统计发布技能数，可作为企业下的发布者子实体。
- **替代解释**：替代解释——档案仅为企业对外展示资料的多语言/别名条目，不对应独立账号实体；样本仅 1 条，结构稳定性未知。
- **后续验证方向**：多档案企业样本；档案与作者账号关联。
- **最小权限或资料**：游客态详情对照。

### DE-025 ｜ ContestSeason：ContestSeason 观察字段
- **结论或问题**：赛季条目可确认字段：`contestId, name, seasonNumber, status, startDate, endDate, resultDate, nextSeasonStart, submissionEndDate, awards, sponsors, stats{entryCount, totalAuthors}`。
- **分类**：A
- **判断依据**：`n8/n9/n10` info、seasons 正文；报告 §3.17。
- **置信度**：高-直接观察
- **后续验证方向**：赛季状态机；统计计数口径。
- **最小权限或资料**：游客态大赛记录。

### DE-026 ｜ ContestSeason：ContestSeason 候选实体与赛季键
- **结论或问题**：ContestSeason 为大赛赛季候选实体；候选逻辑主键 `contestId + seasonNumber`，路径片段 `2026-s3`；候选 1–N ContestEntry、1–N ContestAward。
- **分类**：B
- **判断依据**：info 与 seasons 回带 `contestId/seasonNumber`；作品榜与获奖按赛季路径/参数访问；报告 §3.17。
- **置信度**：中
- **推断链**：推断链——赛季组合标识回带于 info/seasons，作品与获奖条目回带赛季字段，符合赛季下挂作品/获奖的归属形态。
- **替代解释**：替代解释——赛季、作品、获奖均为静态榜单配置快照，不保证存在赛季实体表与外键约束。
- **后续验证方向**：赛季与作品/获奖的关联一致性；状态机枚举。
- **最小权限或资料**：游客态大赛记录。

### DE-027 ｜ ContestEntry：ContestEntry 观察字段
- **结论或问题**：参赛作品条目可确认字段：`category, downloads, iconUrl, joinedAt, name, namespace{canonicalName, displayName, handle, publicSlug}, ownerName, ownerNickname, priority, slug, stars, summary, summaryZh, trasceScore`。
- **分类**：A
- **判断依据**：`n9_..._contest_skills_*.json`、`n8` 落地页作品榜；报告 §3.17。
- **置信度**：高-直接观察
- **后续验证方向**：投稿状态、票数字段；作者与报名账号关系。
- **最小权限或资料**：游客态作品榜；报名需登录后确认。

### DE-028 ｜ ContestEntry：ContestEntry 候选实体与关联
- **结论或问题**：ContestEntry 为参赛作品候选实体；赛季内候选逻辑定位 `(namespace, slug)`；候选关联 N–1 ContestSeason、N–1 Skill、N–1 User（作者）；`joinedAt` 为参赛关系回带字段，`priority` 为排序线索。
- **分类**：B
- **判断依据**：作品条目回带 `namespace/slug/ownerHandle/ownerNickname/joinedAt`；报告 §3.17。
- **置信度**：中
- **推断链**：推断链——条目回带作品句柄、作者句柄与参赛时间，符合赛季内参赛作品候选实体形态。
- **替代解释**：替代解释——榜单条目为聚合展示快照，参赛关系可能按赛季冗余写入，不保证存在参赛实体表与赛季/Skill/User 外键。
- **后续验证方向**：投稿状态与票数字段；作者与报名账号对应。
- **最小权限或资料**：游客态作品榜；报名需登录后确认。

### DE-029 ｜ ContestAward：ContestAward 观察字段
- **结论或问题**：获奖条目可确认字段：`awardName, awardTier, awardedAt, category, contestId, displayName, downloads, iconUrl, namespace, ownerHandle, ownerNickname, seasonNumber, skillSlug, stars, summary, summaryZh`。
- **分类**：A
- **判断依据**：`n10_..._final_awards_season.json`；报告 §3.17。
- **置信度**：高-直接观察
- **后续验证方向**：奖项等级枚举；获奖作品与参赛作品的关联一致性。
- **最小权限或资料**：游客态荣誉榜记录。

### DE-030 ｜ ContestAward：ContestAward 候选组合键与关联
- **结论或问题**：ContestAward 为获奖记录候选实体；候选组合键 `(contestId, seasonNumber, skillSlug, awardTier)`，未回带独立奖项 ID；候选 N–1 ContestSeason、N–1 Skill/作品、N–1 User。
- **分类**：B
- **判断依据**：获奖条目回带 `contestId/seasonNumber/skillSlug/awardTier/ownerHandle`；报告 §3.17。
- **置信度**：中
- **推断链**：推断链——条目以赛季+作品+奖项等级组合标识获奖记录，符合获奖候选实体形态。
- **替代解释**：替代解释——获奖列表为静态榜单快照，不保证存在获奖记录表与赛季/作品/作者外键。
- **后续验证方向**：奖项等级全集；获奖与参赛作品的对应。
- **最小权限或资料**：游客态荣誉榜记录。

### DE-031 ｜ SecurityReport：SecurityReport 候选子结构
- **结论或问题**：SecurityReport 为安全报告候选子结构；候选逻辑定位 `(Skill/Version, 报告方)`，`reportUrl` 为外链线索；候选 N–1 SkillVersion；报告方为外部安全服务候选关联。
- **分类**：B
- **判断依据**：`n15_area_featured__api_v1_skills_batch.json` 条目 `securityReports{keen,sanbu}`；旧 `p1/versions.json` 条目 `securityReports` 字段；报告 §3.14 活动行、§3.6。
- **置信度**：中
- **推断链**：推断链——批量技能条目内嵌多报告方状态与外链，可归并为安全报告候选子结构。
- **替代解释**：替代解释——该字段为发布时拼接的外链快照，不存储独立报告实体；本轮未观察到报告详情接口。
- **后续验证方向**：报告方枚举；状态枚举；报告详情可达性。
- **最小权限或资料**：游客态批量响应样本。

### DE-032 ｜ SoulPersona / ActivityHermes：证据不足候选登记
- **结论或问题**：SoulPersona（SOUL 人格）与 ActivityHermes（活动搭配）字段与关系均无法确定；不构成可确认实体。
- **分类**：C
- **判断依据**：REA `n7_soul`、`n7b/n7c`、`n11_hermes`；craft `soul-square`、`soul-persona-detail`、`hermes-page`；报告 §3.16、§3.14 Hermes 行、§6.3。
- **置信度**：不适用
- **缺失证据**：无 persona 接口响应；无登录后 combinations 成功响应；活动配置与有效期不可见。
- **后续验证方向**：persona 数据来源接口；组合推荐与盲盒结果（登录后确认）。
- **最小权限或资料**：游客态页面轮廓；登录后范围需用户明确确认。

### DE-033 ｜ 关系总图：逻辑关系文字归纳（非物理 ER 图）
- **结论或问题**：本节为文字归纳的逻辑关联方向：Skill 核心圈（版本/文件/签名/评测/评论）、账号与归属圈、组织内容圈（Skillset/Category）、大赛圈（Season/Entry/Award）、安全圈（SecurityReport）。关联可能为前端快照而非库内外键。
- **分类**：B
- **判断依据**：汇总本节 DE 各候选实体对应正文；报告 §3.2…§3.17。
- **置信度**：中
- **推断链**：推断链——`skillId/versionId/namespace/slug/ownerHandle` 等回带字段支撑上述关联方向。
- **替代解释**：替代解释——部分关联为前端拼接的展示引用，后端可能采用冗余快照而非外键关联；无库内关系定义可核对。
- **后续验证方向**：登录后个人/作者视角核对归属关系；接口字段交叉对照。
- **最小权限或资料**：游客态多模块样本；越权关系不可见部分留待确认。

### DE-034 ｜ 物理结构：物理表/库/DDL/索引/分片集中无法确定
- **结论或问题**：物理表名、数据库类型与版本、DDL/字段类型精度、主键自增或 UUID 策略、数据库索引、外键约束与级联、分库分表/读写分离、缓存层与 TTL、队列/异步任务、对象存储桶与目录结构、后台管理模型——全部无法确定。
- **分类**：C
- **判断依据**：报告 §0.3 证据边界、§2.6 公开依赖、§6.3 不可验证项；`legacy-evidence-map.json` 遗留标注。
- **置信度**：不适用
- **缺失证据**：本轮仅有前端公开响应与静态壳/bundle 线索；未接触服务端代码、库结构、部署配置或后台日志；bundle 静态提取线索未独立复核，不能作为后端事实。
- **后续验证方向**：需受控服务端资料（接口契约文档、数据字典或经授权的后台只读视图）；本轮不据此推荐任何目标架构或改造方案。
- **最小权限或资料**：经授权的后端文档/只读数据字典；不在本轮游客态范围内。

## 6. 服务分发/部署清单（SD）

### SD-01 ｜ 站点与 API 域分离：前端站点与 API 主机分离
- **结论或问题**：同站页面由 `www.skillhub.cn` 提供；业务数据接口走独立主机 `api.skillhub.cn`，路径前缀 `/api/v1/*` 与旧风格 `/api/skills`。
- **分类**：A
- **判断依据**：REA 事件主机聚合中 `www.skillhub.cn`（document/fetch，200×38）与 `api.skillhub.cn`（fetch，200×101、302×1、401×22）分属两主机；场景 n0_smoke、n4_enterprise_zone、n13_detail_segments；主报告 §2.4；证据索引 §5 各 body 文件。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对网关/域名路由表与前后端部署归属。
- **最小权限或资料**：只读网关配置、域名解析记录（授权环境内）。

### SD-02 ｜ API Base 配置：bundle API Base 映射与备用域分支
- **结论或问题**：旧 bundle 静态提取到 API Base 映射函数：`skillhub.cn`/`www.skillhub.cn` → `https://api.skillhub.cn`；另出现 `skillhub.tencent.com` → `https://api.skillhub.tencent.com` 的映射分支；SSG 环境可取 `SSG_API_BASE`。备用域分支本轮未被访问、未实测可达性。
- **分类**：B
- **判断依据**：旧证据 `rea/reference-old/old-zip/rea/bundle_api_base.txt`（来自 `skill-hub.*.js` 静态分析）；本轮 REA/craft 事件仅见 `api.skillhub.cn`。
- **置信度**：中
- **推断链**：推断链——bundle 字符串中存在按 hostname 选择 API Base 的映射表与第三域条目，代码里预留了备用/环境域名分支。
- **替代解释**：替代解释——该分支可能是历史遗留、灰度占位或内部环境专用，不代表当前对外启用。
- **后续验证方向**：受控环境核对前端环境配置与网关域名清单；不得在公网枚举备用域。
- **最小权限或资料**：前端构建配置、环境变量样例。

### SD-03 ｜ 对象存储：对象存储主机与 302→200 链路
- **结论或问题**：技能图标、企业 Logo、技能文件经 `*.myqcloud.com` 命名主机分发（桶名前缀 `skillhub-`，主机串账号后缀按卫生要求脱敏；观察到域后缀 `cos.ap-guangzhou.myqcloud.com` 与 `cos.accelerate.myqcloud.com`）；文件正文由 API `/file?path=...` 302 跳转至该加速域，再以 200 fetch 取回；响应头名 `content-disposition`、`x-cos-force-download`、`x-cos-hash-crc64ecma`、`x-cos-request-id`、`x-cos-version-id` 可确认。对象存储厂商产品归属与缓存职责属推断，不在本 A 条目定性。
- **分类**：A
- **判断依据**：n13_detail_segments 事件：`GET /api/v1/skills/multi-search-engine/file?path=SKILL.md&version=3.0.4&namespace=zcwl` 302，随后 `*.myqcloud.com` accelerate 域 200 fetch；图标/企业 Logo 走同主机 image 类型；主报告 §3.3/§3.4。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对桶策略、读写权限、签名 URL 有效期与文件访问控制。
- **最小权限或资料**：对象存储桶策略只读导出、CDN/COS 配置。

### SD-04 ｜ 对象存储：桶策略/ACL/签名有效期
- **结论或问题**：桶读写权限、对象级 ACL、签名 URL 有效期与访问控制策略未观察到，无法判断。
- **分类**：C
- **判断依据**：本轮仅保留主机名、资源类型与响应头名；`header_values:false`；报告 §3.4 限制条件。
- **置信度**：不适用
- **缺失证据**：缺桶策略配置与签名 URL 有效期证据；未做列举/越权探测。
- **后续验证方向**：桶 ACL、未授权列举/读写风险核对（受控环境）；签名有效期。
- **最小权限或资料**：对象存储权限策略只读导出（授权后）。

### SD-05 ｜ 静态资源分发：静态资源主机/类型/头名/计数
- **结论或问题**：公开响应可确认静态资源主机名与资源类型分群：`cloudcache.tencent-cloud.com`（script/stylesheet/image/other）、`cloudcache.tencent-cloud.cn`、`cloudcache.tencentcs.com`（font/stylesheet）、`tam.cdn-go.cn`（script）；响应头名含 `age`、`etag`、`cache-control`、`expires`、`last-modified`、`x-cache-lookup`、`is-immutable-in-the-future`；旧证据记录文件名 contenthash。各主机的 CDN/缓存厂商归属与缓存职责属推断，见 SD-06（B）。
- **分类**：A
- **判断依据**：REA 各结果事件 response 主机-资源类型-头名聚合；craft `evidence/home-nav-footer-1440/**/outline.json` 的 `other_hosts`（cloudcache 20、tam.cdn-go.cn 1、fonts.googleapis.com 2 等）；旧证据记录静态资源 contenthash + 长缓存（主报告 §2.6）。
- **置信度**：高-直接观察
- **后续验证方向**：核对静态资源构建指纹、缓存 TTL 与回源配置。
- **最小权限或资料**：前端构建产物清单、CDN 缓存规则只读记录。

### SD-06 ｜ 静态/对象存储分发：CDN/COS 厂商与缓存归属推断
- **结论或问题**：静态/CDN 主机与对象存储主机的厂商归属、缓存职责与存储产品归类，仅按主机名与头名推断，不在 A 条目定性。
- **分类**：B
- **判断依据**：主机命名与头名聚合；`*.myqcloud.com` 主机串与 `x-cos-*` 头名；报告 §2.6、§3.4。
- **置信度**：中
- **推断链**：推断链——静态资源按主机名分群且回带 `age/etag/x-cache-lookup` 等缓存头名，文件/图标主机串含 `cos.` 前缀与 `x-cos-*` 头名，符合经缓存层与对象存储分发的形态。
- **替代解释**：替代解释——主机名为厂商通用域名或前端构建产物域名，缓存头可能由网关默认注入；`x-cos-*` 头名也可能为代理层回写；厂商归属、产品归类与缓存策略未取到配置值，不能定论。
- **后续验证方向**：静态资源缓存规则、回源与版本失效方式；对象存储产品归类与桶策略。
- **最小权限或资料**：CDN/COS/API 缓存配置只读记录（授权后）。

### SD-07 ｜ 渲染模式：SSR/CSR 混合渲染
- **结论或问题**：19 条 sitemap 路由中，`/tutorials` 为 SSR 46439B；技能详情旧证据为 SSR 54432B；其余约 7.4KB 为 CSR 空壳，运行时由 JS 渲染并请求公开接口。
- **分类**：A
- **判断依据**：`rea/evidence/network/p0_shells/sweep_index.tsv`（路由/状态/壳字节/标题）；主报告 §2.6；旧 p0 详情/tutorials HTML（旧证据）。
- **置信度**：高-直接观察
- **后续验证方向**：核对哪些路由启用服务端渲染/注入数据，以及 SSG/SSR 数据来源。
- **最小权限或资料**：路由渲染配置、SSR 数据注入说明。

### SD-08 ｜ 边缘可用性：瞬时 503 与重试自愈现象
- **结论或问题**：取证期间观察到瞬时 503（craft 记为 upstream connect error），首轮 503/半壳在重试后成功；静态/遥测主机计数中亦有少量 503。属边缘或上游瞬时不可用现象，未做并发/压测。
- **分类**：A
- **判断依据**：craft `README.md`「已知陷阱：边缘存在瞬时 503（upstream connect error），重试区分瞬时与持续不可用」；craft run-summary 中 contest-home/contest-skills 等 retry 目录；REA 主机聚合中 cloudcache.tencent-cloud.com 503×3、fonts.googleapis.com 503×2。
- **置信度**：高-直接观察
- **后续验证方向**：受控环境观察上游健康检查与重试策略；不主动制造故障。
- **最小权限或资料**：边缘/上游访问日志摘要、健康检查配置。

### SD-09 ｜ 边缘可用性：503 根因与容量判断
- **结论或问题**：503 根因、容量水位、上游故障原因、副本与弹性策略不可判；本轮未压测、未注入故障。
- **分类**：C
- **判断依据**：报告 §7.1 不支持部署架构结论；无容量/健康检查证据。
- **置信度**：不适用
- **缺失证据**：缺服务端日志、容量指标与健康检查配置证据；现象记录不能反推根因。
- **后续验证方向**：上游健康检查、重试策略、容量指标（授权后受控观察）。
- **最小权限或资料**：边缘/上游访问日志摘要、健康检查配置（授权后）。

### SD-10 ｜ 部署拓扑：部署技术栈与拓扑不可判定
- **结论或问题**：后端语言、Web 框架、微服务/模块数量、数据库、缓存、消息队列、容器编排、云厂商内部拓扑与真实服务器位置——公开证据均不足，无法判定。主机名中的区域标签（如 COS 主机串含 `ap-guangzhou`）只能作为主机字符串引用，不等同于证实计算实例实际所在地域。
- **分类**：C
- **判断依据**：留存证据仅有主机名、资源类型、响应头名与公开响应字段；`server` 头取值未保留（采集 `header_values:false`），无部署文档/仓库/镜像线索。主报告 §7.1「不支持后端语言/数据库/部署架构结论」。
- **置信度**：不适用
- **缺失证据**：缺服务端代码、库结构、部署配置、镜像与日志证据；`server` 头取值未留存。
- **后续验证方向**：仅在用户授权并提供后端资料/测试环境后核对；不得从公网指纹反推拓扑。
- **最小权限或资料**：授权后的部署架构说明、环境清单、仓库只读访问。

### SD-11 ｜ 同站配置：rainbow 配置端点轮廓
- **结论或问题**：craft 轮廓记录到同站 `POST /ajax/rainbow?action=getRainbowConfig` 多次 200（个别状态 None）；路径、方法与状态可确认。
- **分类**：A
- **判断依据**：craft 各场景 outline.json `requests`（如 `home-nav-footer-1440`）；craft run-summary §各模块 `/ajax/rainbow?action=getRainbowConfig`；主报告 §2.6「rainbow 配置轮廓仅 craft 支持」。
- **置信度**：高-直接观察
- **后续验证方向**：授权后查看该端点返回的公开配置项与是否含环境区分。
- **最小权限或资料**：前端配置加载逻辑、该接口响应样例（脱敏）。

### SD-12 ｜ 同站配置：rainbow 配置内容与鉴权
- **结论或问题**：该端点返回的配置正文、字段清单、用途与鉴权方式无法判定。
- **分类**：C
- **判断依据**：craft 无响应正文留存；报告 §2.6 工具粒度限制。
- **置信度**：不适用
- **缺失证据**：缺 rainbow 响应正文；无法判断配置内容与访问控制。
- **后续验证方向**：配置键值与环境区分；端点鉴权边界。
- **最小权限或资料**：前端配置加载逻辑、接口响应样例（脱敏，授权后）。

## 7. 更多维度（EX）

### EX-01 ｜ 身份与权限：游客态判定接口
- **结论或问题**：公开响应可确认游客 `GET /api/v1/auth/me` 返回 401 `{"error":"unauthorized"}`，响应非空错误对象；各公开列表/详情/文档仍可读。
- **分类**：A
- **判断依据**：REA body `n0_smoke__api_v1_auth_me.json`、`n7b_soul_test__api_v1_auth_me.json`、`n11_hermes__...auth_me.json`；主报告 §2.5；证据索引 §5「游客态」。
- **置信度**：高-直接观察
- **后续验证方向**：登录态会话字段与权限模型需授权后核验。
- **最小权限或资料**：认证中间件说明、会话结构样例（脱敏）。

### EX-02 ｜ 身份与权限：四种公开拦截形态
- **结论或问题**：公开观察到四类边界：路由级整页拦截（`/dashboard/publish`、`/team-skills`）、组件级拦截文案（`/hermes/soul-test`）、接口级 401（`activity/.../combinations`）、弹窗级微信扫码（收藏/评论/soul-test）。
- **分类**：A
- **判断依据**：主报告 §2.5、§6.4 登录协作表；craft `evidence/team-skills-gate/` outline（`GET /team-skills` 200、`auth/me` 401、整页拦截）；REA n7b/n7c/n11 结果；旧证据 s5_publish_guard、s4/s9 登录弹窗。
- **置信度**：高-直接观察
- **后续验证方向**：各路由/组件/接口的权限策略与角色矩阵。
- **最小权限或资料**：路由权限表、前端守卫逻辑说明。

### EX-03 ｜ 身份与权限：微信扫码登录链路
- **结论或问题**：公开请求可确认微信扫码链路：`GET /api/v1/auth/wechat/qrcode` 200 返回授权链接，内嵌 `open.weixin.qq.com` qrconnect iframe（公开 OAuth 参数 appid/scope/redirect_uri，一次性 state/ts 已脱敏）。
- **分类**：A
- **判断依据**：REA body `n7b_soul_test__api_v1_auth_wechat_qrcode.json`、DOM `n7b_soul_test.html`；主报告 §3.12。
- **置信度**：高-直接观察
- **后续验证方向**：回调后会话结构；微信授权参数与回调落地。
- **最小权限或资料**：认证模块接口清单（授权后）。

### EX-04 ｜ 身份与权限：其他登录方式 bundle 线索
- **结论或问题**：bundle 静态提取另出现短信 `auth/sms/send`、`auth/sms/verify`、GitHub `auth/github/authorize|status|unbind`、实名 `auth/realname/faceid/start|result|status`、换绑 `auth/rebind-phone`、`auth/rebind-wechat/init`、`auth/tokens` 等路径字符串；craft 弹窗轮廓另见「手机」「团队登录」Tab。短信/GitHub/人脸实名流程本轮均未实测，是否预留或存在属推断。
- **分类**：B
- **判断依据**：旧证据 `bundle_api_paths.txt` auth 段；主报告 §3.12 待确认项（手机验证码/团队登录/GitHub OAuth/实名 faceid）。
- **置信度**：低
- **推断链**：推断链——bundle 出现对应认证路径 + 弹窗出现对应 Tab，产品可能预留/存在多登录方式。
- **替代解释**：替代解释——部分路径可能为未上线入口、废弃分支或仅管理端使用；本轮无 live 流程事件佐证。
- **后续验证方向**：仅在用户手动登录并确认范围后，逐一核对各登录方式的可用性与回调。
- **最小权限或资料**：认证模块接口清单、登录方式开关配置。

### EX-05 ｜ 身份与权限：团队/会员权限边界
- **结论或问题**：`/team-skills` 整页登录拦截，未加载团队数据；「团队登录」Tab 在弹窗轮廓中出现。团队成员、角色、创建团队、团队资源归属均未验证。
- **分类**：C
- **判断依据**：craft `evidence/team-skills-gate/`；主报告 §6.4 行「团队技能列表、成员/权限、创建团队入口」；证据索引 §3 `team-skills-gate` login_blocked。
- **置信度**：不适用
- **缺失证据**：无登录态团队数据；缺成员/角色/创建团队接口证据。
- **后续验证方向**：用户登录并确认后核验团队空间与权限模型。
- **最小权限或资料**：团队/角色数据模型说明（授权后）。

### EX-06 ｜ 跨域：OPTIONS 预检与 CORS 头名
- **结论或问题**：桌面轮廓 `home-nav-footer-1440` 中 7 条 OPTIONS 预检状态均未留存；204 预检状态见于其他场景（`home-nav-mobile-390`、`home-more-dropdown`、`enterprise-detail` 等），不得表述为该 7 条含 204。API 响应头名集合含 `access-control-allow-origin`、`access-control-allow-credentials`、`access-control-allow-headers`、`access-control-allow-methods`、`access-control-max-age`、`access-control-expose-headers`。
- **分类**：A
- **判断依据**：craft `home-nav-footer-1440/**/outline.json` 7 条 OPTIONS 条目（status 未留存）；`home-nav-mobile-390`、`home-more-dropdown`、`enterprise-detail` 等 outline.json 中 204 预检条目；REA `api.skillhub.cn` response `header_names` 聚合；采集配置 `header_values:false`。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对 CORS 配置（允许来源/方法/头/凭据/预检缓存）。
- **最小权限或资料**：网关 CORS 规则只读导出。

### EX-07 ｜ 跨域：CORS 策略取值与强度
- **结论或问题**：允许来源是否通配、是否允许凭据、方法/头白名单范围与预检缓存取值未留存，不能判定策略安全性与暴露面。
- **分类**：C
- **判断依据**：`header_values:false`；主报告未记录 CORS 取值实证。
- **置信度**：不适用
- **缺失证据**：缺响应头取值；仅有头名不足以评估策略强度。
- **后续验证方向**：受控环境复核 CORS 策略与预检结果。
- **最小权限或资料**：网关跨域配置只读导出（授权后）。

### EX-08 ｜ 下载与校验：文件下载 302→对象存储链路
- **结论或问题**：公开链路可确认技能文件经 `/api/v1/skills/{slug}/file?path=...&version=...&namespace=...` 302 跳转至 `*.myqcloud.com` 加速域取回；文件清单接口返回 `count` 与 `files[]{path,sha256,size}`。
- **分类**：A
- **判断依据**：n13_detail_segments 事件 302→200；body `n13_detail_segments__..._files_version_namespace.json`（count=4，文件含 sha256/size）；主报告 §3.4 文件树。
- **置信度**：高-直接观察
- **后续验证方向**：文件访问鉴权、版本与路径遍历防护、下载签名有效期。
- **最小权限或资料**：文件下载接口与桶对象访问策略说明。

### EX-09 ｜ 上传与校验：签名字段与验签文档步骤
- **结论或问题**：公开响应与文档可确认 `/api/v1/open/skills/{slug}/versions/{version}/signature` 返回 `content_hash`、`hash_version`、`key_id`、`payload`、`signature`、`signed`、`signed_at`；验签文档描述四步：取版本签名 → 取平台公钥 → Ed25519 验签 → 内容指纹比对；示例签名 200。
- **分类**：A
- **判断依据**：REA body `n13_detail_segments__..._signat_namespace.json`；文档场景 n14c_docs_signature 与示例 body `..._getnote_versions_1_5_7_signature.json`；主报告 §2.4 文档/签名、§3 验签文档。
- **置信度**：高-直接观察
- **后续验证方向**：受控环境复核公钥分发、签名校验链路与密钥轮换策略。
- **最小权限或资料**：验签实现说明、公钥分发端点文档。

### EX-10 ｜ 上传与校验：签名体系可用性推断
- **结论或问题**：签名体系在实际中可用于内容完整性核验属推断；本轮未执行验签命令。
- **分类**：B
- **判断依据**：签名字段与文档步骤可见；报告 §3.7。
- **置信度**：中
- **推断链**：推断链——字段结构与文档四步流程齐备，符合可工作的签名核验体系形态。
- **替代解释**：替代解释——签名仅为发布时记录的离线快照，实际验签由客户端或独立工具完成；链路有效性未实测。
- **后续验证方向**：受控环境实际验签；公钥与签名匹配关系。
- **最小权限或资料**：公开验签文档与受控环境。

### EX-11 ｜ 上传与校验：公钥端点/密钥轮换/算法细节
- **结论或问题**：公钥获取入口未单独核验，签名算法实现与密钥轮换未在公开证据中确认。
- **分类**：C
- **判断依据**：报告 §3.7 待确认项；无公钥响应。
- **置信度**：不适用
- **缺失证据**：缺公钥分发响应与密钥管理证据；未执行验签。
- **后续验证方向**：公钥端点、算法细节、轮换策略。
- **最小权限或资料**：验签实现说明（授权后）。

### EX-12 ｜ 上传：上传/GitHub 导入 bundle 路径线索
- **结论或问题**：bundle 静态提取出现 `community/skill-icons/upload`、`community/overview-images/upload`、`community/github-import/prepare`、`community/github-import/candidates` 等路径；后端是否存在对应接收/导入能力属推断。本轮未触发任何上传。
- **分类**：B
- **判断依据**：旧证据 `bundle_api_paths.txt` community 段；主报告 §3.13 待确认（发布/上传链路）。
- **置信度**：低
- **推断链**：推断链——bundle 中存在上传与 GitHub 导入准备路径，后端可能存在对应接收/导入能力。
- **替代解释**：替代解释——路径可能对应未开放入口、草稿功能或管理端流程；无 live 上传/导入事件佐证。
- **后续验证方向**：授权后核对上传接口鉴权、校验与回调；不在公网尝试上传。
- **最小权限或资料**：上传接口契约、对象接收与处理流程说明。

### EX-13 ｜ 上传：上传鉴权/限制/扫描/存储
- **结论或问题**：上传鉴权、文件类型/大小限制、病毒扫描与存储位置均未知。
- **分类**：C
- **判断依据**：本轮零上传；无上传请求/响应留存。
- **置信度**：不适用
- **缺失证据**：缺上传请求与处理结果证据；bundle 路径不等于已开放能力。
- **后续验证方向**：上传校验规则、扫描环节、存储落点。
- **最小权限或资料**：上传接口契约与处理流程说明（授权后）。

### EX-14 ｜ 完整性校验：完整性字段与响应头名
- **结论或问题**：公开响应可确认文件条目携带 `sha256`、`size`；`*.myqcloud.com` 主机响应头名含 `x-cos-hash-crc64ecma`、`x-cos-meta-md5`，API/详情响应头名含 `x-content-sha256`、`x-content-size`。
- **分类**：A
- **判断依据**：n13 files body；`*.myqcloud.com` 主机 response `header_names` 聚合；API response 头名集合。
- **置信度**：高-直接观察
- **后续验证方向**：下载后完整性校验逻辑与损坏处置。
- **最小权限或资料**：客户端校验代码路径说明。

### EX-15 ｜ 完整性校验：前端强制校验与后端强制程度
- **结论或问题**：前端是否强制比对哈希、失败如何处理，后端是否强制完整性校验，公开证据未见。
- **分类**：C
- **判断依据**：无客户端校验行为记录；报告 §3.4 限制条件。
- **置信度**：不适用
- **缺失证据**：缺校验行为与处置证据；头名/字段存在不代表强制校验。
- **后续验证方向**：校验触发时机、失败处置、后端校验环节。
- **最小权限或资料**：客户端校验代码路径说明（授权后）。

### EX-16 ｜ 搜索索引：检索参数与响应条目
- **结论或问题**：公开响应可确认列表接口支持 `keyword`、`sortBy`（score/stars/updated_at；trending 标签行为见 BL-003）、分页 `page/pageSize`；响应为服务端 `total` 与条目集合。
- **分类**：A
- **判断依据**：n12_skills_list body `..._api_skills_page_pageSize_sortBy_order.json`（total=236303）；旧证据 s2/s2b/s2c/s2d 排序与搜索；主报告 §3.2、§2.4；证据索引 §5 列表条目。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对检索后端、排序权重与索引更新时机。
- **最小权限或资料**：检索接口参数与排序规则说明。

### EX-17 ｜ 搜索索引：搜索引擎/分词/权重/新鲜度
- **结论或问题**：底层搜索引擎、分词、权重、索引结构与新鲜度无法从公开参数判断。
- **分类**：C
- **判断依据**：仅前端参数与响应字段；报告 §3.2 限制条件。
- **置信度**：不适用
- **缺失证据**：缺索引结构与检索实现证据。
- **后续验证方向**：索引实现、分词策略、权重配置、更新时机。
- **最小权限或资料**：检索后端说明（授权后）。

### EX-18 ｜ 搜索索引：分类标签维度
- **结论或问题**：公开响应可确认全局 `categories` 返回 `count/items`，首项 `pay-skill`；企业专区 `industry-tags` 返回 `items[]{tagKey,displayNameZh,displayNameEn,sortOrder}`。
- **分类**：A
- **判断依据**：n4 body `..._enterprises_industry_tags.json`（items[12]）；旧 p1/categories.json；报告 §3.14。
- **置信度**：高-直接观察
- **后续验证方向**：标签体系与技能/企业的多对多归属规则。
- **最小权限或资料**：分类维度配置说明。

### EX-19 ｜ 内容审核：已读评论审核状态字段
- **结论或问题**：旧证据评论条目含 `status=visible`、`auditStatus=passed`（样本）。
- **分类**：A
- **判断依据**：旧证据 `p1/comments_hot.json`（status/auditStatus 等字段）；主报告 §3.5。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对内容审核状态机与回写接口。
- **最小权限或资料**：审核状态枚举与流程说明。

### EX-20 ｜ 内容审核：审核队列/规则/复审流程
- **结论或问题**：发布后的 `pending_review` 审核队列、人工/自动审核规则、复审流程未验证。
- **分类**：C
- **判断依据**：报告 §3.5、§3.13 待确认（pending_review 审核链路）；无其他状态样本。
- **置信度**：不适用
- **缺失证据**：缺非默认状态样本与审核回写接口证据；bundle 线索不作为后端事实。
- **后续验证方向**：审核状态机、回写接口、人工/自动分流。
- **最小权限或资料**：审核流程说明（授权后）。

### EX-21 ｜ 安全扫描：双引擎扫描字段/主机/状态枚举
- **结论或问题**：公开响应可确认精选批量条目 `securityReports` 含两个引擎：`keen`（报告主机 tix.qq.com，状态 `benign`/「安全，无风险」）与 `sanbu`（报告主机 static.cloudsec.tencent.com，同状态枚举）；字段均为 `reportUrl/status/statusText`。报告外链携带签名参数，取值不收录。
- **分类**：A
- **判断依据**：REA body `n15_area_featured__api_v1_skills_batch.json`；主报告 §3.11/§3.13 安全相关待确认。
- **置信度**：高-直接观察
- **后续验证方向**：核对扫描接入方、触发事件、报告过期与申诉流程。
- **最小权限或资料**：安全扫描集成说明、状态枚举文档。

### EX-22 ｜ 安全扫描：平台环节执行扫描推断
- **结论或问题**：平台在某环节执行安全扫描并回写结果属推断。
- **分类**：B
- **判断依据**：每条技能条目附带两引擎报告链接与状态；报告 §3.13。
- **置信度**：中
- **推断链**：推断链——条目内嵌两引擎报告链接与状态，符合平台扫描后回写结果的形态。
- **替代解释**：替代解释——报告可能来自上游来源同步时附带，而非本平台自研扫描；触发环节未观察。
- **后续验证方向**：扫描接入方与触发事件核对。
- **最小权限或资料**：安全扫描集成说明（授权后）。

### EX-23 ｜ 安全扫描：扫描调度/留存/处置闭环
- **结论或问题**：扫描触发时机、频率、报告留存期、未通过处置未知。
- **分类**：C
- **判断依据**：无任务/调度类事件；报告 §3.13 限制条件。
- **置信度**：不适用
- **缺失证据**：缺扫描调度与处置链路证据。
- **后续验证方向**：调度触发、留存策略、未通过处置与申诉。
- **最小权限或资料**：扫描闭环流程说明（授权后）。

### EX-24 ｜ 密钥管理：平台 API Key 管理端点
- **结论或问题**：bundle 出现 `/api/v1/open/platform/keys` 路径；本轮未访问。列表条目中 `api_key` 为布尔字段（true/false，表示是否提供 API Key），未见任何密钥值。密钥签发、轮换、吊销与权限范围未知。
- **分类**：C
- **判断依据**：旧证据 `bundle_api_paths.txt` open 段；n0 列表 body 中 `api_key` 布尔字段；主报告未记录密钥管理实证。
- **置信度**：不适用
- **缺失证据**：缺密钥管理端点响应；bundle 路径不等于已上线能力；无密钥值留存。
- **后续验证方向**：授权后核对开放平台 Key 生命周期管理。
- **最小权限或资料**：开放平台密钥管理文档。

### EX-25 ｜ 缓存：缓存响应头名与内容指纹
- **结论或问题**：公开响应可确认相关响应头名含 `cache-control`、`etag`、`age`、`expires`、`last-modified`、`is-immutable-in-the-future`、`x-cache-lookup`；旧证据记录文件名 contenthash。各资源是否经缓存层、缓存归属与职责属推断，见 EX-26（B）；缓存策略值见 EX-27（C）。
- **分类**：A
- **判断依据**：SD 静态主机头名聚合；COS 主机 response 头名聚合；`api.skillhub.cn` response 头名聚合；主报告 §2.6 静态资源 contenthash + 长缓存（旧证据）。
- **置信度**：高-直接观察
- **后续验证方向**：核对静态缓存规则、版本失效方式，以及 API 缓存层、键维度与过期策略。
- **最小权限或资料**：CDN/COS/API 缓存配置只读记录。

### EX-26 ｜ 缓存：API 经缓存推断
- **结论或问题**：API 是否经缓存层分发属推断；API 响应头名集合另出现 `cache-control`、`vary`。
- **分类**：B
- **判断依据**：API response 头名聚合；报告 §2.6。
- **置信度**：低
- **推断链**：推断链——API 响应回带 `cache-control/vary` 头名，可能存在网关/CDN 缓存。
- **替代解释**：替代解释——头名可能由网关默认注入，不代表业务响应被缓存；本轮未见缓存命中/失效事件。
- **后续验证方向**：API 缓存层、键维度与失效条件核对。
- **最小权限或资料**：缓存配置只读记录（授权后）。

### EX-27 ｜ 缓存：缓存策略值/命中率/回源
- **结论或问题**：两层 TTL 取值、命中率、回源策略均未留存。
- **分类**：C
- **判断依据**：`header_values:false`；无缓存配置证据。
- **置信度**：不适用
- **缺失证据**：缺头值与缓存配置；头名不足以判断策略。
- **后续验证方向**：TTL、命中率、回源与失效策略。
- **最小权限或资料**：缓存配置只读记录（授权后）。

### EX-28 ｜ 异步任务：异步/任务队列观察
- **结论或问题**：本轮公开浏览未观察到 job/task/轮询/异步结果端点；bundle 中的 GitHub 导入准备、图标/概览图上传、实名结果等可能涉及异步处理，但无 live 任务事件佐证。队列、任务状态回调、重试与幂等均未知。
- **分类**：C
- **判断依据**：本轮 REA/craft 事件清单无任务类端点；bundle 路径字符串（见 EX 上传/登录条）为唯一线索；主报告 §6.3 未登记异步实证。
- **置信度**：不适用
- **缺失证据**：缺任务/轮询/回调事件证据；bundle 字符串不构成异步实证。
- **后续验证方向**：授权后核对异步任务类型、状态接口与失败重试。
- **最小权限或资料**：异步流程与任务状态模型说明。

### EX-29 ｜ 统计聚合：统计字段与快照数值
- **结论或问题**：公开响应中的统计字段与快照数值可确认：技能列表 total（快照约 23.6 万量级）、企业 total=2205、大赛 entryCount=1432、totalAuthors=1052、校园热度 total=495、获奖 gold/silver/bronze 各 5；条目级 downloads/stars/joinedAt/trasceScore，企业 totalDownloads/totalStars/followersCount。统计值的计算位置与口径见 EX-30（B）、EX-31（C）。
- **分类**：A
- **判断依据**：n0/n4/n8/n9/n10 bodies（证据索引 §5 逐文件字段）；主报告 §3.14、§3.17。
- **置信度**：高-直接观察
- **后续验证方向**：核对统计字段来源、更新频率与计数规则。
- **最小权限或资料**：统计口径与数据同步说明。

### EX-30 ｜ 统计聚合：服务端聚合计算推断
- **结论或问题**：统计值由服务端计算还是预存快照属推断。
- **分类**：B
- **判断依据**：响应直接回带 total/计数字段；报告 §3.14、§3.17。
- **置信度**：中
- **推断链**：推断链——列表/榜单直接回带聚合计数，符合服务端实时或近实时聚合形态。
- **替代解释**：替代解释——计数为预先写入的冗余快照或前端累加展示；本轮无刷新前后对照与任务事件佐证。
- **后续验证方向**：计数来源与更新时机核对。
- **最小权限或资料**：统计口径说明（授权后）。

### EX-31 ｜ 统计聚合：聚合口径/实时性/去重/防护
- **结论或问题**：统计口径、实时性、去重与刷量防护未知。
- **分类**：C
- **判断依据**：报告 §3.14、§3.17 限制条件。
- **置信度**：不适用
- **缺失证据**：缺计数口径与一致性对照证据。
- **后续验证方向**：去重规则、更新频率、刷量防护。
- **最小权限或资料**：统计口径与同步说明（授权后）。

### EX-32 ｜ 用量预估：Token 用量预估字段与备注
- **结论或问题**：公开响应可确认详情 `token-usage` 返回 `available/found/estimated/model/queryType/usage/requestId/referenceNote/updatedAt`；`model` 标签为 DeepSeek V4 Flash，`referenceNote` 明确标注该值为沙箱加载测试的参考估算，实际消耗随模型/Agent/环境变化。
- **分类**：A
- **判断依据**：REA body `n13_detail_segments__..._token_usage_namespace.json`；主报告 §3.3 详情段。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对用量估算逻辑与计费关联。
- **最小权限或资料**：用量预估模型与计费规则说明。

### EX-33 ｜ 用量预估：真实计费/配额/扣减
- **结论或问题**：真实计费、配额扣减与套餐未知。
- **分类**：C
- **判断依据**：无计费/配额类接口轮廓；报告 §3.3 限制条件。
- **置信度**：不适用
- **缺失证据**：缺计费/配额事件证据；参考估算不等于实际消耗。
- **后续验证方向**：计费关联、配额扣减、套餐规则。
- **最小权限或资料**：计费规则说明（授权后）。

### EX-34 ｜ 支付/订单：SkillPay 公开落地边界
- **结论或问题**：公开页面可确认 `/skillpay` 为公开招商/说明落地页；付费技能复用普通技能框架 `/skills?category=pay-skill&sortBy=score`。
- **分类**：A
- **判断依据**：REA n6_skillpay body/dom；craft `evidence/skillpay-landing/`、`skillpay-pay-skill-list/`；旧 bundle `precheck-alipay` 路径（仅线索）；主报告 §3.15、§6.4 SkillPay 行。
- **置信度**：高-直接观察
- **后续验证方向**：需用户登录并确认卖家/买家视角范围后，再核对下单与成交链路；本轮不接触支付。
- **最小权限或资料**：支付流程说明、订单模型文档（授权后）。

### EX-35 ｜ 支付/订单：支付网关/渠道/订单状态/清结算
- **结论或问题**：本轮未观察到订单、支付、商户、成交、退款类接口轮廓；bundle 出现 `community/skills/precheck-alipay` 路径字符串。支付网关、渠道、订单状态机、清结算全部无法验证，不做推断。
- **分类**：C
- **判断依据**：报告 §3.15 限制条件；无订单/支付接口轮廓；bundle 路径仅为线索。
- **置信度**：不适用
- **缺失证据**：缺订单/支付/商户/成交事件；bundle 字符串不构成支付能力实证。
- **后续验证方向**：下单与成交链路；商户入驻；渠道与结算。
- **最小权限或资料**：支付流程说明（授权后；登录确认范围）。

### EX-36 ｜ 支付/订单：付费技能价格/成交字段缺失
- **结论或问题**：craft 付费技能列表未取得价格、调用量、购买按钮正文；REA 留存正文中亦未定位到价格/订单字段。付费技能对外展示了哪些商业化字段未知。
- **分类**：C
- **判断依据**：主报告 §3.15 限制「卡片调用量/收益为自标示例数据，不能当作真实业务基线」；证据索引 §5 无价格类 body。
- **置信度**：不适用
- **缺失证据**：缺价格/订单字段响应；示例文案不能作为业务基线。
- **后续验证方向**：REA 式正文复核付费技能列表与详情商业化字段。
- **最小权限或资料**：付费技能字段清单。

### EX-37 ｜ 第三方依赖：第三方主机分群/类型/计数
- **结论或问题**：公开页面引用的非本站主机分群可确认：微信生态 `open.weixin.qq.com`、`res.wx.qq.com`、`identity.tencent.com`、`support.weixin.qq.com`；遥测 `otheve.beacon.qq.com`、`oth.str.beacon.qq.com`、`rumt-zh.com`；字体 `fonts.googleapis.com`；安全报告 `tix.qq.com`、`static.cloudsec.tencent.com`；对象存储 `*.myqcloud.com`（见 SD 对象存储条）。运行时脚本/样式来自 `tam.cdn-go.cn`、`res.wx.qq.com` 与 Google Fonts；另观察到命名含 OneID/prod 字样的图片域（主机名含 prod 标识，账号后缀脱敏，完整名见 REA 聚合）与 `identity.tencent.com` 图片请求；该域 ACL 与用途未确认。遥测上报查询串按 craft 口径不保留。
- **分类**：A
- **判断依据**：REA results 事件主机聚合（含 resource_type=script/stylesheet/image 与计数）；craft outline `other_hosts` 计数；craft README「telemetry/beacon 主机只保留主机名计数，不保留查询串」。
- **置信度**：高-直接观察
- **后续验证方向**：核对第三方接入清单与数据共享合规用途；第三方脚本版本、SRI 与加载策略；身份素材域存储内容、访问权限与是否含个人信息。
- **最小权限或资料**：第三方依赖与数据流向说明、前端依赖清单、身份素材存储说明（脱敏）。

### EX-38 ｜ 第三方依赖：外部分发与身份素材用途推断
- **结论或问题**：第三方 script/stylesheet 被文档引用 → 前端运行时依赖外部分发；OneID 命名域 + 身份域图片被引用 → 可能与身份/头像素材相关。归属与用途属推断。
- **分类**：B
- **判断依据**：EX 第三方主机 resource_type 聚合；报告 §2.6。
- **置信度**：中
- **推断链**：推断链——script/stylesheet 指向外部主机，头像/身份图片指向 OneID 命名域与身份域，符合外部运行时依赖与身份素材分发形态。
- **替代解释**：替代解释——部分资源可能仅在扫码弹窗等特定交互时加载；该命名域也可能是通用头像 CDN 或第三方登录素材；用途与 ACL 未实测。
- **后续验证方向**：第三方接入清单、身份素材用途与存储权限。
- **最小权限或资料**：第三方依赖说明（授权后）。

### EX-39 ｜ 第三方依赖：SRI/版本锁定/素材权限
- **结论或问题**：第三方脚本 SRI 完整性校验、版本锁定、素材存储内容与访问权限未观察到，无法判断。
- **分类**：C
- **判断依据**：公开证据未见 SRI 记录；素材内容未留存。
- **置信度**：不适用
- **缺失证据**：缺 SRI/版本锁定与素材存储证据。
- **后续验证方向**：脚本来源、版本锁定、SRI/哈希校验；素材存储权限。
- **最小权限或资料**：前端供应链清单与构建校验配置（授权后）。

### EX-40 ｜ 公开配置：壳内联非敏感配置键
- **结论或问题**：公开页面可确认壳内联非敏感配置键 `G_captchaAppId`（腾讯验证码站点 appid，公开站点标识，非密钥）；`G_user_info` 为壳内占位，值不记录。
- **分类**：A
- **判断依据**：REA DOM `n0_smoke.html`、`n10_contest_winners.html`、`n11_hermes.html` 内联键；主报告 §2.6。
- **置信度**：高-直接观察
- **后续验证方向**：核对前端配置注入方式与敏感键隔离。
- **最小权限或资料**：前端公网配置项清单。

### EX-41 ｜ 公开配置：运行时配置全貌
- **结论或问题**：其余运行时配置（功能开关、环境标识）未留存，无法判断。
- **分类**：C
- **判断依据**：报告 §2.6 限制条件；无配置正文。
- **置信度**：不适用
- **缺失证据**：缺运行时配置正文；占位值不记录。
- **后续验证方向**：配置注入方式、功能开关、环境标识。
- **最小权限或资料**：前端配置清单（授权后）。

### EX-42 ｜ 证据卫生：留存证据敏感值检查结论
- **结论或问题**：基于采集配置与留存扫描可确认：本轮证据采集 `request_body:false`、`header_values:false`；未记录 Cookie/Token/认证头取值/验证码/设备标识；一次性 state/ts 已置 `<redacted>`；留存 body/DOM 扫描未见明文密码、API Key 或私钥值（apikey/api_key 仅命中布尔字段）。
- **分类**：A
- **判断依据**：场景输入 `capture.network` 配置；`rea/tools/sanitize.mjs`；craft README 口径；bodies/dom 关键字扫描。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核验客户端存储、令牌生命周期与登出清理。
- **最小权限或资料**：前端存储与会话管理说明。

### EX-43 ｜ 证据卫生：客户端存储与会话持久化
- **结论或问题**：客户端 localStorage/会话存储未单独核验，不能断言无敏感落地。
- **分类**：C
- **判断依据**：本轮未执行客户端存储检查；报告 §3.12 限制条件。
- **置信度**：不适用
- **缺失证据**：缺客户端存储快照证据；不能据此断言存储安全。
- **后续验证方向**：存储内容、令牌生命周期、登出清理。
- **最小权限或资料**：前端存储与会话说明（授权后）。

### EX-44 ｜ 签名外链：签名参数名可见
- **结论或问题**：公开响应可确认企业资料与安全报告外链 query 携带对象存储/云安全报告签名参数（`q-ak`、`q-sign-time`、`q-sign-algorithm` 一类）；取值按卫生要求不收录。
- **分类**：A
- **判断依据**：n15 batch body `securityReports.*.reportUrl`；n0/n4/n5 企业 body 内报告/图标外链；URL query 参数名见于留存文件，值不重复。
- **置信度**：高-直接观察
- **后续验证方向**：核对签名 URL 签发方、有效期与最小权限；评估外链是否泄露内部标识。
- **最小权限或资料**：对象存储/报告外链签名策略说明。

### EX-45 ｜ 签名外链：签名 URL 类型/有效期/权限
- **结论或问题**：这些是长期有效凭证还是限时签名、是否应由后端代理签发、权限范围多大，公开证据无法判定。
- **分类**：C
- **判断依据**：参数名可见但取值不收录；无签名策略配置。
- **置信度**：不适用
- **缺失证据**：缺签名策略与有效期证据；参数名不等于凭证类型。
- **后续验证方向**：签发方、有效期、对象最小权限。
- **最小权限或资料**：签名策略说明（授权后）。

### EX-46 ｜ 可观测性：请求追踪标识头名/字段
- **结论或问题**：公开响应可确认 API/站点响应头名出现 `x-request-id`、`x-trace-id`、`eo-log-uuid`、`x-nws-log-uuid`、`x-cos-request-id`、`x-cos-trace-id`；响应正文亦含 `requestId`（token-usage）、`traceId`（recommendations）。
- **分类**：A
- **判断依据**：api/www/COS response 头名聚合；n13 token-usage body `requestId`、recommendations body `traceId`。
- **置信度**：高-直接观察
- **后续验证方向**：核对日志采集、关联键与保留策略。
- **最小权限或资料**：可观测性字段说明（脱敏日志样例）。

### EX-47 ｜ 可观测性：日志体系/采样/留存
- **结论或问题**：日志后端、链路采样率、保留期与跨服务关联未知。
- **分类**：C
- **判断依据**：仅头名/字段可见；无日志系统证据。
- **置信度**：不适用
- **缺失证据**：缺日志后端与留存策略证据。
- **后续验证方向**：采集链路、采样率、保留期、关联键。
- **最小权限或资料**：可观测性说明（授权后）。

### EX-48 ｜ 遥测：前端遥测上报主机/类型/状态
- **结论或问题**：公开请求可确认 `otheve.beacon.qq.com`、`oth.str.beacon.qq.com`（fetch，200）与 `rumt-zh.com`（xhr，200/204）被用于前端上报。
- **分类**：A
- **判断依据**：REA 主机聚合；craft outline `other_hosts`；craft README 遥测口径。
- **置信度**：高-直接观察
- **后续验证方向**：核对遥测事件清单、数据主体与隐私声明一致性。
- **最小权限或资料**：遥测接入说明与隐私政策对应章节。

### EX-49 ｜ 遥测：上报字段/范围/用途/合规
- **结论或问题**：上报字段、采集范围、用途与合规依据未留存。
- **分类**：C
- **判断依据**：遥测查询串按口径不保留；无上报正文。
- **置信度**：不适用
- **缺失证据**：缺上报内容与用途证据；主机存在不代表上报范围。
- **后续验证方向**：事件清单、数据主体、隐私声明对应。
- **最小权限或资料**：遥测接入与隐私说明（授权后）。

### EX-50 ｜ 容量可用性：公开状态快照
- **结论或问题**：公开 GET 多数 200，存在瞬时 503 重试自愈（见 SD 边缘条目）；状态快照可确认。
- **分类**：A
- **判断依据**：craft README 瞬时 503 记录；REA 状态计数；主报告 §7.1 不支持部署架构结论。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对容量指标、限流与降级配置。
- **最小权限或资料**：容量与可用性配置只读记录。

### EX-51 ｜ 容量可用性：副本/弹性/降级/容灾/限流
- **结论或问题**：未做压测、并发或故障注入。副本数、弹性伸缩、降级策略、容灾与限流配置均无证据。
- **分类**：C
- **判断依据**：无压测/并发事件；报告 §7.1。
- **置信度**：不适用
- **缺失证据**：缺容量与可用性证据；状态快照不能反推弹性策略。
- **后续验证方向**：容量指标、限流、降级、容灾配置。
- **最小权限或资料**：容量与可用性配置只读记录（授权后）。

### EX-52 ｜ 多端分发：双宽度前端取证
- **结论或问题**：公开取证可确认桌面 1440 与移动 390 双宽度完成前端取证；插件/MCP 移动宽度由 craft 补证。
- **分类**：A
- **判断依据**：主报告 §2.7；REA n1/n2；craft plugins-mobile-390、mcp-mobile-390。
- **置信度**：高-直接观察
- **后续验证方向**：核对是否存在端标识分流或灰度发布。
- **最小权限或资料**：发布与端适配配置说明。

### EX-53 ｜ 多端分发：后端多端分流/灰度
- **结论或问题**：未观察到按端分流的后端接口或独立站点；后端是否区分端适配未知。
- **分类**：C
- **判断依据**：无端标识分流请求证据；报告 §2.7 限制条件。
- **置信度**：不适用
- **缺失证据**：缺后端分流证据；前端宽度差异不等于后端分流。
- **后续验证方向**：端标识分流、灰度发布策略。
- **最小权限或资料**：发布与端适配配置说明（授权后）。

### EX-54 ｜ 一致性：只读批量 POST 语义
- **结论或问题**：公开响应可确认 `POST /api/v1/skills/batch` 语义为公开批量读取（返回 `count/items/missing`），非写入；本轮未扩大 POST 使用。
- **分类**：A
- **判断依据**：n15_area_featured body `..._skills_batch.json`（count=10，missing=[]）；旧专家包 batch 同性质（旧证据 s12）；主报告 §2.4。
- **置信度**：高-直接观察
- **后续验证方向**：核对该接口鉴权边界与批量规模限制。
- **最小权限或资料**：批量读取接口契约。

### EX-55 ｜ 一致性：写操作幂等与去重
- **结论或问题**：本轮无任何写请求；收藏、评论、发布、投票、报名、关注等写操作的幂等键、去重策略、重试安全与并发控制均无法验证。
- **分类**：C
- **判断依据**：主报告 §2.5 写操作未触发；§6.4 登录协作表；本轮结果无写类事件。
- **置信度**：不适用
- **缺失证据**：缺写请求与并发事件；无幂等/去重证据。
- **后续验证方向**：用户登录并确认后，在受控范围核对写接口幂等设计。
- **最小权限或资料**：写接口幂等与状态机说明。

### EX-56 ｜ 一致性：三处一致性现象记录
- **结论或问题**：公开观察到三处待解释现象：① craft 企业轮播出现 `org-bv6b8qcb` 卡片，但详情落地「该企业不存在」；② 大赛 `seasons` 接口本页被请求两次；③ 公开请求携带参数名 `trasce`，接口仍返回 200。现象本身可确认，根因不能定性；`trasce` 参数命名原因留 EX-57（B）。
- **分类**：A
- **判断依据**：主报告 §3.14 异常点、§3.17 异常点；REA n8 events（seasons 双请求）；craft `enterprise-detail` 两个运行目录；实测参数名 `trasce`（保留原始拼写，不改写）。
- **置信度**：高-直接观察
- **后续验证方向**：核对列表与详情数据源一致性、缓存失效与软删除标记。
- **最小权限或资料**：数据同步与缓存一致性说明。

### EX-57 ｜ 一致性：缓存/索引延迟可能解释
- **结论或问题**：上述现象可能由缓存/索引延迟、数据下线、前端字段命名遗留等原因造成；具体根因属推断，并列替代原因。
- **分类**：B
- **判断依据**：三处现象记录；报告 §6.2/§6.3。
- **置信度**：低
- **推断链**：推断链——卡片在列表出现而详情不存在、接口被重复请求、参数拼写遗留，均符合缓存/索引延迟或数据下线的常见表现。
- **替代解释**：替代解释——可能为软删除未从列表移除、前端字段命名遗留、索引与详情库不同步等；公开证据不能定性到任一原因。
- **后续验证方向**：列表与详情数据源一致性、缓存失效、软删除标记核对。
- **最小权限或资料**：数据同步与缓存一致性说明（授权后）。

### EX-58 ｜ 安全响应头：安全响应头名可见
- **结论或问题**：公开响应可确认 API 与站点响应头名集合出现 `content-security-policy`、`x-frame-options`、`x-content-type-options`、`referrer-policy`、`permissions-policy`、`strict-transport-security`、`x-xss-protection`、`x-dns-prefetch-control`、`x-download-options`。
- **分类**：A
- **判断依据**：`api.skillhub.cn` 与 `www.skillhub.cn` response `header_names` 聚合；采集 `header_values:false`。
- **置信度**：高-直接观察
- **后续验证方向**：授权后核对安全头完整指令与缺失项；不在公网做绕过测试。
- **最小权限或资料**：网关安全头配置只读导出。

### EX-59 ｜ 安全响应头：头策略强度/缺失/可绕过性
- **结论或问题**：头取值未留存，不能判定指令强度、是否缺失关键指令或是否可被绕过。
- **分类**：C
- **判断依据**：`header_values:false`；无策略配置证据。
- **置信度**：不适用
- **缺失证据**：缺头取值；仅有头名不足以评估策略强度。
- **后续验证方向**：安全头完整指令、缺失项、可绕过性评估（受控环境）。
- **最小权限或资料**：网关安全头配置只读导出（授权后）。

### EX-60 ｜ 供应链：第三方脚本供应链依赖推断
- **结论或问题**：页面引用外部 CDN 脚本/样式，供应链完整性依赖 CDN 与集成流程；公开证据未见 SRI 完整性校验记录。外部脚本被篡改或 CDN 账号失陷的影响面属供应链风险，本轮不做可用性/完整性探测。
- **分类**：B
- **判断依据**：EX 第三方主机 resource_type 聚合；主报告 §2.6 前端依赖未独立复核。
- **置信度**：中
- **推断链**：推断链——依赖外部 CDN 分发运行时脚本，完整性依赖 CDN 可用性与集成流程。
- **替代解释**：替代解释——脚本可能经自建缓存代理分发，完整性由构建期锁定保证（未核验）；本轮无 SRI/版本锁定证据。
- **后续验证方向**：核对第三方脚本来源、版本锁定与 SRI/哈希校验。
- **最小权限或资料**：前端供应链清单与构建校验配置。

### EX-61 ｜ 跨域暴露面：CORS 暴露面评估
- **结论或问题**：API 响应携带 CORS 头名并响应 OPTIONS 预检；是否允许任意来源、是否携带凭据、方法/头白名单范围，因头值未留存而无法评估暴露面。
- **分类**：C
- **判断依据**：CORS 头名与预检轮廓；主报告未记录 CORS 取值实证。
- **置信度**：不适用
- **缺失证据**：缺头取值；暴露面无法评估。
- **后续验证方向**：授权后在受控环境复核 CORS 策略与预检结果。
- **最小权限或资料**：网关跨域配置只读导出。

### EX-62 ｜ 对象存储暴露面：公开对象存储读取面
- **结论或问题**：图标/文件/报告经 COS 公开外链可读；桶是否允许未授权列举、是否存在越权读写、对象级 ACL 如何配置，本轮未测试（也不允许枚举/探测）。
- **分类**：C
- **判断依据**：对象存储主机与 302 链路；签名外链条目；主报告边界约束。
- **置信度**：不适用
- **缺失证据**：缺桶 ACL 与鉴权证据；未做列举/越权探测。
- **后续验证方向**：授权后核对桶 ACL、读写鉴权与公开对象清单。
- **最小权限或资料**：对象存储权限策略只读导出（授权后）。

### EX-63 ｜ UGC 展示面：用户生成内容展示面
- **结论或问题**：技能、评论、图标、企业资料、人设卡片、大赛作品经公开列表/详情展示；输入校验、输出编码、上传限制与审核闭环在未授权范围不实测。此处仅登记暴露面，不作 XSS/上传漏洞断言。
- **分类**：C
- **判断依据**：审核字段条目；上传线索；主报告 §3.2–3.17 各公开模块。
- **置信度**：不适用
- **缺失证据**：缺输入输出处理实测证据；不作漏洞断言。
- **后续验证方向**：授权后按受控用例核对输入输出编码与内容过滤。
- **最小权限或资料**：内容输入输出处理说明。

### EX-64 ｜ 会话安全：登录与会话安全面
- **结论或问题**：会话建立、回调回跳、令牌存储、登出、换绑与会话固定/过期策略均未验证；不评估会话强度。
- **分类**：C
- **判断依据**：主报告 §3.12 限制条件；§6.4 登录协作表；本轮未执行回调。
- **置信度**：不适用
- **缺失证据**：缺会话建立与存储证据；不评估会话强度。
- **后续验证方向**：用户手动登录并确认范围后，核对会话生命周期与绑定流程。
- **最小权限或资料**：会话与认证流程说明（授权后）。

## 8. P0/P1/P2 关键未知项（UK）

> UK 条目分类均为 C；每条含结论、判断依据、缺失证据、后续验证方向与最小权限/资料，固定优先级，本轮不自行登录验证。

### UK-01 ｜ 登录后业务与权限：登录后业务与权限链路
- **结论或问题**：登录后业务与权限：团队技能、大赛我的作品/投稿、收藏/评论回写、发布审核、SkillPay 卖家与成交链路，全部未接触。
- **优先级**：P0
- **分类**：C
- **判断依据**：主报告 §6.4 登录协作表；craft `team-skills-gate` login_blocked；REA n7b/n7c/n11 401 轮廓；本轮无登录态会话。
- **置信度**：不适用
- **缺失证据**：缺登录态会话；写接口与角色模型未接触。
- **关联条目**：EX-02/05/19/20/34/35/55/64
- **后续验证方向**：需用户手动登录并明确确认范围后，逐一核对写接口、角色模型与权限边界；本轮不索要凭据、不绕过鉴权。
- **最小权限或资料**：登录态会话结构、写接口契约、角色权限表（用户授权后）。

### UK-02 ｜ 支付/订单/商户：支付/订单/商户链路
- **结论或问题**：支付网关、渠道、订单状态机、清结算、价格字段全部未验证。
- **优先级**：P0
- **分类**：C
- **判断依据**：主报告 §3.15；证据索引 §5 无价格/订单类 body；bundle `precheck-alipay` 仅为字符串线索。
- **置信度**：不适用
- **缺失证据**：无任何订单/支付接口轮廓；bundle 字符串不等于已上线能力。
- **关联条目**：EX-34/35/36
- **后续验证方向**：下单/成交/商户入驻/结算链路复核（买家/卖家视角分别授权后）。
- **最小权限或资料**：支付流程说明、订单模型文档（授权后）。

### UK-03 ｜ 部署与技术栈：后端部署与技术栈
- **结论或问题**：语言/框架/服务拆分/数据库/缓存/队列/容器编排/云区域/真实位置无法判定。
- **优先级**：P1
- **分类**：C
- **判断依据**：留存证据仅主机名、资源类型、头名与响应字段；`server` 头取值未保留；主报告 §7.1。
- **置信度**：不适用
- **缺失证据**：无 server 取值、无仓库/镜像/部署文档。
- **关联条目**：SD-02/10；EX-28/50
- **后续验证方向**：授权后核对部署配置、环境清单、仓库与镜像；不得从公网指纹反推拓扑。
- **最小权限或资料**：部署架构说明、环境清单、仓库只读访问（授权后）。

### UK-04 ｜ 搜索与统计口径：搜索索引与统计口径
- **结论或问题**：搜索引擎、分词、排序权重、total 实时性/去重、trasceScore 计算方式未知。
- **优先级**：P1
- **分类**：C
- **判断依据**：仅前端参数与响应字段；无索引/聚合实现证据；报告 §3.2、§3.17。
- **置信度**：不适用
- **缺失证据**：缺索引结构、聚合任务与计分规则证据。
- **关联条目**：EX-16/17/29
- **后续验证方向**：索引实现、分词权重、计数去重与 trasceScore 计算口径核对。
- **最小权限或资料**：检索与统计口径说明（授权后）。

### UK-05 ｜ 上传/审核/扫描闭环：上传/审核/扫描闭环
- **结论或问题**：上传鉴权与校验、审核队列、扫描触发时机与报告留存、密钥管理端点未访问。
- **优先级**：P1
- **分类**：C
- **判断依据**：bundle 路径线索为主；无上传/审核/扫描后台流程事件；报告 §3.13、§3.8。
- **置信度**：不适用
- **缺失证据**：后台流程未访问；bundle 线索未形成 live 事件。
- **关联条目**：EX-12/19/21/24
- **后续验证方向**：上传校验、审核状态机、扫描调度与密钥生命周期受控核对。
- **最小权限或资料**：上传/审核/扫描/密钥管理流程说明（授权后）。

### UK-06 ｜ 配置与秘密：配置与秘密相关未知项
- **结论或问题**：rainbow 配置返回内容、签名外链密钥类型/有效期、CORS 与安全头策略值、客户端存储未核验。
- **优先级**：P1
- **分类**：C
- **判断依据**：响应头值与配置正文未留存；客户端存储未单独核验；报告 §2.6、§3.12。
- **置信度**：不适用
- **缺失证据**：缺响应头值与配置正文；客户端存储快照缺失。
- **关联条目**：SD-11；EX-40/42/44/58/61
- **后续验证方向**：配置正文、签名策略、CORS/安全头取值、客户端存储受控核对。
- **最小权限或资料**：网关配置导出、前端存储与会话说明（授权后）。

### UK-07 ｜ 异步任务与外部集成：异步任务与外部集成
- **结论或问题**：GitHub 导入、图标/概览图上传后处理、实名 faceid、短信/GitHub OAuth 无 live 任务/流程事件。
- **优先级**：P2
- **分类**：C
- **判断依据**：bundle 路径字符串；本轮事件清单无任务/回调端点；报告 §6.3。
- **置信度**：不适用
- **缺失证据**：无 live 任务/流程事件；bundle 字符串不构成实证。
- **关联条目**：EX-04/12/28
- **后续验证方向**：异步任务类型、状态接口、外部集成回调受控核对。
- **最小权限或资料**：异步流程与任务状态模型说明（授权后）。

### UK-08 ｜ 活动与占位路由：活动专区/占位路由/站内入口
- **结论或问题**：618/gaokao/miniprogram 渲染与数据源、about/updates 下线原因、Hermes 活动路径有效期、LoopForge 站内入口未确认。
- **优先级**：P2
- **分类**：C
- **判断依据**：活动专区 REA 仅 CSR 壳；LoopForge 站内零证据；about/updates 为 404 占位组件；报告 §3.14、§3.16、§3.18、§4.2。
- **置信度**：不适用
- **缺失证据**：缺活动专区正文与 LoopForge 站内证据；活动配置与有效期不可见。
- **关联条目**：SD-07；主报告 §6.3
- **后续验证方向**：活动专区字段级复核；占位路由状态；Hermes 有效期；LoopForge 站内入口线索。
- **最小权限或资料**：游客态页面轮廓；隐藏路由需授权或登录后确认。

### UK-09 ｜ 缓存与一致性：缓存与一致性
- **结论或问题**：API 缓存策略/TTL、列表与详情缓存一致性、企业卡片-详情不一致根因未明。
- **优先级**：P2
- **分类**：C
- **判断依据**：无缓存配置与数据链路证据；三处现象已记录但根因未定性；报告 §6.2/§6.3。
- **置信度**：不适用
- **缺失证据**：缺缓存配置与一致性链路证据。
- **关联条目**：EX-25/26/27/56/57
- **后续验证方向**：API 缓存键维度/TTL、列表详情一致性、软删除标记核对。
- **最小权限或资料**：缓存配置与数据同步说明（授权后）。

### UK-10 ｜ 第三方遥测与身份素材：第三方遥测与 OneID 用途
- **结论或问题**：上报事件范围、数据主体、身份素材存储权限未知。
- **优先级**：P2
- **分类**：C
- **判断依据**：遥测查询串与素材内容未留存；craft README 遥测口径；报告 §2.6。
- **置信度**：不适用
- **缺失证据**：缺上报内容与素材存储证据。
- **关联条目**：EX-37/48
- **后续验证方向**：遥测事件清单、数据主体、身份素材存储权限与隐私声明对应核对。
- **最小权限或资料**：遥测接入与数据流向说明（授权后）。

## 9. 固定四段安全验证顺序（不得跳级）

1. **现有证据复核（纯本地，不发请求）**：复查 REA `evidence/network/bodies|dom|results`、craft `evidence/**/outline.json` 与 scenarios、旧证据 `p1/`、`p1_rerun/` 与 `bundle_api_paths.txt`、`bundle_api_base.txt`；逐条比对本清单引用是否可回溯到具体场景/文件/接口/头名；标注 A/B/C 与置信度，不补充新公网结论。
2. **公开文档/OpenAPI/正常页面交互（游客态）**：在不登录、不枚举目录/端口/子域、不探测漏洞的前提下，用正常浏览复核公开端点、验签/指南文档、公开列表与详情；仅记录可见行为与公开响应；未观察到的接口继续标 C。
3. **用户授权并提供后端资料或测试环境**：取得明确授权后，核对部署配置、环境变量、OpenAPI/网关配置、CORS 与安全头取值、缓存/队列/数据库与对象存储策略；**任何需要登录的验证（不仅写操作），必须先通过 Main 请求用户手动登录并确认范围**，不索要凭据、不绕过鉴权。
4. **数据库迁移/schema/部署配置核验（受控环境）**：在最小权限下核对表结构、索引、迁移脚本、对象存储 ACL、密钥与签名配置、审核与安全扫描联动；输出复核结论，不越权访问业务数据。

## 10. 与整站报告/矩阵/证据索引的追溯说明

- 整站三份既有产物（同目录可见文件名 ↔ 本地 artifact 路径映射，本轮未改动）：
  - `SkillHub整站_REA与craft-anything双工具逆向分析报告.md` ↔ `artifacts/skillhub-full-site-reverse-analysis.md`（§3.1–3.18 模块分项、§4.3 逐行矩阵、§5 覆盖矩阵、§6.3/§6.4 未验证项与登录协作表）。
  - `SkillHub整站_双工具交叉验证矩阵.json` ↔ `artifacts/cross-tool-matrix.json`（modules / page_matrix / login_collaboration / weak_gaps）。
  - `SkillHub整站_证据定位索引.md` ↔ `artifacts/report-evidence-index.md`（§2 REA 场景、§3 craft 场景、§4 旧证据映射、§5 响应正文定位、§6 路由与壳扫描、§7 卫生与不可定位项）。
- 证据包 zip（本地文件名 ↔ 原始上传名，路径见证据索引 §1）：
  - REA 证据 zip：`rea-evidence-6.10.1.zip`（原始上传名 `skillhub-evidence.zip`），`site-reverse-expansion/rea/rea-evidence-6.10.1.zip`。
  - craft 证据 zip：`craft-site-expansion-evidence.zip`（原始上传名 `craft-anything-skillhub-evidence.zip`），`site-reverse-expansion/craft/craft-site-expansion-evidence.zip`。
- REA 证据根：`site-reverse-expansion/rea/`（`scenario-index.json`、`run-summary.md`、`evidence/network/bodies/`、`evidence/network/dom/`、`evidence/results/`）；craft 证据根：`site-reverse-expansion/craft/`（`scenario-index.json`、`run-summary.md`、`scenarios/`、`evidence/`）。
- 旧证据映射：`agents/s_000VwZHm36s/artifacts/legacy-evidence-map.json` 与 `.md`；旧 REA 正文 `rea/reference-old/old-zip/rea/p1/`、`p1_rerun/`。
- 证据限制：`community total=172927` 仅见于三处 `rea/scenario-index.json` 的 `observed_response_fields` 抽取摘要；n0/n1/n2 三个 `..._source.json` 留存正文（`n0_smoke__api_skills_page_pageSize_source.json`、`n1_nav_desktop_menus__api_skills_page_pageSize_source.json`、`n2_nav_mobile_menu__api_skills_page_pageSize_source.json`）均被 enterprise total=90122 覆盖，community 正文未独立留存，不将这些 body 作为两个 total 的直接正文证据。
- 本清单未引用任何用户自有项目实现；所有后端推断均来自上述公开证据。
