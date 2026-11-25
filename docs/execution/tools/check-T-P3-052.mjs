// T-P8-052 前端测试补齐护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-052.mjs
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

const recordPath = "docs/execution/T-P8-052-frontend-test-gap-fill.md";
const testPath = "tests/portal-contract-adapter.test.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P8-052"), "记录缺少任务编号 T-P8-052");
ok(recordMd.includes("reczz28dTW1rg0sY"), "记录缺少 record_id");
ok(/401|未验证|另一伙伴|E2E|不重复/.test(recordMd), "记录未登记边界与归属口径");
ok(recordMd.includes("PORTAL"), "记录未限定只改 PORTAL 仓");

// 2. 缺口覆盖关键词：错误码/文案、issues 归一化、写保护头、列表投影、分页、查询串、204
for (const keyword of [
  "PORTAL_REQUEST_FAILED",
  "请求失败",
  "issues",
  "x-csrf-token",
  "x-request-nonce",
  "x-request-timestamp",
  "mapPortalResource",
  "fetchResourceList",
  "queryString",
  "currentVersionId",
  "204",
]) {
  ok(testFile.includes(keyword), `护栏套件未覆盖缺口关键词：${keyword}`);
}

// 3. 用例数量与结构：11 个 it，纯 MSW/单元层
const itCount = (testFile.match(/\bit\(/g) ?? []).length;
ok(itCount === 11, `护栏套件用例数应为 11，实际 ${itCount}`);
ok(!/real\.e2e/.test(testFile), "套件引用了真实 E2E 标记");
ok(!/\/api\/v1\//.test(testFile), "套件接线了未观察的 /api/v1 端点");
ok(testFile.includes("clearCsrfCookie"), "csrf cookie 缺少统一清理辅助");
ok(/finally\s*\{[^}]*clearCsrfCookie/.test(testFile), "写头用例未在 finally 清理 csrf cookie");

// 4. 本轮不新增生产页面 / 路由草案文件
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/ContractGapPage.tsx")), "误新增了生产页面文件");

// 5. 既有 E2E 规格保持存在且未被本轮改写为可运行断言
ok(fs.existsSync(path.join(repoRoot, "tests/e2e/portal.spec.ts")), "E2E 规格文件缺失");

// 6. 记录登记了未补归属与基线数字口径
ok(/另一伙伴/.test(recordMd), "记录未登记后端集成测试归属");
ok(/38 文件 \/ 330 用例/.test(recordMd), "记录未登记基线测试数字");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P8-052 前端测试补齐护栏校验通过");
