// T-P5-035 企业关注 toggle 域草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-035.mjs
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

const recordPath = "docs/execution/T-P5-035-enterprise-follow-outline-frontend.md";
const testPath = "tests/portal-follow-outline.test.tsx";
const componentPath = "src/components/dashboard/EnterpriseFollowOutline.tsx";
const routerPath = "src/router/dashboard.tsx";
const navPath = "src/apis/static-data.ts";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const component = stripComments(read(componentPath));
const router = stripComments(read(routerPath));
const nav = stripComments(read(navPath));

// 1. 记录锚点
ok(recordMd.includes("T-P5-035"), "记录缺少任务编号 T-P5-035");
ok(recordMd.includes("reczz28dTVtqJF7x"), "记录缺少 record_id");
ok(/未验证|不接写|不伪造|不新增/.test(recordMd), "记录未登记边界口径");

// 2. 轮廓组件：双态字段；禁用；无请求/写链路/登录弹窗/本地翻转/路由跳转
ok(component.includes("EnterpriseFollowOutline"), "组件未导出轮廓入口");
ok(component.includes("followed"), "草案接口缺少 followed 字段");
ok(component.includes("followersCount"), "草案接口缺少 followersCount 字段");
ok(component.includes("disabled"), "关注按钮未保持禁用轮廓");
ok(!/apiFetch|useMutation|fetch\(|useState|openLoginDialog|useRequireLogin|toast\./.test(component),
  "轮廓组件接入了请求/写调用/登录弹窗或本地状态");
ok(!/from "react-router-dom"|<Link|useNavigate/.test(component), "轮廓组件注册了站内跳转");
ok(!/\/api\/v1\/enterprises.*follow|\/follow/.test(component), "组件登记了未验证关注端点");

// 3. 我的关注页面禁令：无 FollowingPage、无路由、无导航入口
ok(!fs.existsSync(path.join(repoRoot, "src/pages/dashboard/FollowingPage.tsx")), "FollowingPage 页面被新增");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/dashboard/FollowingPage.ts")), "FollowingPage 页面被新增");
ok(!/following|\/follow/i.test(router), "Dashboard 路由登记了关注页");
ok(!/dashboard\/following|我的关注|关注列表/i.test(nav), "导航登记了「我的关注」入口");

// 4. 回归覆盖场景
ok(/\+关注|已关注/.test(testFile), "护栏套件未覆盖双态渲染");
ok(/toBeDisabled|disabled/.test(testFile), "护栏套件未覆盖禁用轮廓");
ok(/apiFetch|useMutation|useState|fetch\(/.test(testFile), "护栏套件未核对无请求/无本地状态");
ok(/FollowingPage|following/.test(testFile), "护栏套件未覆盖关注页面禁令");
ok(/followersCount|followed/.test(testFile), "护栏套件未核对目标字段登记");

// 5. 未验证变体不在前端登记
ok(!/DELETE/i.test(component), "组件登记了 DELETE 取消关注变体");
ok(!/voteCount|downloadCount/.test(component), "组件混入投票/下载计数");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P5-035 企业关注 toggle 域草案护栏校验通过");
