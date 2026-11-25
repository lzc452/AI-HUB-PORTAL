// T-P3-017 首页公开区块与榜单接口对齐校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-017.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const recordMd = read('docs/execution/T-P3-017-home-blocks-projection.md');
const homeContent = read('src/apis/home-content.ts');
const staticData = read('src/apis/static-data.ts');
const homePage = read('src/pages/home/HomePage.tsx');
const commonApi = read('src/apis/common.ts');
const typesCommon = read('src/types/common.ts');
const router = read('src/router/index.tsx');

// 1. 记录锚点与限制口径
ok(recordMd.includes('T-P3-017'), '记录缺少任务编号 T-P3-017');
ok(recordMd.includes('reczz28dTVlnAtqs'), '记录缺少 record_id');
ok(/trending/.test(recordMd), '记录未登记 showcase/trending 未留存字段');
ok(/community total|communityTotal|172927/.test(recordMd), '记录未标注 community total 时点样本');
ok(/待确认|unverified|未验证/.test(recordMd), '记录未标注待确认 / unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');
ok(/\/api\/skills/.test(recordMd) && /\/api\/v1/.test(recordMd), '记录未登记两类接口形态对照');

// 2. 静态文案分离：home-content 不回引 static-data；static-data 不再含首页 copy 切片
ok(homeContent.includes('homeCopy'), 'home-content 缺少首页文案 homeCopy');
ok(!homeContent.includes('@/apis/static-data'), 'home-content 反向依赖 eager 聚合模块 static-data');
ok(!/^\s*home:\s*{/m.test(staticData), 'static-data 仍残留首页 copy.home 切片');
ok(!/from\s+"@\/apis\/home-content"/.test(staticData), 'static-data 反向引用 home-content');
ok(!homePage.includes('copy.home.'), 'HomePage 仍引用 static-data 的 copy.home 文案');
ok(homePage.includes('homeCopy'), 'HomePage 未从 home-content 引入 homeCopy');

// 3. 懒加载配置：HomePage 为路由级 lazy 组件
ok(router.includes('lazy(() => import("@/pages/home/HomePage"))'), 'HomePage 未按 lazy 路由登记');

// 4. 投影草案：getHome 覆盖 HomePayload 七组；未留存榜单字段不进模型
for (const segment of ['apps', 'skills', 'plugins', 'mcps', 'departments', 'skillPackages', 'updates']) {
  ok(commonApi.includes(segment), `getHome 投影缺少 ${segment} 段`);
}
const payloadBlock = typesCommon.slice(
  typesCommon.indexOf('export interface HomePayload'),
  typesCommon.indexOf('export interface PageResult'),
);
for (const draftField of ['trending', 'communityTotal', 'categories', 'enterprises']) {
  ok(!payloadBlock.includes(draftField), `HomePayload 登记了未留存字段 ${draftField}`);
}

// 5. 排除模块不进首页配置与页面入口
const excludedFragments = ['/skillpay', '/soul', '/contest', '/enterprise-zone', '/areas/', '/hermes', '/skillspackage', 'loopforge'];
const homeSurface = homeContent + homePage;
for (const fragment of excludedFragments) {
  ok(!homeSurface.includes(fragment), `首页出现排除模块路径: ${fragment}`);
}

// 6. 动画门控：堆叠动画嵌套桌面端断点；悬停定时器用 ref 清理
ok(/mm\.add\("\(min-width: 768px\)"/.test(homePage), 'stack-card 动画未嵌套 768px 断点门控');
ok(/hoverTimer\.current = window\.setTimeout/.test(homePage), '悬停重算定时器未用 ref 句柄');
ok(/window\.clearTimeout\(hoverTimer\.current\)/.test(homePage), '卸载时未清理悬停定时器');

if (failures.length) {
  console.error(`[FAIL] T-P3-017 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P3-017: 首页区块投影七组就位；首页文案随 home-content 进 lazy chunk；未留存字段未补；排除模块缺席；动画门控与定时器清理就位');
