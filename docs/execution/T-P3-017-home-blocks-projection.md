# T-P3-017 首页公开区块与榜单接口对齐

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-017 |
| record_id | `reczz28dTVlnAtqs` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 首页七组投影与静态文案分离核对就位；trending / 分类 / verified 插件段待后端聚合联调 |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 计划 2–4（本仓承担 FE 切片） |
| 负责人 | 前端测试伙伴 |
| 模块 | 首页 |
| 环境 | 1399-IT-100158；Node v22.23.2；runtime / 真实联调未验证 |

## 1. 操作目标

游客态渲染首屏 Hero / 轮播 / 人气飙升榜 / 企业 / Plugin / 分类 / 专家包横幅 / 页脚；对齐目标各区块公开读取接口轮廓。本机统一读取 `GET /internal/portal/home` 聚合响应，FE 只消费 `HomePayload`；目标站直连的 6 组公开接口仅作字段对照与形态登记，不在前端另起请求。

## 2. 对照来源（只读）

- 目标证据：REA `n0_smoke` bodies（`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/`）；报告 §3.1 首页（行 183-197）、§5 接口轮廓（行 114-115、554-555）。
- 本机现状：`src/pages/home/HomePage.tsx`、`src/hooks/common.ts`（`useHomeQuery`）、`src/apis/common.ts`（`getHome`）、`src/apis/home-content.ts`、`src/types/common.ts`（`HomePayload`）。
- 审计：终版 §4.3.1 首页（行 272-320）；BE 聚合对应 `packages/server/src/portal/portal.controller.ts`（home）在 PLATFORM 仓，本切片不改后端、运行时未验证。

## 3. 区块 - 接口字段对照表

| # | 目标区块 | 目标公开接口（n0 轮廓） | 目标 wire 形态 | 本机 `HomePayload` 段 | 本机页面区块 | 处置 / 限制 |
|---|---|---|---|---|---|---|
| 1 | Hero | 无请求（静态） | — | 无 | `HeroSection` | 标题 / 副标题 / CTA 静态配置随 `home-content` 进 lazy chunk |
| 2 | 核心能力卡片轮播 | 首屏并发轮播 Plugin 广场 / SkillPay / 企业专区 | — | 无 | `MarqueeBand`、`AccordionSection` | 本机轮播标签静态；SkillPay / 企业专区 / SOUL / 大赛属排除模块，不补入口 |
| 3 | 人气飙升榜 | `GET /api/v1/showcase/trending` | `/api/v1` 直返；**本轮响应正文未留存**（旧 `p1_rerun/showcase_trending.json` total=100） | 无 trending 段 | 无独立热榜卡片 | 未留存字段不补占位；待 BE 在 home 聚合内补等价段后再接线 |
| 4 | 企业卡片墙 | `GET /api/v1/enterprises/featured?pageSize=6` | `/api/v1` 直返 `{items[6], page, pageSize, total:7}` | 无 | 无 | **企业专区为排除模块**，本矩阵不对齐；本机「部门实践」(`departments`) 不等同企业专区 |
| 5 | Plugin 段 | `GET /api/v1/plugins?page=1&page_size=12&sort=stars&scope=verified` | `/api/v1` 直返 `{items[12], page, pageSize, total:24768}` | `plugins`（`mapPortalResource`） | `BentoGrid` 插件与 MCP 计数 | 本机首页只消费计数；`scope=verified` 审核口径与插件卡片墙待 BE 聚合联调核对 |
| 6 | 分类段 | `GET /api/v1/categories` | `/api/v1` 直返 `{count:13, items[13]}` | 无 categories 段 | 无首页分类条 | 本机分类走独立 catalog 端点；home 聚合是否含分类段待联调，首页不补分类占位 |
| 7 | 技能收藏榜 | `GET /api/skills?page=1&pageSize=8&sortBy=stars&order=desc` | **包装形态** `{code:0, message:"success", data:{skills[8], total:236301}}` | `skills`（`mapPortalResource`） | `BentoGrid` 技能计数 | total=236301 为时点样本，不作为内部导入目标 |
| 8 | 技能下载榜 | `GET /api/skills?page=1&pageSize=3&sortBy=downloads&order=desc` | 包装形态；**n0 正文未留存** | 无独立下载榜段 | 无 | 不补；资源 `downloads` 字段 DTO 未留存，模型保持 `undefined`，UI 回退「暂无使用统计」 |
| 9 | 专家包横幅 | 目标专家包推广（无独立首页接口落盘） | — | `skillPackages` | `BentoGrid` 技能包计数 + 入口 | 本机术语「技能包」，路由 `/skillpackage` |
| 10 | 应用热榜 | 本机 `GET /internal/portal/home` | 本机聚合 DTO | `apps` | `AppStack`（`apps.slice(0, 4)`） | 本机自有区块；空数组时整段隐藏 |
| 11 | 更新日志横幅 | 本机 updates 段 | 本机聚合 DTO | `updates` | `CtaBand` | `updates` 为 `null` 时卡片隐藏，CTA 保留 |
| 12 | 页脚 | 静态 | — | 无 | `PortalFooter`（eager 布局组件） | 非首页 chunk，沿用既有 |

