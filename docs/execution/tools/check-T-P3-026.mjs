// T-P3-026 使用指南章节顺序/锚点白名单护栏校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-026.mjs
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

const recordPath = "docs/execution/T-P3-026-guide-frontend.md";
const testPath = "tests/portal-guide.test.tsx";
const recordMd = read(recordPath);
const testFile = read(testPath);
const guideSource = read("src/pages/docs/guide-outline.ts");
const docsSource = read("src/apis/docs.ts");
const fixtures = read("src/apis/fixtures.ts");
const markdownSource = read("src/components/common/MarkdownContent.tsx");

// 1. 记录锚点
ok(recordMd.includes("T-P3-026"), "记录缺少任务编号 T-P3-026");
ok(recordMd.includes("reczz28dTVrBDZJJ"), "记录缺少 record_id");
ok(/章节顺序|章节对照/.test(recordMd), "记录未登记章节顺序口径");
ok(/未验证|未在本机执行/.test(recordMd), "记录未登记 CLI 未执行验证边界");

// 2. 章节登记：顺序、范围内锚点、排除锚点不进章节表
const EXPECTED_LABELS = [
  "发布准备", "注册实名", "API Token", "CLI 安装", "连接服务",
  "准备发布", "更新", "对话发布", "FAQ", "快捷入口",
];
const labelMatches = EXPECTED_LABELS.map(
  (label) => new RegExp(`label: "${label}"`).test(guideSource),
);
ok(labelMatches.every(Boolean), "章节登记缺少目标标签");
ok(guideSource.includes('anchor: "publish-via-cli"'), "范围内主锚点 publish-via-cli 未登记");
for (const excluded of ["trace-evaluation", "team-register-manage", "skillpay-overview"]) {
  ok(guideSource.includes(excluded), `排除锚点 ${excluded} 未列入排除清单`);
}
// 章节表锚点列不得混入排除锚点（EXCLUDED_GUIDE_ANCHORS 区块之外）
const chapterBlock = guideSource.slice(
  guideSource.indexOf("GUIDE_CHAPTERS"),
  guideSource.indexOf("GUIDE_IN_SCOPE_ANCHOR"),
);
for (const excluded of ["trace-evaluation", "team-register-manage", "skillpay-overview"]) {
  ok(!chapterBlock.includes(excluded), `章节表混入排除锚点: ${excluded}`);
}

// 3. fixture 指南草案：标题顺序一致，排除锚点与被禁入口不进入正文
const tutorialRegion = fixtures.slice(
  fixtures.indexOf("tutorials:"),
  fixtures.indexOf("about:"),
);
const headings = tutorialRegion
  .split("\n")
  .filter((line) => line.includes("## "))
  .map((line) => line.match(/## (.+?)\\n|## ([^"\\]+)/)?.[1] ?? line.match(/## ([^"\\]+)/)?.[1] ?? "")
  .map((item) => item.trim());
// fixture 为数组 join 写法，标题以字符串字面量出现，逐标签核对顺序
let cursor = tutorialRegion.indexOf("发布准备");
for (const label of EXPECTED_LABELS) {
  const next = tutorialRegion.indexOf(label, cursor);
  ok(next >= 0, `fixture 指南缺少章节标签: ${label}`);
  cursor = next;
}
for (const excluded of ["trace-evaluation", "team-register-manage", "skillpay-overview"]) {
  ok(!tutorialRegion.includes(excluded), `fixture 指南混入排除锚点: ${excluded}`);
}
ok(!tutorialRegion.includes("/dashboard/keys"), "fixture 指南恢复了 API Key 管理入口");
ok(!tutorialRegion.includes("skillpay"), "fixture 指南混入 SkillPay");
ok(!tutorialRegion.includes("enterprise-zone"), "fixture 指南混入企业专区");

// 4. 读链路：公开 GET、匿名重试；无写端点；无 slug/锚点插件
ok(docsSource.includes("/internal/portal/docs/"), "指南读端点路径缺失");
ok(docsSource.includes("allowAnonymousRetry: true"), "指南读端点未开启匿名重试");
ok(!/post\(|put\(|patch\(|delete\(/i.test(docsSource), "指南模块登记了写请求");
ok(markdownSource.includes("remarkGfm"), "Markdown 未启用 GFM");
ok(markdownSource.includes("rehypeSanitize"), "Markdown 未启用 sanitize 清理");
ok(!/remark-slug|rehype-slug/.test(markdownSource), "Markdown 接入了标题 slug 插件");

// 5. 回归覆盖场景
for (const label of ["章节", "锚点", "清理", "排除", "404", "匿名"]) {
  ok(testFile.includes(label), `指南护栏测试缺少场景：${label}`);
}
ok(testFile.includes("/internal/portal/docs/tutorials"), "测试未核对指南端点");
ok(!/post\("\/internal\/portal\/docs/.test(testFile), "护栏套件不得发指南写请求");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-026 使用指南章节与锚点白名单护栏校验通过");
