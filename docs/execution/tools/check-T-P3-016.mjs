// T-P3-016 sitemap/robots 路由登记校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-016.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const recordMd = read('docs/execution/T-P3-016-sitemap-robots.md');
const sitemap = read('public/sitemap.xml');
const robots = read('public/robots.txt');
const worker = read('worker/index.js');
const prepare = read('scripts/prepare-sites-build.mjs');

// 1. 记录锚点
ok(recordMd.includes('T-P3-016'), '记录缺少任务编号 T-P3-016');
ok(recordMd.includes('reczz28dTVlnCF7o'), '记录缺少 record_id');
ok(/19/.test(recordMd), '记录未登记目标 19 条参考基线');
ok(/unverified|待确认/.test(recordMd), '记录未标注待确认 / unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. sitemap 轮廓：namespace + 本机公开路由白名单 + 排除模块不收录
const routeWhitelist = ['/', '/apps', '/apps-hunt', '/department-zone', '/skills', '/skillpackage', '/plugins', '/mcp', '/tutorials', '/updates', '/about'];
ok(sitemap.includes('http://www.sitemaps.org/schemas/sitemap/0.9'), 'sitemap 缺少 sitemap namespace');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok(locs.length > 0, 'sitemap 未登记任何 loc');
for (const loc of locs) {
  const url = new URL(loc);
  ok(routeWhitelist.includes(url.pathname), `sitemap 收录未登记 / 排除路由: ${loc}`);
}
const excludedFragments = ['/skillpay', '/soul', '/contest', '/enterprise-zone', '/areas/', '/hermes', '/skillspackage', 'loopforge', 'verify-signature'];
for (const fragment of excludedFragments) {
  ok(!sitemap.includes(fragment), `sitemap 收录排除模块路径: ${fragment}`);
}

// 3. robots.txt 规则：User-agent *；Disallow 空；Sitemap 指针
const robotLines = robots.trim().split(/\r?\n/).map((line) => line.trim());
ok(robotLines.includes('User-agent: *'), 'robots.txt 缺少 User-agent: *');
ok(robotLines.includes('Disallow:'), 'robots.txt 缺少空 Disallow 行');
const sitemapLine = robotLines.find((line) => line.startsWith('Sitemap:'));
ok(Boolean(sitemapLine), 'robots.txt 缺少 Sitemap 指针');
if (sitemapLine) {
  ok(/^Sitemap:\s*https?:\/\/[^/]+\/sitemap\.xml$/.test(sitemapLine), `Sitemap 指针形状异常: ${sitemapLine}`);
}

// 4. worker：静态资产直通；仅 HTML 404 GET/HEAD 回退 index.html
ok(/env\.ASSETS\.fetch\(request\)/.test(worker), 'worker 未先走 ASSETS 静态直通');
ok(/response\.status !== 404/.test(worker), 'worker 未按 404 判定回退');
ok(/acceptsHtml/.test(worker) && /text\/html/.test(worker), 'worker 回退未限定 HTML accept');
ok(/\["GET", "HEAD"\]/.test(worker), 'worker 回退未限定 GET/HEAD 方法');

// 5. 打包脚本：sitemap / robots 纳入 Sites 产物校验
ok(prepare.includes('sitemap.xml'), '打包脚本未校验 sitemap.xml 产物');
ok(prepare.includes('robots.txt'), '打包脚本未校验 robots.txt 产物');

if (failures.length) {
  console.error(`[FAIL] T-P3-016 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P3-016: sitemap 仅收录本机公开路由；robots 三行规则就位；worker 静态直通 + HTML 回退语义保留；打包产物校验就位');
