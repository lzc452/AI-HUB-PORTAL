// T-P3-029 验签文档签名轮廓与 about/updates 404 占位护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-029.mjs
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

const recordPath = "docs/execution/T-P3-029-doc-signature-placeholder-frontend.md";
const testPath = "tests/portal-doc-signature.test.tsx";
const outlinePath = "src/pages/docs/verify-signature-outline.ts";
const componentPath = "src/components/docs/SignatureOutlineSection.tsx";
const titlesPath = "src/pages/docs/doc-page-titles.ts";
const viewPath = "src/pages/docs/ContentPageView.tsx";

const recordMd = read(recordPath);
const testFile = read(testPath);
const outline = stripComments(read(outlinePath));
const component = stripComments(read(componentPath));
const titles = stripComments(read(titlesPath));
const view = stripComments(read(viewPath));

// 1. 记录锚点
ok(recordMd.includes("T-P3-029"), "记录缺少任务编号 T-P3-029");
ok(recordMd.includes("reczz28dTVrBDXOP"), "记录缺少 record_id");
ok(recordMd.includes("fec71cf0"), "记录未登记后端证据提交 fec71cf0");
ok(/未验证|未在本机执行/.test(recordMd), "记录未登记未验证边界");

// 2. 七字段白名单逐项登记，键序与后端基线一致
const EXPECTED_KEYS = [
  "content_hash",
  "hash_version",
  "key_id",
  "payload",
  "signature",
  "signed",
  "signed_at",
];
for (const key of EXPECTED_KEYS) {
  ok(outline.includes(`"${key}"`), `白名单缺少字段: ${key}`);
}
ok(!outline.includes("jwks"), "白名单模块出现公钥分发路径 jwks");

// 3. 签名轮廓禁区：不接端点/密钥材料，不下校验结论，不落样本值
const FORBIDDEN_CODE = [
  "/signature",
  "jwks",
  "publicKey",
  "keyMaterial",
  ".pem",
  "importKey",
  "crypto.subtle",
  "验签通过",
  "验签成功",
  "签名有效",
  "已验证",
  "verified",
  "latestVersion",
];
for (const token of FORBIDDEN_CODE) {
  ok(!component.toLowerCase().includes(token.toLowerCase()), `轮廓组件出现禁区: ${token}`);
  ok(!outline.toLowerCase().includes(token.toLowerCase()), `白名单模块出现禁区: ${token}`);
}
ok(!/useQuery|apiFetch|http\./.test(component), "轮廓组件接入了请求链路");
const SAMPLE_VALUE = /[0-9a-f]{32,}|[A-Za-z0-9+/]{40,}={0,2}|1[7-9]\d{11}/;
ok(!SAMPLE_VALUE.test(outline), "白名单模块落入示例哈希/签名/时间戳样本");

// 4. 既有文档链路未登记签名读取端点或 verify-signature 路由
const docsApi = stripComments(read("src/apis/docs.ts"));
const docsHook = stripComments(read("src/hooks/docs.ts"));
const docsRouter = stripComments(read("src/router/docs.tsx"));
ok(!/signature|verify-signature/i.test(docsApi), "docs API 层登记了签名端点");
ok(!/signature|verify-signature/i.test(docsHook), "docs hook 登记了签名读取");
ok(!/verify-signature/.test(docsRouter), "路由登记了 verify-signature 页面");

// 5. 占位标题登记与 404 占位分支
for (const slug of ["tutorials", "about", "updates"]) {
  ok(titles.includes(slug), `占位标题缺少 pageKey: ${slug}`);
}
ok(view.includes("DOC_PAGE_TITLES"), "ContentPageView 未使用占位标题表");
ok(view.includes("status === 404"), "ContentPageView 未区分 404 占位分支");
ok(!/已删除|下线/.test(view), "占位文案把 404 断言为页面已删除/下线");

// 6. 回归覆盖场景
for (const label of ["白名单", "签名", "公钥", "占位标题", "404", "匿名"]) {
  ok(testFile.includes(label), `护栏测试缺少场景：${label}`);
}
ok(testFile.includes("/internal/portal/docs"), "护栏套件未核对既有文档公开端点");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-029 签名轮廓与 404 占位护栏校验通过");
