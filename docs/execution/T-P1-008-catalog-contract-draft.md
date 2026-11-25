# T-P1-008 分类目录契约草案与前端替换边界

| 项 | 值 |
|---|---|
| 任务编号 | T-P1-008 |
| record_id | `reczz28dTVjCMxxe` |
| 阶段 | P1 契约与数据 |
| 状态 | 门户侧草案与边界登记完成；目录读取端点未上线，目标分类全集未逐项落盘。2026-11-25 前端按冻结契约完成分类选项切换（见 §12），列表筛选上送仍归 T-P3-018 |
| 分支 | `feature-doubao-work-develop` |
| 预计工作量 | 计划 1–2（本仓承担 FE 草案切片） |
| 负责人 | 前端测试伙伴 |
| 模块 | 分类目录 / 列表筛选 |
| 环境 | 1399-IT-100158；Node v22.23.2；runtime / 真实联调未验证 |

## 1. 操作目标

登记目标 `GET /api/v1/categories` 响应轮廓；定位本机静态枚举位置与消费边界；起草本机适配层目录读取契约草案。本轮**不回填**目标 13 个分类到本机枚举，**不上新端点**，不替换既有静态枚举；目标选项清单未逐项落盘，标待确认。

## 2. 对照来源（只读）

- 目标证据体：`docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/n12_skills_list__api_v1_categories.json`。
- 门户源码：`src/apis/static-data.ts`、`src/components/common/ResourceListView.tsx`、`src/schemas/common.ts`、四个列表页、`src/apis/fixtures.ts`。
- BE 只读对照：`packages/database/src` `catalog_categories` 表；`packages/server/src/portal` 仅在草稿引用 `categoryId`，无目录读取端点。
- 台账：MAP-M03（`T-P3-018,T-P1-008`）；分类筛选缺口挂 T-P3-018。

## 3. 目标响应轮廓（证据登记，非本机实现约束）

- 证据体顶层：`{ count: 13, items: [...] }`。
- `items[]` 字段轮廓：`key`、`level`、`version`、`name`、`nameEn`、`sortOrder`、`active`。
- 证据体观察到的 13 个 `key`（仅作证据索引，**不得**回填为本机枚举）：
  `pay-skill`、`office-efficiency`、`content-creation`、`dev-programming`、`data-analysis`、`design-media`、`ai-agent`。
  其余：`knowledge-management`、`business-ops`、`education`、`professional`、`it-ops-security`、`life-service`。
- 本机四类资源（App / Skill / Plugin / MCP）与目标扁平分类的映射关系未观察到证据；`level` / `version` / `nameEn` 在本机暂无消费需求，草案不引入。

## 4. 本机现状（只读核对）

### 4.1 静态枚举位置

- `src/apis/static-data.ts:29` `resourceCategories: Record<ResourceType, readonly string[]>`：
  - `app`：效率、数据、研发、客服、法务；
  - `skill`：产品、写作、研发、安全、管理；
  - `plugin`：研发、知识库、数据、协同、项目；
  - `mcp`：PostgreSQL、监控、搜索、自动化、设计。

### 4.2 消费边界

- 四个列表页经 `ResourceListView` 的 `categories` prop 传入选项：
  `src/pages/apps/AppsPage.tsx`、`src/pages/skills/SkillsPage.tsx`、`src/pages/source/PluginsPage.tsx`、`src/pages/source/McpsPage.tsx`。
- `ResourceListView`（`src/components/common/ResourceListView.tsx`）：`categories?: string[]`；分类选择写入 URL 状态 `query.category`（`useListUrlState`）。
- 查询 schema：`src/schemas/common.ts` `listQuerySchema` 含可选 `category`（trim、max 50、非法回落 `undefined`）。
- 生产路径：`fetchResourceList`（`src/apis/common.ts:272`）只上送 `query`、`sortBy`、`page`、`pageSize`，**不上送 `category`**；页面模型也未按 `category` 做客户端过滤。
- fixture 路径：`src/apis/fixtures.ts:182` 临时按 `tags` 匹配 `query.category`，仅 dev / 测试离线态。
- 结论：分类筛选选项与 URL 状态已就位，但生产链路尚未把分类条件上送服务端或落到客户端过滤；该缺口归属后续目录端点对齐任务（T-P3-018 / P3），本轮不补。

## 5. 目录读取契约草案（仅文档草案，未上线）

