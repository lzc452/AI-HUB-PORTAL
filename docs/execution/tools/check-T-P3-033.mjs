// T-P4-033 作者侧动作入口轮廓护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-033.mjs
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

const recordPath = "docs/execution/T-P4-033-author-action-outline-frontend.md";
const testPath = "tests/portal-author-actions.test.tsx";
const descriptorPath = "src/apis/author-actions.ts";
const componentPath = "src/components/dashboard/AuthorActionOutline.tsx";
const pagePath = "src/components/common/ResourceDetailView.tsx";
const copyPath = "src/apis/static-data.ts";

const recordMd = read(recordPath);
const testFile = read(testPath);
const descriptor = stripComments(read(descriptorPath));
const component = stripComments(read(componentPath));
const page = stripComments(read(pagePath));
const copySrc = stripComments(read(copyPath));

// 1. 记录锚点
ok(recordMd.includes("T-P4-033"), "记录缺少任务编号 T-P4-033");
ok(recordMd.includes("reczz28dTVtqHOzX"), "记录缺少 record_id");
ok(/未验证|不接写调用|不伪造/.test(recordMd), "记录未登记未验证/不接写调用边界");

// 2. 登记模块：四入口；公开/归属口径；下架兜底 application.manage
for (const key of ["version-history", "report", "update", "withdraw"]) {
  ok(descriptor.includes(`"${key}"`), `登记模块缺少入口键：${key}`);
}
ok(descriptor.includes('"public"') && descriptor.includes('"owner"'), "入口可见性口径未登记");
ok(descriptor.includes("application.manage"), "下架兜底权限码 application.manage 未登记");
ok(!/approvePublish|requestChangesPublish|publishLegacy|withdrawPublish/.test(descriptor), "登记模块引用了审核端写动作封装");

// 3. 轮廓组件：只读渲染；不发请求、不挂处理函数、不弹登录窗
ok(component.includes("describeAuthorAction"), "组件未接入可见性解析");
ok(!/fetch\(|apiFetch|useMutation|approvePublish|requestChangesPublish|publishLegacy|withdrawPublish/.test(component), "轮廓组件发出请求或接入写动作");
ok(!/onClick|useRequireLogin|requireLogin\(/.test(component), "轮廓组件挂了点击处理或登录门槛");
ok(component.includes("disabled"), "未验证入口未保持禁用轮廓");

// 4. 详情视图接入：只传 detail 与 actor；不进审核端写动作
ok(page.includes("AuthorActionOutline"), "详情视图未接入轮廓组件");
ok(page.includes("useCurrentActor"), "详情视图未读取当前 actor");
ok(!/approvePublish|requestChangesPublish|publishLegacy|withdrawPublish/.test(page), "详情视图接入了审核端写动作");

// 5. 文案白名单
for (const key of [
  "actionVersionHistory",
  "actionReport",
  "actionUpdate",
  "actionWithdraw",
  "reportPending",
  "withdrawPending",
  "withdrawPermission",
]) {
  ok(copySrc.includes(key), `copy 缺少入口文案键：${key}`);
}

// 6. 回归覆盖场景
for (const label of ["ownerEmployeeId", "E2002", "application.manage", "null"]) {
  ok(testFile.includes(label), `护栏测试缺少场景标记：${label}`);
}
ok(/作者|所有者/.test(testFile), "护栏套件未覆盖作者可见性");
ok(/非作者|陌生人|stranger/i.test(testFile), "护栏套件未覆盖非作者可见性");
ok(/游客|匿名|guest/i.test(testFile), "护栏套件未覆盖游客可见性");
ok(/禁用|disabled/i.test(testFile), "护栏套件未覆盖禁用轮廓");
ok(/审核端|批准|要求修改/.test(testFile), "护栏套件未覆盖审核端动作排除");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P4-033 作者侧动作入口轮廓护栏校验通过");
