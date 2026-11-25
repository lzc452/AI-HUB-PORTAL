// T-P4-031 发布表单字段与约束护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-031.mjs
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

const recordPath = "docs/execution/T-P4-031-publish-form-constraints-frontend.md";
const testPath = "tests/portal-publish-constraints.test.tsx";
const constraintsPath = "src/apis/publish-constraints.ts";
const pagePath = "src/pages/dashboard/PublishPage.tsx";
const copyPath = "src/apis/static-data.ts";
const schemaPath = "src/schemas/dashboard.ts";

const recordMd = read(recordPath);
const testFile = read(testPath);
const constraints = stripComments(read(constraintsPath));
const page = stripComments(read(pagePath));
const copySrc = stripComments(read(copyPath));
const schema = stripComments(read(schemaPath));

// 1. 记录锚点
ok(recordMd.includes("T-P4-031"), "记录缺少任务编号 T-P4-031");
ok(recordMd.includes("reczz28dTVrBCWo6"), "记录缺少 record_id");
ok(/未验证|未在本机执行|未执行真实发布|不伪造/.test(recordMd), "记录未登记未验证边界");

// 2. 约束草案模块：截图策略对齐 BE screenshot kind；技能包规则仅登记草案
ok(constraints.includes("10 * 1024 * 1024"), "截图/技能包体积上限未登记 10 MB");
ok(constraints.includes("image/png") && constraints.includes("image/jpeg") && constraints.includes("image/webp"), "截图 MIME 白名单不全");
ok(constraints.includes("SKILL.md"), "技能包入口约束未登记 SKILL.md");
ok(constraints.includes("maxFiles: 200"), "技能包文件数上限未登记 200");
ok(constraints.includes("validateScreenshotUpload"), "缺少截图预校验函数");
ok(/github[^\n]*ready:\s*false/.test(constraints), "GitHub 导入未标记为未就绪");

// 3. 发布页：预校验先于上传会话；拒绝时回填截图字段且不发上传请求
const validatorIndex = page.indexOf("validateScreenshotUpload(");
const uploadIndex = page.indexOf("createApplicationUpload(");
ok(validatorIndex !== -1, "发布页未接入截图预校验");
ok(uploadIndex !== -1, "发布页缺少上传会话调用");
ok(validatorIndex < uploadIndex, "上传会话调用早于本地预校验");
ok(page.includes('setError("screenshotAssetIdsText"'), "拒绝文件未回填截图字段级错误");
ok(page.includes('accept="image/png,image/jpeg,image/webp"'), "文件选择器 accept 未对齐 MIME 白名单");

// 4. 禁区：不接 GitHub 导入端点、不接技能文件上传、不伪造扫描/发布成功
ok(!/github\.com|gitImport|importFromGithub/i.test(page), "发布页接入了 GitHub 导入链路");
ok(!/scanStatus:\s*["']passed["']|已通过本地校验即成功/.test(page), "前端伪造了扫描通过结果");

// 5. 既有 Schema 保留 slug/版本客户端约束
ok(schema.includes("slug") && schema.includes("[a-z0-9]"), "slug 小写字母/数字/连字符约束缺失");
ok(schema.includes("version"), "版本号字段约束缺失");
ok(copySrc.includes("uploadRejected"), "发布文案缺少上传拒绝提示");
ok(copySrc.includes("10 MB"), "上传提示未登记 10 MB 上限");

// 6. 回归覆盖场景
for (const label of ["slug", "10 MB", "字段", "GitHub"]) {
  ok(testFile.includes(label), `护栏测试缺少场景：${label}`);
}
ok(testFile.includes("validateScreenshotUpload"), "护栏套件未覆盖截图预校验");
ok(testFile.includes("publishDraftSchema"), "护栏套件未覆盖草稿 Schema 约束");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P4-031 发布表单约束护栏校验通过");
