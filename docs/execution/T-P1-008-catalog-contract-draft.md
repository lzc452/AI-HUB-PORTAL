# T-P1-008 分类目录契约草案与前端替换边界

| 项 | 值 |
|---|---|
| 任务编号 | T-P1-008 |
| record_id | `reczz28dTVjCMxxe` |
| 阶段 | P1 契约与数据 |
| 状态 | 门户侧草案与边界登记完成；目录读取端点未上线，目标分类全集未逐项落盘 |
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
