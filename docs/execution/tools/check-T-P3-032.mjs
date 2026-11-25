// T-P4-032 提交后审核状态流转时间线护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-032.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), "utf8");
}

// 剥离行注释与块注释，避免证据说明里的禁区词被误判。
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
}

const recordPath = "docs/execution/T-P4-032-status-timeline-frontend.md";
const testPath = "tests/portal-publish-status-flow.test.tsx";
const flowPath = "src/utils/publish-status-flow.ts";
const componentPath = "src/components/dashboard/PublishStatusTimeline.tsx";
const pagePath = "src/pages/dashboard/PublishPage.tsx";
const copyPath = "src/apis/static-data.ts";

const recordMd = read(recordPath);
const testFile = read(testPath);
const flow = stripComments(read(flowPath));
const component = stripComments(read(componentPath));
const page = stripComments(read(pagePath));
const copySrc = stripComments(read(copyPath));

// 1. 记录锚点
ok(recordMd.includes("T-P4-032"), "记录缺少任务编号 T-P4-032");
ok(recordMd.includes("reczz28dTVtqIfoM"), "记录缺少 record_id");
ok(/未验证|不编造|不执行真实提交/.test(recordMd), "记录未登记未验证/不编造边界");

// 2. 状态机解析：主流程四节点顺序；withdrawn/archived 旁支；非法/空回落未知
ok(flow.includes('"draft"') && flow.includes('"in_review"') && flow.includes('"approved"') && flow.includes('"published"'), "主流程节点枚举不全");
ok(flow.includes("withdrawn") && flow.includes("archived"), "旁支状态 withdrawn/archived 未登记");
ok(flow.includes("unknown"), "非法/空状态缺少未知回落");
ok(!/createdAt|reviewedAt|approvedAt|publishedAt|timestamp/i.test(flow), "状态解析模块携带时间戳字段");

// 3. 时间线组件：只读当前状态；不发请求、不渲染审核操作按钮
ok(component.includes("describePublishFlow"), "组件未接入状态解析");
ok(!/fetch\(|apiFetch|useMutation|approvePublish|withdrawPublish|requestChangesPublish|publishLegacy/.test(component), "时间线组件发出请求或接入审核写动作");
ok(!/onClick|button/i.test(component), "时间线组件渲染了操作按钮");
ok(component.includes("flowUnknown"), "未知状态未回落中性文案");

// 4. 发布页：提交回读状态后派生时间线；不进入审核端写动作
ok(page.includes("result.resource.status"), "提交成功后未回读资源状态");
ok(page.includes("submittedStatus"), "发布页缺少提交后状态态");
ok(page.includes("PublishStatusTimeline"), "回执步骤未接入时间线组件");
ok(!/approvePublish|withdrawPublish|requestChangesPublish|publishLegacy/.test(page), "发布页接入了审核端写动作");

// 5. 文案白名单
ok(copySrc.includes("flowTitle") && copySrc.includes("flowUnknown"), "时间线标题/未知文案未登记");

// 6. 回归覆盖场景
for (const label of ["draft", "in_review", "approved", "published", "withdrawn", "archived"]) {
  ok(testFile.includes(label), `护栏测试缺少状态枚举：${label}`);
}
ok(testFile.includes("describePublishFlow"), "护栏套件未覆盖状态解析");
ok(testFile.includes("null"), "护栏套件未覆盖空状态回落");
ok(/非法|未知|unknown/i.test(testFile), "护栏套件未覆盖非法状态回落");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P4-032 审核状态时间线护栏校验通过");