### 3.1 两类 wire 形态登记（验收口径）

- **包装形态（`/api/skills`）**：`{ code, message, data: { skills, total } }`；列表项在 `data.skills` 内。
- **直返形态（`/api/v1/*`）**：插件 / 企业 / 分类直接返回数据对象 `{ items, page, pageSize, total }` 或 `{ count, items }`；错误为 `{ error: "unauthorized" }`。
- 本机 FE 不直连上述目标端点；两类形态的拆包由 BE home 聚合统一完成，`getHome` 只接收已规整的 `HomeResponseDto`。

## 4. `getHome` 字段投影草案

### 4.1 四类资源（`apps` / `skills` / `plugins` / `mcps`）

`PortalResourceItemDto` → `ResourceSummary`：

| DTO 字段 | 页面模型字段 | 备注 |
|---|---|---|
| `resourceId` | `id` | |
| `resourceType` | `type` | |
| `name` | `name` | |
| `slug` | `slug` | |
| `summary` | `description` | |
| `metadata.iconUrl` | `iconUrl` | metadata 白名单取值，缺省 `null` |
| `ownerEmployeeId` / `ownerName` | `owner.employeeId` / `owner.displayName` | |
| `favoriteCount` | `stars` | |
| `isFavorited` | `isStarred` | |
| `updatedAt` / `status` | `updatedAt` / `status` | |
| （未留存下载量） | `downloads?: undefined` | 不补计数；UI 按 `undefined` 回退无统计文案 |
| `metadata.ownerAvatarUrl` / `metadata.departmentName` / `metadata.tags` | `owner.avatarUrl` / `owner.departmentName` / `tags` | |

`href` 按资源段构造：`app` → `/apps/{owner}/{slug}`；`skill` → `/skills/{owner}/{slug}`；`plugin` → `/plugins/{owner}/{slug}`；`mcp` → `/mcp/{slug}`。

### 4.2 部门（`departments`）

`DepartmentDto` → 页面模型：`applicationCount` → `resourceCount`；`memberCount` 透传；`logoUrl` 固定 `null`（DTO 未留存 logo）。

### 4.3 专家包（`skillPackages`）

`SkillPackageDto` → 页面模型：`packageId` → `id`；`packageSlug` → `slug`；`summary` → `description`；`skillCount` 透传。

### 4.4 更新日志（`updates`）

`ContentPageDto` → `{ title, summary, updatedAt }`；`bodyMarkdown` / `publishedAt` / `pageKey` 不投影到首页模型。

## 5. 静态文案与代码分割

