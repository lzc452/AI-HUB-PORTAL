// T-P7-048 Hermes 两步装配落地页与 Soul 轮播草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-048.mjs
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

const recordPath = "docs/execution/T-P7-048-hermes-assembly-outline-frontend.md";
const testPath = "tests/portal-hermes-assembly-outline.test.tsx";
const outlinePath = "src/components/apps/HermesAssemblyOutline.tsx";
const huntPagePath = "src/pages/apps/AppsHuntPage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = read(outlinePath);
const outlineCode = stripComments(outline);
const huntPage = stripComments(read(huntPagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P7-048"), "记录缺少任务编号 T-P7-048");
ok(recordMd.includes("reczz28dTVzD8ngy"), "记录缺少 record_id");
ok(/401|unauthorized|正文未留存|草案|未验证|16 种/.test(recordMd), "记录未登记边界口径");

// 2. 草案：Hero/两步流程/轮播字段/盲盒说明/抽取槽位/权限边界/字段白名单
ok(outline.includes("组装你的 Hermes Agent"), "草案缺少 Hero 标题");
ok(outline.includes("OpenClaw"), "草案缺少适配平台 OpenClaw");
ok(outline.includes("选择 Soul"), "草案缺少第 1 步：选择 Soul");
ok(outline.includes("选择技能包"), "草案缺少第 2 步：选择技能包");
ok(outline.includes("下一步"), "草案缺少主按钮：下一步");
ok(outline.includes("16 种 Soul"), "草案缺少 16 种 Soul 说明");
ok(outline.includes("每日 3 次"), "草案缺少每日 3 次盲盒说明");
ok(outline.includes("盲盒"), "草案缺少盲盒说明文案");
ok(outline.includes("上一页"), "草案缺少轮播上一页控件");
ok(outline.includes("下一页"), "草案缺少轮播下一页控件");
ok(outline.includes("人设解读"), "草案缺少人设解读入口");
ok(outline.includes("抽取Soul卡"), "草案缺少抽取控件");
ok(outline.includes("0/3"), "草案缺少抽取次数槽位 0/3");
for (const code of ["YYDS", "MIAO", "MUM"]) {
  ok(outline.includes(code), `草案缺少可见样本代号：${code}`);
}
for (const field of ["code", "name", "comment", "coverUrl", "interpretationLabel"]) {
  ok(outline.includes(field), `卡片白名单字段缺少：${field}`);
}
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outlineCode), "草案引入了请求或写调用");
ok(!/\/api\/v1\/activity|20260415|combinations|draw-state/.test(outlineCode),
  "草案接线了未验证的活动端点串/日期段/装配上下文");
ok(!/react-router-dom|useNavigate|useLocation|<Link/.test(outlineCode), "草案装配了站内路由跳转");
ok(!/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/.test(outlineCode),
  "草案装配了抽取/保存/安装写动作");
ok(!/localStorage|sessionStorage/.test(outlineCode), "草案接入了本地持久化");
ok(!/coverUrl:\s*"https?:/.test(outlineCode), "草案伪造了封面图地址");

// 3. 既有应用猎手：不接 Hermes 域字段或草案组件
ok(!/HermesAssemblyOutline|hermes|matchedSoul/.test(huntPage),
  "猎手页混入了 Hermes 域字段或草案组件");

// 4. 草案禁令：不新增装配页面，路由不挂 hermes/soul 入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/HermesAssemblyPage.tsx")),
  "HermesAssemblyPage.tsx 被新增");
ok(!/hermes|soul/i.test(router), "应用路由登记了 hermes/soul 入口");
ok(!router.includes("HermesAssemblyOutline"), "路由引用了草案组件");

// 5. 回归覆盖场景
ok(/组装你的 Hermes Agent|选择 Soul|选择技能包|上一页|下一页|人设解读|0\/3/.test(testFile),
  "护栏套件未覆盖 Hero/两步流程/轮播/抽取槽位");
ok(/OpenClaw|YYDS|MIAO|MUM/.test(testFile), "护栏套件未覆盖适配平台与样本卡片");
ok(/GET \/internal\/portal\/apps-hunt/.test(testFile), "护栏套件未核对猎手只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/HermesAssemblyOutline|HermesAssemblyPage/.test(testFile), "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P7-048 Hermes 两步装配落地页与 Soul 轮播草案护栏校验通过");
