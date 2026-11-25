// T-P5-036 通知面板与未读数轮廓护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-036.mjs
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

const recordPath = "docs/execution/T-P5-036-notification-panel-outline-frontend.md";
const testPath = "tests/portal-notification-outline.test.tsx";
const hookPath = "src/hooks/notifications.ts";
const bellPath = "src/components/common/PortalHeader.tsx";
const pagePath = "src/pages/dashboard/NotificationsPage.tsx";
const apiPath = "src/apis/notifications.ts";
const routerPath = "src/router/dashboard.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const hook = stripComments(read(hookPath));
const bell = stripComments(read(bellPath));
const page = stripComments(read(pagePath));
const api = stripComments(read(apiPath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P5-036"), "记录缺少任务编号 T-P5-036");
ok(recordMd.includes("reczz28dTVtqJwlo"), "记录缺少 record_id");
ok(/未验证|不补|缺口|不执行真实/.test(recordMd), "记录未登记边界口径");

// 2. hooks：列表按需开启；summary 30s 轮询且后台暂停；写入后统一失效
ok(/usePortalNotificationsList\(enabled = true\)/.test(hook), "列表 hook 未登记按需 enabled 参数");
ok(/refetchInterval: POLL_INTERVAL_MS|refetchInterval: 30_000/.test(hook),
  "未读数未登记 30s 轮询");
ok(/refetchIntervalInBackground: false/.test(hook), "未读数未登记后台暂停轮询");
ok(/invalidateQueries\(\{ queryKey: notificationKeys\.list \}\)/.test(hook),
  "已读写入后未失效列表");
ok(/invalidateQueries\(\{ queryKey: notificationKeys\.summary \}\)/.test(hook),
  "已读写入后未失效未读数");

// 3. 铃铛：未读角标、最近 5 条、按需拉取、加载/空态
ok(/usePortalNotificationsList\(open\)/.test(bell), "铃铛未按展开状态按需拉取列表");
ok(/\.slice\(0, 5\)/.test(bell), "下拉未限制最近 5 条");
ok(/99\+/.test(bell), "角标未登记 99+ 上限");
ok(bell.includes("暂无新通知"), "下拉缺少「暂无新通知」空态");
ok(bell.includes("正在加载通知…"), "下拉缺少加载中轮廓分支");

// 4. 页面：空态 / 错误态 / 详情弹窗轮廓
ok(page.includes("暂无通知"), "列表空态缺少「暂无通知」");
ok(page.includes("没有未读通知"), "未读页签空态文案缺失");
ok(/ErrorState/.test(page), "页面缺少错误态");
ok(page.includes("通知详情"), "详情弹窗 aria-label 缺失");

// 5. API 封装：仅本机已实现的四个端点；目标 /api/v1/notifications 不接线
ok(api.includes("/internal/portal/notifications"), "列表/未读端点封装缺失");
ok(api.includes("/read-all"), "全部已读端点封装缺失");
ok(!/\/api\/v1\/notifications/.test(api), "封装了未接入的目标 /api/v1 通知端点");

// 6. 未验证项不落地：无通知设置页路由 / 页面文件
ok(!/notification-settings|notifications\/settings|NotificationSettings/i.test(router),
  "Dashboard 路由登记了通知设置页");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/dashboard/NotificationSettingsPage.tsx")),
  "通知设置页组件被新增");

// 7. 回归覆盖场景
ok(/暂无通知|暂无新通知/.test(testFile), "护栏套件未覆盖空态");
ok(/标题 n-6|标题 n-7/.test(testFile), "护栏套件未核对 5 条上限（越界条目）");
ok(/summary/.test(testFile), "护栏套件未核对未读数常驻请求");
ok(/SESSION_REQUIRED|401/.test(testFile), "护栏套件未覆盖匿名门槛");
ok(/role\("alert"\)|重试/.test(testFile), "护栏套件未覆盖错误态与重试");
ok(/\/read/.test(testFile), "护栏套件未核对已读请求边界");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P5-036 通知面板与未读数轮廓护栏校验通过");
