// T-P3-015 顶部导航与移动抽屉入口分组校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-015.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P3-015-nav-grouping.md'),
  'utf-8',
);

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

// 1. 记录锚点
ok(recordMd.includes('T-P3-015'), '记录缺少任务编号 T-P3-015');
ok(recordMd.includes('reczz28dTVlnCjTF'), '记录缺少 record_id');
ok(/unverified|待确认/.test(recordMd), '记录未标注待确认 / unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. 导航配置：桌面分组 + 移动扁平列表同源自 portalNavItems
const staticData = read('src/apis/static-data.ts');
ok(/export const portalNavItems = \[/.test(staticData), 'static-data.ts 缺少 portalNavItems 配置');
ok(/portalMobileNavItems[^]*portalNavItems\.reduce/.test(staticData), '移动抽屉条目未由 portalNavItems 派生');

const excludedFragments = [
  '/skillpay',
  '/soul',
  '/contest',
  '/enterprise-zone',
  '/areas/',
  '/hermes',
  '/skillspackage',
  'loopforge',
  'verify-signature',
];
for (const fragment of excludedFragments) {
  ok(!staticData.includes(fragment), `导航配置出现排除模块入口: ${fragment}`);
}

// 3. 头部组件：桌面与移动分别消费同一配置源
const header = read('src/components/common/PortalHeader.tsx');
ok(/import \{[^}]*portalNavItems[^}]*\} from ["']@\/apis\/static-data["']/.test(header), 'PortalHeader 未引入 portalNavItems');
ok(/import \{[^}]*portalMobileNavItems[^}]*\} from ["']@\/apis\/static-data["']/.test(header), 'PortalHeader 未引入 portalMobileNavItems');
ok(header.includes('portalNavItems.map'), '桌面导航未遍历 portalNavItems');
ok(header.includes('portalMobileNavItems.map'), '移动抽屉未遍历 portalMobileNavItems');

// 4. 全生产源码：排除模块路径不得作为入口出现（fixtures / generated / 分析文档除外）
const srcFiles = walk(path.join(repoRoot, 'src'), '.ts').concat(walk(path.join(repoRoot, 'src'), '.tsx'));
for (const file of srcFiles) {
  const text = fs.readFileSync(file, 'utf-8');
  const rel = path.relative(repoRoot, file);
  for (const fragment of excludedFragments) {
    ok(!text.includes(fragment), `排除模块路径泄漏进生产源码 ${fragment}: ${rel}`);
  }
}

// 5. 导航叶子链接必须落在本机已登记公开路由白名单内（仅取 portalNavItems 配置块）
const routeWhitelist = ['/', '/apps', '/apps-hunt', '/department-zone', '/skills', '/skillpackage', '/plugins', '/mcp', '/tutorials', '/updates', '/about'];
const navBlock = staticData.slice(staticData.indexOf('export const portalNavItems'), staticData.indexOf('export const portalMobileNavItems'));
const navLeafHrefs = [...navBlock.matchAll(/href:\s*"([^"]+)"/g)].map((m) => m[1].split(/[?#]/)[0]);
for (const href of navLeafHrefs) {
  ok(routeWhitelist.includes(href), `导航链接未登记为本机公开路由: ${href}`);
}

if (failures.length) {
  console.error(`[FAIL] T-P3-015 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P3-015: 桌面/移动入口同源自同一导航配置；排除模块无菜单项；叶子链接均为本机公开路由');