- 首页专用展示配置（`homeHeroTitle` / `homeMarqueeItems` / `homeAccordionSlices` / `homeTypeCards` / `homeCopy`）集中在 `src/apis/home-content.ts`，仅被 lazy 路由的 `HomePage` 引用；`static-data.ts` 不再保留首页切片或回引 `home-content`。
- `HomePage` 在 `src/router/index.tsx` 以 `lazy(() => import("@/pages/home/HomePage"))` 登记；首屏主包不携带首页文案与首页图标。
- 动画门控：父条件 `prefers-reduced-motion: no-preference`；牌堆堆叠动画嵌套 `mm.add("(min-width: 768px)")` 门控，窄屏保持流式布局；手风琴悬停触发的 `ScrollTrigger.refresh` 用 `useRef` 句柄保存，卸载时 `clearTimeout`。

## 6. 未留存字段 / 未对齐项登记（不补、不回填外链）

- `showcase/trending` 响应正文：本轮未留存，首页不渲染趋势榜占位卡片。
- community total=172927：仅取自场景索引摘要，community 正文未独立留存；不作为导入目标。
- 轮播后续分页、自动切换时序：观察窗内未逐页点开，保留未验证。
- 分类段、verified 插件卡片墙、企业轮播：BE home 聚合对应关系待联调逐项核对，前端不提前造字段。
- 目标 `/api/skills?source=community|enterprise` 两个计数请求：本机不复制来源计数口径。

## 7. 验收标准对照

- [x] 首屏公开区块游客态可渲染：正常数据 / 空数据两套回归（`tests/portal-home.test.tsx`）。
- [x] 技能包装形态、插件 `/api/v1` 直返形态的区分已登记：§3.1。
- [x] 未留存字段不补：trending 段、community total、下载榜、分类段未进入 `HomePayload`；无占位外链。
- [x] 静态文案不泄主包：`home-content` 唯一引用方为 `HomePage`，脚本 + 测试双重扫描。
- [ ] trending / verified 插件 / 分类段与后端聚合对齐：联调阶段复核。

## 8. 校验命令与结果

- 专属校验：`node docs/execution/tools/check-T-P3-017.mjs` —— 退出 0，`[PASS]`（七组投影、文案分割、未留存字段缺席、排除模块缺席、动画门控与定时器清理）。
- 类型检查：`npm run typecheck`（`tsc --noEmit`）—— 退出 0。
- 单元 / 组件测试：`npm test`（vitest）—— 退出 0，8 文件 88 例全部通过（本切片新增 `tests/portal-home.test.tsx` 4 例：投影、正常态、空态、分割边界）。
- 站点 worker 测试：`npm run test:sites` —— 退出 0，5/5 通过。
- 构建：`npm run build` —— 退出 0；`dist/client` 产物就位，`HomePage-*.js` 为独立 lazy chunk（141.39 kB），首页文案与图标不进 `index-*.js`（产物字符串抽样：4 条首页文案仅命中 HomePage chunk，主包未命中）。
- 样式 / lint：`npm run lint` —— 退出 1 为基线既有：eslint 0 error / 5 warning（均 `src/components/ui/*` react-refresh/only-export-components）；`lint:styles` 唯一失败为 `src/pages/home/HomePage.tsx` 既有内联 `style`（HEAD 基线即存在，非本切片引入）。构建 >500 kB chunk 提示为基线既有，不阻断。

## 9. 风险与边界

- 不得把 CSR 空壳字节数当后端渲染证据；本切片未连后端、未跑真实 E2E / DB 背靠背。
- 时点样本 total（236301 / 24768 / 13 / 7 / 90122 等）仅用于字段对照，不写入前端常量或占位文案。
- 排除模块（企业专区 / SkillPay / SOUL / 大赛 / 运营专区 / Hermes / 开源外链）不进入首页配置与入口。
- 登录后首页个性化内容属硬边界（未登录），本切片不覆盖。

## 10. 未完成 / 保留项

- home 聚合内 trending 段、verified 插件段、categories 段：待 BE 联调核对后补接线。
- 轮播自动切换时序、后续分页：待目标站复核。
- 首页聚合 count 双查询性能与缓存：属后端压测项（终版 §八-P2-3），不在本前端切片。
