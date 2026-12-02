# 网络请求 / 响应字段摘要（脱敏）

- 采集方式：已登录受控浏览器内的正常页面加载与只读切换；仅记录观察到的方法、路径、查询参数、状态与可见字段轮廓。
- 未读取/导出 Cookie、Token、Authorization、localStorage、会话文件；证据中不保留认证值。
- 账号标识已脱敏：当前账号句柄记为 `user_<REDACTED>`，其绑定 GitHub 记为 `gh_<REDACTED>`；其他用户/企业 ID 以 `<ID>` / `<REDACTED>` 代替。
- 工具限制：`bu.http_get` 直连未携带浏览器会话，对需鉴权接口返回 `401 Authorization Required`（如 `/contest/my-entries`、`/activity/20260415/*`）；这些接口的字段轮廓以浏览器已渲染 DOM 为准，未在会话外重放。

## 1. 鉴权 / 账号

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/v1/auth/me` | ok | 页面侧用于判断登录态；响应体未在会话外读取 |
| GET | `/api/v1/auth/realname/status` | ok | 实名认证状态 |
| GET | `/api/v1/auth/github/status` | ok | GitHub 绑定状态（已绑定，昵称已脱敏） |
| OPTIONS/GET | `/api/v1/auth/wechat/qrcode` | ok/inflight | 被动预加载的微信扫码登录入口，未交互 |

## 2. 通知

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/v1/notifications?limit=20` | ok | 通知列表；面板渲染为“暂无通知” |
| GET | `/api/v1/notifications/unread-count` | ok | 未读数 |

## 3. 个人工作台

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at` | ok | 我的 Skills 列表；当前账号 0 个已发布 |
| GET | `/api/v1/categories` | ok | 场景分类选项 |

## 4. 目录与广场

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/skills?page=&pageSize=&sortBy=&order=&keyword=&source=` | ok | 技能列表；`pageSize=24`，滚动加载到 `page=2`；含 `keyword` 搜索、`source` 来源 |
| GET | `/api/v1/plugins?page=1&page_size=24&sort=stars&scope=verified` | ok | Plugin 广场列表 |
| GET | `/api/v1/plugins/categories` | ok | Plugin 分类 |
| GET | `/api/v1/skillsets?page=1&pageSize=200` | ok | 专家包组合列表 |
| GET | `/api/v1/showcase/trending` | ok | 首页趋势展示 |

## 5. 企业专区

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/v1/enterprises?sort=downloads&page=1&pageSize=18` | ok | 企业列表 |
| GET | `/api/v1/enterprises/featured?pageSize=5\|6` | ok | 精选企业 |
| GET | `/api/v1/enterprises/latest?pageSize=6` | ok | 最新入驻 |
| GET | `/api/v1/enterprises/hot-skills?pageSize=6` | ok | 热门技能 |
| GET | `/api/v1/enterprises/industry-tags` | ok | 行业标签 |
| GET | `/api/v1/enterprises/org-<ID>` | ok | 企业主页信息 |
| GET | `/api/v1/enterprises/org-<ID>/skills?sort=downloads&page=1&pageSize=12` | ok | 企业下技能 |
| GET | `/api/v1/enterprises/org-<ID>/publisher-profiles` | ok | 发布者档案 |

## 6. 技能详情

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/v1/skills/<slug>/evaluation?namespace=` | ok | TRACE 五维评测与综合评级 |
| GET | `/api/v1/skills/<slug>/versions?namespace=` | ok | 版本历史 |
| GET | `/api/v1/skills/<slug>/recommendations?pageSize=3&namespace=` | ok | 相关推荐组合；`{hasMore, items:[{category, displayName, downloads, homepage, iconUrl, namespace:{canonicalName, displayName, handle, publicSlug}, ownerHandle, slug, stars, summary, summaryZh}]}` |
| GET | `/api/v1/skills/<slug>/token-usage?namespace=` | ok | tokens 预估消耗 |
| GET | `/api/v1/skills/<slug>/starred?namespace=` | ok | 收藏状态（写操作为对应 POST，未触发） |
| GET | `/api/v1/skills/<slug>/files?version=&namespace=` | ok | 文件树 |
| GET | `/api/v1/skills/<slug>/comments?sort=hot&offset=0&limit=20&namespace=` | ok | 评论；`sort=hot/latest`，分页 offset/limit |
| GET | `/api/v1/open/skills/<slug>/versions/<ver>/signature?namespace=` | ok | 版本签名 |

## 7. 大赛（挑战赛）

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/v1/contest/info` | ok | `{contestId, name, seasonNumber, status, startDate, endDate, submissionEndDate, resultDate, nextSeasonStart, sponsors, stats:{entryCount, totalAuthors}, awards:{top10, top30}}`；本期 `status=result` |
| GET | `/api/v1/contest/seasons` | ok | 历期列表 `[{contestId, seasonNumber, startDate, endDate, status}]`，s1/s2/s3 均为 `result` |
| GET | `/api/v1/contest/my-entries` | 浏览器 ok / http_get 401 | 我的参赛；页面渲染“暂无参赛作品” |
| GET | `/api/v1/contest/skills?sort=trasce&page=1&pageSize=9` | ok | 参赛作品列表，排序 trasce |
| GET | `/api/v1/contest/school/heat?limit=1` | ok | 学校热度 `{items:[{count, rank, schoolName}], total}` |
| GET | `/api/v1/contest/<contestId>/final-awards?season=3` | ok | `{awardCounts:{gold, silver, bronze, sparkle}, awards:[{awardName, awardTier, awardedAt, category, displayName, downloads, iconUrl, namespace, ownerHandle, ownerNickname, seasonNumber, skillSlug, stars, summary}]}` |
| GET | `/api/v1/contest/skills/<slug>/joined` | ok | 单作品参赛标记 `{joined, slug}`；观察样本 `joined=false` |

## 8. Hermes / SOUL 活动

| 方法 | 路径 | 状态 | 观察到的查询/字段 |
|---|---|---|---|
| GET | `/api/v1/activity/20260415/souls` | 浏览器 ok / http_get 401 | SOUL 人格库 |
| GET | `/api/v1/activity/20260415/combinations?page=1&pageSize=1` | 浏览器 ok / http_get 401 | 灵魂 × 技能包组合 |
| GET | `/api/v1/activity/20260415/draw-state` | 浏览器 ok / http_get 401 | 每日盲盒抽取状态（未触发抽取） |
| GET | `/api/v1/skillsets/<slug>` | ok | 专家包详情与包含技能模块 |

## 9. 第三方遥测（仅记录域名，不含参数值）

- `rumt-zh.com`（Aegis/RUM：collect、speed、webvitals、whitelist）
- `otheve.beacon.qq.com`、`oth.str.beacon.qq.com`（腾讯 Beacon）
- 遥测参数中的 `uin` 为账号标识，证据中已脱敏，不保留原值。

## 10. 静态/其他

- `https://www.skillhub.cn/ajax/rainbow?action=getRainbowConfig` ok
- 安装文档：`https://skillhub.cn/install/skillhub.md`、`skillhub-pack-install.md`（页面链接观察）
