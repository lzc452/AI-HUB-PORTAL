// T-P7-049 SOUL 性格测试题目结构草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-049.mjs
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

const recordPath = "docs/execution/T-P7-049-soul-test-question-structure-frontend.md";
const testPath = "tests/portal-soul-test-outline.test.tsx";
const outlinePath = "src/components/apps/SoulTestOutline.tsx";
const huntPagePath = "src/pages/apps/AppsHuntPage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = read(outlinePath);
const outlineCode = stripComments(outline);
const huntPage = stripComments(read(huntPagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P7-049"), "记录缺少任务编号 T-P7-049");
ok(recordMd.includes("reczz28dTVzD9ib5"), "记录缺少 record_id");
ok(/401|正文未留存|草案|未验证|15 题|持久化/.test(recordMd), "记录未登记边界口径");

// 2. 草案：进度/上一题/选项数/结果页轮廓/登录闸门/字段白名单
ok(outline.includes("1 /") && outline.includes("15"), "草案缺少进度轮廓：1 / 15");
ok(outline.includes("15"), "草案缺少题量 15");
ok(outline.includes("上一题"), "草案缺少上一题控件");
ok(outline.includes("disabled"), "草案未登记控件禁用状态");
for (const code of ["A", "B", "C"]) {
  ok(outline.includes(code), `草案缺少常规选项编码：${code}`);
}
ok(outline.includes("A–D"), "草案缺少末题选项 A–D");
ok(outline.includes("YYDS"), "草案缺少样本结果代号 YYDS");
ok(outline.includes("神人"), "草案缺少样本结果名称");
ok(outline.includes("查看 Soul 信息"), "草案缺少结果页详情入口轮廓");
ok(outline.includes("SOUL 设定解读"), "草案缺少设定解读段");
ok(outline.includes("推荐原因"), "草案缺少推荐原因段");
ok(outline.includes("请先登录后再进行 Soul 性格测试"), "草案缺少匿名登录提示");
for (const field of ["index", "total", "prompt", "optionCodes"]) {
  ok(outline.includes(field), `题目白名单字段缺少：${field}`);
}
for (const field of [
  "personaCode", "personaName", "interpretation", "recommendation", "entryLabel",
]) {
  ok(outline.includes(field), `结果白名单字段缺少：${field}`);
}
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outlineCode), "草案引入了请求或写调用");
ok(!/\/api\/v1\/activity|20260415|souls\/pick|draw-state|combinations/.test(outlineCode),
  "草案接线了未验证的活动端点串/日期段/装配上下文");
ok(!/react-router-dom|useNavigate|useLocation|<Link/.test(outlineCode), "草案装配了站内路由跳转");
ok(!/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/.test(outlineCode),
  "草案装配了提交/安装写动作");
ok(!/localStorage|sessionStorage/.test(outlineCode), "草案接入了本地持久化");

// 3. 既有应用猎手：不接 SOUL 测试域字段或草案组件
ok(!/SoulTestOutline|soul-test|personaCode/.test(huntPage),
  "猎手页混入了 SOUL 测试域字段或草案组件");

// 4. 草案禁令：不新增测试页面，路由不挂 soul/hermes 入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/SoulTestPage.tsx")),
  "SoulTestPage.tsx 被新增");
ok(!/hermes|soul/i.test(router), "应用路由登记了 soul/hermes 入口");
ok(!router.includes("SoulTestOutline"), "路由引用了草案组件");

// 5. 回归覆盖场景
ok(/1 \/ 15|上一题|A–D|YYDS|神人/.test(testFile), "护栏套件未覆盖题目结构与结果轮廓");
ok(/请先登录/.test(testFile), "护栏套件未覆盖匿名登录闸门");
ok(/GET \/internal\/portal\/apps-hunt/.test(testFile), "护栏套件未核对猎手只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/SoulTestOutline|SoulTestPage/.test(testFile), "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P7-049 SOUL 性格测试题目结构草案护栏校验通过");