> 草案前置：后端在 Portal 适配层提供目录读取能力并经契约确认后，前端才切换数据源；以下形状不含已落地接口。

- 建议本机端点（适配层，同域，非目标 wire）：`GET /internal/portal/categories?resourceType=<app|skill|plugin|mcp>`。
- 建议响应投影（草案字段，待后端契约确认）：

```text
{
  items: Array<{
    key: string;          // 目录稳定标识
    name: string;          // 展示名
    sortOrder: number;     // 排序
    active?: boolean;      // 是否可选
  }>;
}
```

- 暂不纳入草案：`level`、`version`、`nameEn`、层级父子关系、与 `applicationDraft.categoryId` 的引用校验（待目录模型证据）。
- 若后端返回目标风格的 `count/items` 或包装信封，投影在 apis 适配层完成，页面模型不直连 wire 形状（衔接 T-P1-005 / T-P1-007）。

## 6. 前端替换边界（端点就绪前不执行）

| 替换点 | 当前实现 | 替换条件 |
|---|---|---|
| `src/apis/static-data.ts` `resourceCategories` | 四类静态字符串数组 | 后端目录端点 + 契约字段确认后，改为 apis 层读取并缓存；静态枚举仅留作加载失败回退 |
| `ResourceListView` `categories` prop | 接收字符串选项数组 | 类型可扩展为 `{key,name}` 对象；Select 值由名称改为 `key` |
| 四个列表页 | 透传 `resourceCategories.<type>` | 改为消费目录查询结果 |
| `listQuerySchema` `category` | URL 查询参数 | 端点就绪后再决定上送 `category` 还是 `categoryId` |
| `fetchResourceList` 查询串 | 不含分类参数 | 目录筛选生效时按契约补参数，不提前硬编码 |

## 7. 执行步骤对照

1. 登记目标分类字段轮廓 —— §3。
2. 定位本机静态枚举位置与用途 —— §4.1、§4.2。
3. 起草分类目录读取契约 —— §5（草案，未上线）。
4. 目标分类选项清单未逐项落盘，标待确认 —— §3、§11。

## 8. 验收标准对照

- [x] 分类来源可追溯到目标证据体（§3 标注 body 文件）。
- [x] 未观察到的分类项不补全：13 个 key 仅作证据索引，未进入 `src/`（脚本核验）。
- [x] 静态枚举在后端端点就绪前保持原样（§4.1、§6 替换条件）。
- [x] 草案与本机既有实现边界分列，未上新端点、未改枚举（§5、§6）。
- [ ] 目录读取端点与 `categoryId` 引用对齐：待后端契约，状态 unverified。

## 9. 校验命令与结果

- 专属校验脚本：`docs/execution/tools/check-T-P1-008.mjs`（纯 Node，只读扫描 FE 枚举 / 消费方 / 目标 key 泄漏）。
- 命令：`node docs/execution/tools/check-T-P1-008.mjs` → 退出码 `0`，`[PASS]`。
- 范围门禁：本任务无源码 / 测试 / 配置变更；同工作树门禁证据见 T-P1-007 记录 §8（typecheck `0`、test `56/56`、build `0`；lint 无新增）。

## 10. 风险与边界

- 前端枚举被误当作目标分类全集：§3 已隔离证据索引与本机枚举，脚本禁止目标 key 泄漏进 `src/`。
- 目录筛选在生产链路未生效即被误判为已对齐：§4.2 显式登记该缺口，归属 P3。
- 本任务未连后端、未跑 E2E / 真实联调、未连生产服务 / 数据库；不主张运行时或真实联调已验证。

## 11. 未完成 / 保留项

- 目标 13 个分类与本机四类资源的映射：无证据，列入待确认（衔接 08 待补资料）。
- 目录端点路径、字段、`categoryId` 引用关系：待后端契约确认后再入草案。
- 生产链路分类上送 / 客户端过滤：待 T-P3-018 目录筛选任务处理。

## 12. 前端实施记录（2026-11-25，契约冻结后收尾）

> 以下为契约冻结后的实施切片；§1–§11 为 8d353b3 草案历史，保留不覆写。

### 12.1 冻结契约（后端已登记，前端按此接线）

