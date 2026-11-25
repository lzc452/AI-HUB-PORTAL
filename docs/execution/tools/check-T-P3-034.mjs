// T-P5-034 收藏 toggle 往返契约护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-034.mjs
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

const recordPath = "docs/execution/T-P5-034-favorite-toggle-contract-frontend.md";
const testPath = "tests/portal-favorite-mutation.test.tsx";
const utilPath = "src/utils/favorite.ts";
const hookPath = "src/hooks/common.ts";
const apiPath = "src/apis/common.ts";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const util = stripComments(read(utilPath));
const hook = stripComments(read(hookPath));
const api = stripComments(read(apiPath));

// 1. 记录锚点
ok(recordMd.includes("T-P5-034"), "记录缺少任务编号 T-P5-034");
ok(recordMd.includes("reczz28dTVtqHGz0"), "记录缺少 record_id");
ok(/未验证|不冒充|不补|不执行真实写/.test(recordMd), "记录未登记边界口径");

// 2. 往返契约：POST body 仅 active；响应三字段；不混入投票/下载字段
ok(api.includes("/favorite"), "API 封装缺少 favorite 端点路径");
ok(api.includes("JSON.stringify({ active })"), "请求体未只上送 active");
for (const field of ["resourceId", "resourceType", "active"]) {
  ok(api.includes(field), `响应契约缺少字段：${field}`);
}
ok(!/voteCount|downloadCount/.test(api), "收藏封装混入投票/下载计数字段");

// 3. 三形态补丁工具：详情/列表/首页；计数 clamp；评分/下载原样保留
ok(util.includes("patchFavoriteCache"), "工具未导出 patchFavoriteCache");
ok(/patchDetail|patchList|patchHome/.test(util), "三形态补丁未分别登记");
for (const collection of ["apps", "skills", "plugins", "mcps"]) {
  ok(util.includes(`"${collection}"`), `首页集合键缺失：${collection}`);
}
ok(util.includes("Math.max(0"), "收藏计数未做非负下限保护");
ok(!/\bscore\s*:/.test(util), "补丁改写了评分字段");
ok(!/\bdownloads\s*:/.test(util), "补丁改写了下载量字段");

// 4. mutation：取消在途读取、快照、失败回滚、settled 失效
ok(hook.includes("cancelQueries"), "onMutate 未取消在途读取");
ok(hook.includes("getQueriesData"), "未快照缓存用于回滚");
ok(hook.includes("patchFavoriteCache"), "mutation 未接入三形态补丁");
ok(/onError[\s\S]*snapshots\?/.test(hook), "失败未按快照回滚");
ok(hook.includes("onSettled"), "缺少 settled 失效重取");
ok(hook.includes("invalidateQueries"), "settled 未失效相关查询");

// 5. 回归覆盖场景
for (const label of ["resourceId", "resourceType", "active"]) {
  ok(testFile.includes(label), `护栏测试缺少响应字段锚点：${label}`);
}
ok(/三形态|详情\/列表\/首页/.test(testFile), "护栏套件未覆盖三形态一致");
ok(/取消收藏|active: false/.test(testFile), "护栏套件未覆盖取消收藏");
ok(/在途|cancelQueries/.test(testFile), "护栏套件未覆盖在途读取取消");
ok(/失败回滚|回滚/.test(testFile), "护栏套件未覆盖失败快照回滚");
ok(/settled|失效|invalidate/i.test(testFile), "护栏套件未覆盖 settled 失效重取");
ok(/无关写请求|favorite/.test(testFile), "护栏套件未覆盖无关写请求排除");
ok(/游客|匿名|匿名点击/.test(testFile), "护栏套件未覆盖游客门槛");
ok(/形态不匹配|跳过/.test(testFile), "护栏套件未覆盖形态不匹配跳过");

// 6. 边界：不登记未捕获的 slug 级 star 端点；收藏数不冒充评分/下载
ok(!/\/api\/v1\/skills.*star|\/starred/.test(api + testFile), "登记了未捕获的 slug 级 star 端点");
ok(!/voteCount/.test(testFile), "测试把评论投票计数混入收藏");
ok(/score|downloads/.test(testFile), "测试未核对评分/下载量保持不动");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P5-034 收藏 toggle 往返契约护栏校验通过");
