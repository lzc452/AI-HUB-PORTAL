// T-P5-038 收藏与关注列表轮廓护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-038.mjs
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

const recordPath = "docs/execution/T-P5-038-stars-following-list-outline-frontend.md";
const testPath = "tests/portal-stars-following-outline.test.tsx";
const toolbarPath = "src/components/dashboard/StarsToolbarOutline.tsx";
const followingPath = "src/components/dashboard/FollowingOutline.tsx";
const pagePath = "src/pages/dashboard/StarsPage.tsx";
const routerPath = "src/router/dashboard.tsx";
const navPath = "src/apis/static-data.ts";
const dashboardPagePath = "src/pages/dashboard/DashboardPage.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const toolbar = stripComments(read(toolbarPath));
const following = stripComments(read(followingPath));
const page = stripComments(read(pagePath));
const router = stripComments(read(routerPath));
const nav = stripComments(read(navPath));
const dashboardPage = stripComments(read(dashboardPagePath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P5-038"), "记录缺少任务编号 T-P5-038");
ok(recordMd.includes("reczz28dTVwQ53Pl"), "记录缺少 record_id");
ok(/当前页|客户端过滤|不触发服务端二次查询|未验证|不补|待后端契约/.test(recordMd), "记录未登记边界口径");

// 2. 收藏工具条：搜索受控；排序/分类/全选/下载为禁用轮廓；不接请求与写链路
ok(/onKeywordChange|keyword/.test(toolbar), "工具条未登记受控搜索关键词");
ok((toolbar.match(/disabled/g)?.length ?? 0) >= 3, "排序/分类/全选/下载禁用轮廓数量不足");
ok(!/apiFetch|useMutation|useState|useQuery|fetch\(|favoriteResource/.test(toolbar),
  "工具条引入了请求、写调用或本地状态翻转");
ok(/最近收藏/.test(toolbar), "工具条缺少「最近收藏」排序轮廓");
ok(/所有场景分类/.test(toolbar), "工具条缺少「所有场景分类」分类轮廓");
ok(/全选当前页/.test(toolbar), "工具条缺少「全选当前页」轮廓");
ok(/下载/.test(toolbar), "工具条缺少批量下载轮廓");

// 3. 收藏页：类型与关键词为当前页过滤；取消收藏禁用；不接收藏 mutation / 批量下载
ok(/filter\(/.test(page), "收藏页未做当前页过滤");
ok(/item\.name|item\.description/.test(page), "关键词过滤未覆盖名称/描述");
ok(!/useFavoriteMutation|favoriteResource\(|useMutation/.test(page),
  "收藏页接入了收藏写 mutation");
ok(!/download/gi.test(page), "收藏页出现了批量下载处理器");
ok(/disabled/.test(page), "条目取消收藏按钮未保持禁用轮廓");
ok(!/q=|category=|sortBy=/.test(page), "收藏页向服务端透传了未验证的搜索/分类/排序参数");

// 4. 关注草案：空态 + CTA + 用户/企业标签；无读端点、无关注/取关写、无编造字段
ok(/我的关注/.test(following), "关注草案缺少「我的关注」标题");
ok(/管理你关注的用户与企业/.test(following), "关注草案缺少副标题");
ok(/还没有关注任何人/.test(following), "关注草案缺少空态标题");
ok(/浏览 Skills/.test(following), "关注草案缺少浏览 Skills CTA");
ok(/\/skills/.test(following), "关注草案 CTA 未指向既有 /skills 路由");
ok(/用户/.test(following) && /企业/.test(following), "关注草案缺少用户/企业两类标签");
ok(!/apiFetch|useMutation|useState|useQuery|fetch\(/.test(following),
  "关注草案引入了请求或本地状态");
ok(!/\/follow|\/following/i.test(following), "关注草案接线了未验证的关注端点");
ok(!/followersCount|isFollowed/.test(following), "关注草案编造了关注关系字段");

// 5. 禁令：FollowingPage / 路由 / 导航 / 页面挂接一律不恢复
ok(!fs.existsSync(path.join(repoRoot, "src/pages/dashboard/FollowingPage.tsx")),
  "FollowingPage.tsx 被新增");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/dashboard/FollowingPage.ts")),
  "FollowingPage.ts 被新增");
ok(!/following|\/follow/i.test(router), "Dashboard 路由登记了关注入口");
ok(!/dashboard\/following|我的关注|关注列表/i.test(nav), "侧栏导航登记了关注入口");
ok(!router.includes("FollowingOutline"), "路由引用了关注草案组件");
ok(!dashboardPage.includes("FollowingOutline"), "工作台页面挂接了关注草案组件");

// 6. 回归覆盖场景
ok(/textbox|searchbox/.test(testFile), "护栏套件未覆盖搜索控件");
ok(/最近收藏|所有场景分类|全选当前页|下载/.test(testFile), "护栏套件未覆盖禁用轮廓控件");
ok(/审批助手应用|数据提取技能/.test(testFile), "护栏套件未覆盖收藏条目渲染");
ok(/不触发服务端二次查询|客户端过滤|当前页/.test(testFile), "护栏套件未核对当前页过滤边界");
ok(/POST|PUT|PATCH|DELETE|favorite|download/.test(testFile), "护栏套件未核对无写请求边界");
ok(/还没有关注任何人|浏览 Skills|用户|企业/.test(testFile), "护栏套件未覆盖关注空态与草案标签");
ok(/SESSION_REQUIRED|401/.test(testFile), "护栏套件未覆盖匿名登录门槛");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P5-038 收藏与关注列表轮廓护栏校验通过");
