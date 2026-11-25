# T-P3-015 顶部导航与移动抽屉入口分组对齐

| 项 | 值 |
|---|---|
| 任务编号 | T-P3-015 |
| record_id | `reczz28dTVlnCjTF` |
| 阶段 | P3 公共目录与详情 |
| 状态 | 门户侧导航分组对照、双宽度一致性与排除入口校验完成；目标未观察条目不补，移动二级菜单保持现状 |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 计划 2–4（本仓承担 FE 切片） |
| 负责人 | 前端测试伙伴 |
| 模块 | 站点导航 |
| 环境 | 1399-IT-100158；Node v22.23.2；runtime / 真实联调未验证 |

## 1. 操作目标

对照目标站桌面常驻导航与「更多」下拉、390 移动抽屉，登记目标条目与本机公开路由的分组映射；确保桌面与移动双宽度入口集合一致；排除模块不得出现在导航 / 页脚 / 首页入口中。只修证据明确的缺口，不补未观察条目，不虚构第三方内容。

## 2. 对照来源（只读）

- 目标导航证据：REA `n1_nav_desktop_menus` / `n2_nav_mobile_menu` DOM 与截图；报告 §2.2（`docs/analysis/skillhub-full-site-reverse/SkillHub整站_REA与craft-anything双工具逆向分析报告.md` 行 77-93）。
- 排除口径：审计终版 §1.1（`docs/analysis/AI-HUB-PORTAL_SkillHub复刻_代码审计与迁移验收风险终版.md`）。
- 门户源码：`src/apis/static-data.ts`（`portalNavItems` / `portalMobileNavItems` / `docsNavigation` / `footerLinks`）、`src/components/common/PortalHeader.tsx`、`src/layouts/PortalLayout.tsx`、`src/router/*`。

## 3. 目标—本机导航分组映射表

### 3.1 目标主链 / 更多下拉条目逐项对照

| 目标条目 | 目标路径 | 归属口径 | 本机条目 | 本机路径 | 状态 |
|---|---|---|---|---|---|
| 全部技能 | `/skills?sortBy=score` | 保留 | 全部技能 | `/skills` | 已在导航；本机排序默认值由列表 URL 状态归一化 |
| 企业专区 | `/enterprise-zone` | 排除模块 | 无入口 | — | 不补菜单、不补请求 |
| SkillPay | `/skillpay` | 排除模块 | 无入口 | — | 不补菜单 |
| 插件 | `/plugins` | 保留 | 插件 | `/plugins` | 已在导航（本地归「资源」分组） |
| 使用指南 | `/tutorials` | 保留 | 使用指南 | `/tutorials` | 已在导航（本地归「文档」分组） |
| 专家包 | `/skillspackage` | 保留 | 技能包 | `/skillpackage` | 已在导航；本地既有术语为「技能包」，路径沿用本机路由，不随目标改名 |
| SOUL 广场 | `/soul` | 排除模块 | 无入口 | — | 不补菜单 |
| 大赛 | `/contest`、`/contest/skills`、`/contest/winners` | 排除模块 | 无入口 | — | 不补菜单；本机 `/apps-hunt`（应用猎手）为员工投票周榜，**不等于**大赛 |
| MCP 广场 | `/mcp` | 保留 | MCP | `/mcp` | 已在导航（本地归「资源」分组） |
| 开源外链 | `https://github.com/Tencent/LoopForge`、`https://loopforge.cn/`、`https://clawhub.ai` | 排除外链，不追踪 | 无入口 | — | 不进导航配置 |

### 3.2 本机自有公开条目（目标站无对应导航，保留本地语义）

| 本机条目 | 本机路径 | 备注 |
|---|---|---|
| 全部应用 | `/apps?sortBy=score` | 本地应用列表；与目标技能主链语义不同，保留 |
| 应用猎手 | `/apps-hunt` | 员工投票周榜；不等同目标大赛（见 §3.1） |
| 部门中心 | `/department-zone` | 本地部门实践；**不等于**目标企业专区（审计行 952 语义错位风险已隔离） |
| 更新日志 | `/updates` | 本地文档入口 |
| 关于我们 | `/about` | 本地文档入口 |

### 3.3 菜单结构草案（本机现状，按分组登记）

