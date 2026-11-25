# T-P5-035 企业关注 toggle 域草案前端

| 项 | 值 |
|---|---|
| 任务编号 | T-P5-035 |
| record_id | `reczz28dTVtqJF7x` |
| 阶段 | P5 协作与密钥 |
| 状态 | 登记目标字段 `followersCount/followed` 与企业 +关注/已关注 双态受控展示草案；本机无 follow 端点 / 关系表 / 关注页，不伪造请求或本地翻转冒充成功；不新增「我的关注」页面、路由或导航 |
| 分支 | `feature-doubao-work-develop` |
| 后端证据 | PLATFORM `2a84de07c50b8829394b70987b38f611d34b3455`（034 收藏往返基线；035 无专属 BE commit）；BE 仓 `packages/` 零 follow/following 端点与关系表命中；W03 关注往返已执行并还原，未留存请求样本 |
| 环境 | 1399-IT-100158；Node v22.23.2 / npm 10.9.8；真实后端 / 浏览器 E2E 未跑 |

## 1. 操作目标

台账目标：登记目标关注状态字段 `followersCount/followed`；核对本机零 follow/following 命中；起草 toggle 端点与关系表口径；前端按钮 +关注/已关注 状态草案；用户类型关注、DELETE vs POST 变体、关注列表完整字段未验证保留。

本机裁决（只改 PORTAL）：

- 企业关注按钮以**未挂页的轮廓组件**交付：只按传入状态渲染双态与计数，按钮禁用，不接写链路、不弹登录窗、不在本地翻转。
- 不新增 `FollowingPage`，不在 Dashboard 路由与导航登记「我的关注」；长期禁令保持不变。
- 关注端点、关系表、用户类型关注、请求方法变体与列表字段一律不补造。

## 2. 对照来源（只读）

- 台账 `reczz28dTVtqJF7x`：目标 `POST /api/v1/enterprises/{org}/follow`（boolean toggle）；本机无关注端点；用户类型关注、DELETE vs POST、关注列表字段未验证。
- 目标企业样本（REA `n1_nav_desktop_menus__api_v1_enterprises_org_*.json`）：企业载荷含 `orgId / name / enterpriseShortName / enterpriseFullName / followed / followersCount / industryTags / isFeatured / logoUrl / publishedSkillCount / totalDownloads / totalStars`。
- 本机审计：
  - FE `src/` 在本轮前零 `follow / following / followersCount / followed` 命中。
  - BE `packages/` 零关注端点 / 表 / 服务命中（仅一处注释 "followed by"）。
  - Dashboard 导航现为 个人中心 / 发布 / 设置 / 收藏 / 评论，无关注入口；路由 `dashboard.tsx` 无 following 子路由。

## 3. 前端改动

### 3.1 企业关注轮廓组件（`src/components/dashboard/EnterpriseFollowOutline.tsx`，新增）

- 草案接口 `EnterpriseFollowStatus { followed: boolean; followersCount?: number }`；组件 props `orgId / name / followed / followersCount`。
- 双态渲染：`followed=false` 显示 `+关注` 与 Plus 图标；`followed=true` 显示 `已关注` 与 Check 图标；`followersCount` 为数字时在按钮内展示计数。
- 按钮 `disabled`，附说明「关注往返端点待后端契约确认，当前仅展示状态，不执行关注或取消」。
- 组件不导入 `apiFetch / useMutation / fetch / useState / useRequireLogin / openLoginDialog / toast`，不渲染 `Link` 或调用 `useNavigate`，不登记任何 `/follow` 端点路径。
- 组件未被任何页面、路由或导航引用，仅作轮廓草案留存。

### 3.2 未改动项

- 既有资源收藏（favorite）链路、认证门槛、Dashboard 路由与导航、静态文案、类型 DTO、API 封装均未改动。
- 未在 `src/apis` 或 `src/hooks` 新增关注请求；未为既有企业 / 部门类型补 `followed/followersCount` 字段映射。

## 4. 边界与禁区

- 不伪造关注成功：组件无本地状态翻转、无乐观计数增减、无成功回执；点击禁用按钮不产生请求。
- 不恢复「我的关注」：不新增 `FollowingPage`，不挂 `/dashboard/following` 路由，不加入侧边导航或头部菜单。
- 接口变体未区分：`POST` toggle 与 `DELETE` 取消两种写法不任选其一落地；请求体、响应形状、鉴权要求待后端契约。
- 用户类型关注（个人 / 技能 / 插件等对象）不在本轮登记；关注列表完整字段（关注时间、来源标签、分组等）无证据不补。
- `followersCount` 是关注人数，不与下载量 `downloads`、评分 `score`、收藏数 `stars` 互算或冒充。

## 5. 回归覆盖（`tests/portal-follow-outline.test.tsx`，6 例）

- 双态：未关注渲染 `+关注` 与计数 6；已关注渲染 `已关注` 与计数 7。
- 禁用轮廓：按钮 `toBeDisabled`；点击后文案不翻转。
- 无请求 / 无写链路 / 无本地状态：源码静态核对不含 `apiFetch / useMutation / useState / fetch / useRequireLogin / openLoginDialog / toast`。
- 草案字段：组件源码登记 `followed` 与 `followersCount`。
- 页面禁令：`FollowingPage.tsx/.ts` 文件不存在；Dashboard 路由与导航不含 `following`、`/follow`、`我的关注`、`关注列表`。

## 6. 门禁结果（工作树实测）

| 门禁 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 专属校验 | `node docs/execution/tools/check-T-P3-035.mjs` | 0 | PASS |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 0 | 通过 |
| 单元测试 | `npm test`（vitest run） | 0 | 26 文件 / 262 用例全部通过（含本轮新增 6 例） |
| Sites worker | `npm run test:sites` | 0 | 5/5 通过 |
| 生产构建 | `npm run build` | 0 | `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位 |
| Lint | `npm run lint` | 见 §6.1 | 区分基线既有与新增 |

### 6.1 测试与 lint 明细

- 单元测试：26 个测试文件 / 262 用例全部通过（034 基线 25 文件 256 用例，净增 1 文件 6 用例）。
- Sites worker：5/5 通过。
- 生产构建：退出码 0，Sites 打包产物就位；>500 kB chunk 警告为既有基线。
- ESLint：0 error，5 个 warning 均为基线 `src/components/ui/*`（react-refresh），本轮新增 / 改动文件 0 告警。
- `lint:styles`：唯一失败为基线既有 `src/pages/home/HomePage.tsx` 内联 style，本轮未新增样式违规。

## 7. 未验证项与缺口登记

- 关注往返端点方法（POST toggle / DELETE）、路径参数、请求体与响应形状：未捕获，待后端契约；前端轮廓不构造请求样本。
- 关注关系表（迁移编号草案从 0059 起）、唯一约束、反关注级联：属后端 / DB 范围，本轮不落地。
- 用户类型关注、关注列表分页与附加字段、关注计数并发一致性：无证据，不补造。
- 企业主页 / 专区卡片接入位置：待企业详情读模型与端点契约确认后再挂接；本轮组件保持未引用状态。
- 未执行真实关注写操作；E2E、SSR/SEO、真实 PG 装配与 `.env/.secrets/` 凭据未跑。
