// T-P3-023 TRACE 五维评测空态护栏校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-023.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx)$/.test(entry)) acc.push(full);
  }
  return acc;
}

const recordPath = "docs/execution/T-P3-023-evaluation-frontend.md";
const testPath = "tests/portal-evaluation.test.tsx";
const recordMd = fs.readFileSync(path.join(repoRoot, recordPath), "utf8");
const testFile = fs.readFileSync(path.join(repoRoot, testPath), "utf8");

// 1. 记录锚点与后端证据提交
ok(recordMd.includes("T-P3-023"), "记录缺少任务编号 T-P3-023");
ok(recordMd.includes("reczz28dTVoVd2I6"), "记录缺少 record_id");
ok(recordMd.includes("685ddce79b240a8c30694d57736f86b9a959a877"), "记录缺少后端证据提交 hash");
ok(/无评测端点|未注册|404/.test(recordMd), "记录未登记本机无评测端点/404 边界");
ok(/securityStatus|ClamAV|validation-checks/.test(recordMd), "记录未登记安全扫描不冒充 TRACE 的边界");
ok(!/运行时已验证|评测接口已对接|五维评分已渲染/.test(recordMd), "记录不得声称评测已实现");

// 2. 源码静态护栏：评测域无端点/字段/页签/雷达
const srcBundle = [
  ...walk(path.join(repoRoot, "src/apis")),
  ...walk(path.join(repoRoot, "src/types")),
  ...walk(path.join(repoRoot, "src/hooks")),
  ...walk(path.join(repoRoot, "src/components")),
]
  .map((file) => fs.readFileSync(file, "utf8").toLowerCase())
  .join("\n");

const forbidden = [
  "/evaluation",
  "evaluation",
  "radar",
  "trustscore",
  "reliabilityscore",
  "applicabilityscore",
  "compliancescore",
  "effectivenessscore",
  "userreason",
  "usersummary",
  "compositescore",
  "overallrating",
];
for (const token of forbidden) {
  ok(!srcBundle.includes(token), `前端源码残留评测域 token: ${token}`);
}

const staticData = fs.readFileSync(path.join(repoRoot, "src/apis/static-data.ts"), "utf8");
const tabsMatch = staticData.match(/resourceTabs = \[([\s\S]*?)\]/);
ok(tabsMatch && !/evaluation|评测/.test(tabsMatch[1]), "resourceTabs 登记了评测页签");

// 3. 回归覆盖场景
for (const label of ["无评测请求", "五维", "剥离", "匿名", "不弹窗", "app"]) {
  ok(testFile.includes(label), `评测护栏测试缺少场景：${label}`);
}
ok(/\/evaluation/.test(testFile), "测试未断言 /evaluation 端点请求被排除");
ok(/securityStatus/.test(testFile), "测试未核对安全扫描状态口径");
ok(!/post\("\/internal\/portal\/skill/.test(testFile), "护栏套件不得发评测写请求");

// 4. 本切片无生产源码改动：apis/hooks/types/视图相对 022 不应新增评测消费入口
// （静态源码护栏已覆盖；此处再确认测试/文档为主要交付物）
ok(fs.existsSync(path.join(repoRoot, testPath)), "缺少评测护栏测试文件");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-023 评测空态护栏校验通过");