- 桌面（≥901px，`NavigationMenu` 下拉分组）：
  - 应用：全部应用 `/apps?sortBy=score`、应用猎手 `/apps-hunt`、部门中心 `/department-zone`
  - 技能：全部技能 `/skills`、技能包 `/skillpackage`
  - 资源：插件 `/plugins`、MCP `/mcp`
  - 文档：使用指南 `/tutorials`、更新日志 `/updates`、关于我们 `/about`
- 移动（≤900px，`Sheet` 抽屉扁平列表）：叶子条目与桌面下拉一一对应（`portalMobileNavItems` 由 `portalNavItems.reduce` 派生），另附发布资源按钮与账号操作。
- 页脚 / 文档目录：仅含 `/tutorials`、`/updates`、`/about` 与 dashboard 工作区链接，无排除模块入口。

## 4. 本机现状核对（只读审计）

- 导航、页脚、首页入口配置中未出现 `skillpay`、`/soul`、`contest`、`enterprise-zone`、`areas/`、`hermes`、`skillspackage`、`loopforge`、`verify-signature` 任一排除路径（脚本扫描 `src/`）。
- 桌面与移动入口同源：`PortalHeader` 桌面遍历 `portalNavItems`，移动遍历 `portalMobileNavItems`；后者由前者派生，叶子 href / label 集合一致（新增回归测试断言）。
- 导航叶子链接全部命中本机已登记公开列表 / 落地页路由；动态详情页（`:userId/:slug` 等）与受保护 dashboard 路由不进公开导航。
- 目标移动抽屉「更多」二级菜单未展开（证据限制条件），SOUL / 大赛 / 专家包在移动 DOM 中未观察到入口；本机不据此补二级条目。

## 5. 偏离说明

- 本地分组为「应用 / 技能 / 资源 / 文档」四组；目标主链按技能 / 企业专区 / 插件 / 指南排列。分组形态为本地既有结构，本轮不做视觉重构；保留条目与排除边界已按目标口径对齐。
- 「专家包」本地标签为「技能包」、路径为 `/skillpackage`；沿用本仓既有路由与文案，未做标签 / 路径改名。
- 目标外链（GitHub Tencent/LoopForge、loopforge.cn、clawhub.ai）属排除模块 X02 外链，不追踪、不进配置。

## 6. 执行步骤对照

1. 登记目标桌面主链与更多下拉条目 —— §3.1。
2. 登记本机现有公开路由与页面 —— §3.2、§3.3。
3. 按目标分组对齐菜单标签与链接 —— §3.1 映射；保留条目已在导航，排除条目无入口，无需补死链。
4. 对齐 390 移动抽屉 —— §4 双宽度同源一致性由测试断言。
5. 排除模块 X02 外链不追踪 —— §3.1、§3.3。

## 7. 验收标准对照

- [x] 技能 / 企业专区 / 插件 / 指南 / 专家包 / SOUL / 大赛入口分组可对照目标（§3.1 逐项标注保留或排除）。
- [x] 双宽度入口一致：桌面叶子集合 = 移动抽屉集合（`tests/portal-nav.test.tsx`）。
- [x] 排除模块不出现菜单项（配置脚本 + 源码扫描双重校验）。
- [ ] 目标移动二级菜单展开后的条目：证据未观察到，unverified，不补。

## 8. 校验命令与结果

- 专属校验脚本：`docs/execution/tools/check-T-P3-015.mjs`（纯 Node，只读扫描导航配置、头部引用、排除路径泄漏与路由白名单）。
- 回归测试：`tests/portal-nav.test.tsx`，5 例（双宽度集合一致、叶子命中公开路由、排除路径缺席、标签 / 描述非空且链接不重复、dashboard 不进公开导航）。

## 9. 风险与边界

- 语义错位：`/apps-hunt` ≠ 大赛、`/department-zone` ≠ 企业专区，§3.1 / §3.2 已隔离，不得在后续任务中互相顶替。
- 本任务未连后端、未跑真实 E2E / 联调；导航渲染行为以配置级测试为准，浏览器双宽度视觉未实测。
- 排除模块若后续回到一期范围，需先更新审计口径与本记录映射表，再补菜单。

## 10. 未完成 / 保留项

- 目标移动抽屉二级菜单在未展开状态下的条目：无证据，待确认。
- 目标「开源」下拉外链归属与跳转：排除范围，不追踪。
- 导航排序、下拉面板视觉与目标像素级对齐：不在本轮范围。
