// T-P4-030 发布页游客路由拦截护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-030.mjs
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

// 剥离行注释与块注释，避免禁区词出现在证据说明里被误判。
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
}

const recordPath = "docs/execution/T-P4-030-publish-gate-frontend.md";
const testPath = "tests/portal-publish-gate.test.tsx";
const guardsPath = "src/router/guards.tsx";
const copyPath = "src/apis/static-data.ts";
const routerPath = "src/router/index.tsx";
const dashboardRouter = "src/router/dashboard.tsx";
const publishPage = "src/pages/dashboard/PublishPage.tsx";

const recordMd = read(recordPath);
const testFile = read(testPath);
const guards = stripComments(read(guardsPath));
const copySrc = stripComments(read(copyPath));
const routerSrc = stripComments(read(routerPath));
const dashboardSrc = stripComments(read(dashboardRouter));
const pageSrc = stripComments(read(publishPage));

// 1. 记录锚点
ok(recordMd.includes("T-P4-030"), "记录缺少任务编号 T-P4-030");
ok(recordMd.includes("reczz28dTVrBF3XY"), "记录缺少 record_id");
ok(/未验证|未在本机执行|未执行真实发布/.test(recordMd), "记录未登记未验证边界");

// 2. 拦截文案与双按钮
ok(copySrc.includes("需要登录才能访问"), "拦截标题未对齐审计原文");
ok(copySrc.includes("该页面需要登录后才能查看，请先登录您的账号"), "拦截描述未对齐审计原文");
ok(copySrc.includes("requiredRegisterButton"), "拦截面板缺少注册入口文案键");
ok(guards.includes("requiredButton"), "拦截面板缺少登录主按钮");
ok(guards.includes("requiredRegisterButton"), "拦截面板缺少注册次级按钮");
ok((guards.match(/openLoginDialog\(/g) || []).length >= 2, "登录/注册按钮均应打开全局 LoginDialog");

// 3. 不新增独立登录/注册页，不绕认证
ok(!/path:\s*["']\/register["']/.test(routerSrc), "路由新增了独立注册页");
const loginRoute = routerSrc.match(/path:\s*["']\/login["'][^\n]*/);
ok(!loginRoute || /Navigate/.test(loginRoute[0]), "路由把 /login 落地为独立登录页");
ok(routerSrc.includes("AuthGuard"), "主路由未由 AuthGuard 包裹");
ok(dashboardSrc.includes("PublishPage"), "dashboard 发布子路由未登记 PublishPage");

// 4. 发布页写链路仅在提交动作触发，挂载期不发草稿/版本/提交写请求
const effectBlocks = pageSrc.split("useEffect(").slice(1);
for (const block of effectBlocks) {
  const body = block.slice(0, block.indexOf("});"));
  ok(!/mutate\(|mutateAsync\(/.test(body), "发布页在 effect 挂载期触发写变更");
}
ok(!/fetch\s*\(\s*["'][^"']*\/versions/.test(pageSrc), "发布页出现版本端点直连");

// 5. 回归覆盖场景
for (const label of ["拦截", "注册", "写请求", "returnTo", "已登录", "匿名"]) {
  ok(testFile.includes(label), `护栏测试缺少场景：${label}`);
}
ok(testFile.includes("/dashboard/publish"), "护栏套件未核对发布路径");
ok(/versions|submit/.test(testFile), "护栏套件未覆盖版本/提交写请求断言");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P4-030 发布页游客拦截护栏校验通过");
