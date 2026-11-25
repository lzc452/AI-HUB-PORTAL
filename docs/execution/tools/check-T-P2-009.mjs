// T-P2-009 文档统一内容渲染与页面语义审计校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P2-009.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
}
function walk(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

// 1. 执行记录锚点：任务编号、关联 P3 条目、未验证标注；不得声称运行时已验证。
const recordMd = read('docs/execution/T-P2-009-content-render-audit.md');
ok(recordMd.includes('T-P2-009'), '记录缺少任务编号 T-P2-009');
ok(recordMd.includes('reczz28dTVrBDZJJ'), '记录缺少 T-P3-026 record_id');
ok(recordMd.includes('reczz28dTVrBDXOP'), '记录缺少 T-P3-029 record_id');
ok(/unverified|待确认|未验证/.test(recordMd), '记录未标注待确认 / unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. MarkdownContent：GFM + sanitize 在位；无顶层注册副作用；未引入章节锚点插件。
const markdown = read('src/components/common/MarkdownContent.tsx');
ok(/remarkGfm/.test(markdown), 'MarkdownContent 未启用 remark-gfm');
ok(/rehypeSanitize/.test(markdown), 'MarkdownContent 未启用 rehype-sanitize');
ok(!/registerLanguage|remark-slug|rehype-slug/.test(markdown), 'MarkdownContent 引入了未约定的锚点 / 注册插件');
ok(!/^\s*[A-Za-z_$][\w$]*\.[\w$]+\(/.test(markdown), 'MarkdownContent 模块顶层存在执行副作用');

// 3. ContentPageView：加载 / 异常 / 空态分支；正文来自 query；目录为跨页导航。
const view = read('src/pages/docs/ContentPageView.tsx');
ok(/useContentPageQuery/.test(view), 'ContentPageView 未接入 useContentPageQuery');
ok(/LoadingState/.test(view), 'ContentPageView 缺少加载态');
ok(/ErrorState/.test(view), 'ContentPageView 缺少异常态');
ok(/EmptyState/.test(view), 'ContentPageView 缺少空态组件');
ok(/trim\(\)\.length\s*===\s*0/.test(view), 'ContentPageView 未对空白正文做空态判定');
ok(/docsNavigation/.test(view), 'ContentPageView 目录未复用 docsNavigation 静态导航');

// 4. apis 投影：bodyMarkdown 缺失回落空串，不把 undefined 透到渲染层。
const docsApi = read('src/apis/docs.ts');
ok(/bodyMarkdown\s*\?\?\s*""/.test(docsApi), 'apis/docs.ts 未对 bodyMarkdown 做空串兜底');

// 5. DetailTabs：纯展示组件，按 tabs 配置映射 TabsTrigger。
const tabs = read('src/components/common/DetailTabs.tsx');
ok(/DetailTab\[\]/.test(tabs), 'DetailTabs tabs prop 类型缺失');
ok(/tabs\.map\(\(tab\)/.test(tabs), 'DetailTabs 未按配置映射页签');

// 6. 边界保留：不得把目标章节锚点 id 或二进制附件预览形态回填进生产源码。
const srcFiles = walk(path.join(repoRoot, 'src'), '.ts').concat(walk(path.join(repoRoot, 'src'), '.tsx'));
const targetAnchors = ['publish-via-cli', 'trace-evaluation', 'team-register-manage'];
const binaryExts = ['.xlsx', '.pptx', '.pdf', '.xls', '.ppt'];
for (const file of srcFiles) {
  const text = fs.readFileSync(file, 'utf-8');
  const rel = path.relative(repoRoot, file);
  for (const anchor of targetAnchors) {
    ok(!text.includes(anchor), `目标章节锚点泄漏进生产源码 ${anchor}: ${rel}`);
  }
  for (const ext of binaryExts) {
    ok(!text.includes(ext), `二进制附件扩展名预览形态泄漏进生产源码 ${ext}: ${rel}`);
  }
}

// 7. 测试覆盖：正常 / 异常 / 空态 / 加载 / 链接清理用例存在于独立测试文件。
const testFile = read('tests/docs-content.test.tsx');
ok(/正在加载文档/.test(testFile), '测试缺少加载态用例');
ok(/getByRole\("alert"\)/.test(testFile), '测试缺少异常态用例');
ok(/暂无内容/.test(testFile), '测试缺少空态用例');
ok(/javascript:/.test(testFile), '测试缺少不安全链接清理用例');
ok(/https:\/\//.test(testFile), '测试缺少安全链接保留用例');

if (failures.length) {
  console.error(`[FAIL] T-P2-009 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P2-009: 文档页加载/异常/空态分支就位；Markdown GFM+sanitize 在位；投影空串兜底；无目标锚点/二进制附件形态回填；测试覆盖正常/异常/空态/加载/链接清理');