- 端点：`GET /internal/portal/categories`，**无** `resourceType` 查询参数。
- 响应：`{ count: number, items: { categoryId: string, name: string, isHot: boolean }[] }`；`count = items.length`，仅返回本机启用项。
- 适配层：`src/apis/catalog.ts` `listCategories()`；`toCategorySummary` 丢弃缺 `categoryId` / `name`（trim 后为空）的条目，`isHot` 非 `true` 按 `false`；`items` 非数组按空处理；不依赖 `count` 做断言。
- hook：`src/hooks/catalog.ts` `useCategoriesQuery()`，`retry: false`；key `catalogKeys.categories = ["portal", "catalog", "categories"]`，定义在零运行时依赖的 `src/hooks/keys.ts`。

### 12.2 接线改动

- `src/types/common.ts`：新增 `CategorySummary { categoryId, name, isHot }`。
- `src/components/common/ResourceListView.tsx`：`categories` prop 类型由 `string[]` 改为 `CategorySummary[]`；`SelectItem` `key/value=category.categoryId`，label=`category.name`；「全部」清空、空态、清除筛选、URL 归一化行为保持原样。
- 四个列表页（Apps / Skills / Plugins / Mcps）：移除 `resourceCategories` 导入，改用 `useCategoriesQuery()`，`categories={categories ?? []}`；查询错误时选择器隐藏，不回退静态中文枚举到生产运行时。
- `src/apis/fixtures.ts`：`fixtureCategories()` 派生本地 `fx-<type>-<n>` id ↔ 既有中文标签显式映射；`fixtureList` 先把选中 `categoryId` 解析回中文标签再按 `tags` 过滤，未知 id 过滤为空结果。fixture 仅 dev / 测试离线态，不进生产运行时。
- `src/apis/static-data.ts`：`resourceCategories` 数组内容未动，注释降级为 fixture / 离线回退与既有 sanity 测试依赖。

### 12.3 边界保留

- 列表查询仍只上送 `q / sortBy / page / pageSize`，**未**上送 `category` / `categoryId`（归 T-P3-018）。
- 未回填目标 13 分类，未做未知 `categoryId` 到本机标签的映射。
- 匿名 401 走既有公开读重试一次语义，不派发 `unauthorized`、不弹窗；未在前端伪造分类。

### 12.4 偏离说明

- `src/hooks/keys.ts` 在本仓为用户既有未跟踪的 key 重构文件；本轮仅向其中追加 `catalogKeys` 这一块，提交时只暂存该块，文件其余既有内容保持未跟踪 / 未暂存，不混入本提交。
- `src/apis/index.ts` 为既有脏文件；`listCategories` 由 hook 深导入 `@/apis/catalog`，不挂 barrel，避免混入其既有改动。

## 13. 验证命令与结果（本切片）

| 命令 | 退出码 | 结果摘要 |
|---|---|---|
| `node docs/execution/tools/check-T-P1-008.mjs` | `0` | `[PASS]`：端点收口适配层、key 收拢 keys.ts、四页 / 组件接线正确、目标 13 key 未泄漏、列表上送仍留 P3-018 |
| `npm run typecheck` | `0` | `tsc --noEmit` 无错误 |
| `npx vitest run` | `0` | 4 个测试文件，65 用例全部通过；新增 `tests/catalog-categories.test.tsx` 9 例（投影合法 / 丢弃脏项 / 缺 items 兜底、hook 拉取、匿名 401 不弹窗、组件选择器与空态 / 未知 id 容错、fixture 本地 id 解析、URL 归一化） |
| `npm run lint` | `1`（基线既有） | eslint `0 error / 5 warning`，warning 均为 `src/components/ui/*` 既有 react-refresh；`lint:styles` 唯一失败为 `src/pages/home/HomePage.tsx` 内联 style；未新增问题 |
| `npm run build` | `0` | 产物 `dist/client/index.html`、`dist/server/index.js`、`dist/.openai/hosting.json` 就位；>500 kB chunk 提示为基线既有 |

- 未跑真实 E2E / 后端联调 / DB 背靠背。

## 14. 未验证项（沿用 §11，不得标完成）

- 后端 `/internal/portal/categories` 运行时鉴权、委托与目录 / 审计 / Outbox 落库生效性：unverified。
- 真实分类全集、本机四类资源与目标分类的映射关系：无证据，未回填。
- 列表分类筛选上送：T-P3-018 范围，本轮未实现。
- 响应形状若后端有调整，需复核前端投影与本记录 §12.1。
