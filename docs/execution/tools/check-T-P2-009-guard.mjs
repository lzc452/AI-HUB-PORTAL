// T-P2-009 游客动作登录守卫校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P2-009-guard.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P2-009-guard-login-gate.md'),
  'utf-8',
);

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
}
function exists(rel) {
  return fs.existsSync(path.join(repoRoot, rel));
}

// 1. 记录锚点与口径
ok(recordMd.includes('T-P2-009'), '记录缺少任务编号 T-P2-009');
ok(recordMd.includes('reczz28dTVjCPzDN'), '记录缺少 record_id');
ok(/待确认|unverified/.test(recordMd), '记录未标注待确认 / unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');
ok(/portal:unauthorized/.test(recordMd) && /portal:session-invalid/.test(recordMd), '记录未登记两个 401 事件分支');

// 2. 会话事件分支：unauthorized 弹窗、session-invalid 只清缓存不弹窗
const sessionApi = read('src/apis/session.ts');
ok(/handleUnauthorized/.test(sessionApi) && /handleSessionInvalid/.test(sessionApi), 'session.ts 缺少两个事件处理器');
ok(/state\.request\)\s*return/.test(sessionApi), 'handleUnauthorized 未在弹窗已开时保留原请求（存在二次覆盖风险）');
ok(/openLoginDialog/.test(sessionApi), 'handleUnauthorized 未打开登录弹窗');
ok(!/handleSessionInvalid[\s\S]{0,400}openLoginDialog/.test(sessionApi), 'handleSessionInvalid 不应打开登录弹窗');

// 3. 适配层三分支：actor 匿名合法不派发；公开读匿名重试；写端点默认派发
const commonApi = read('src/apis/common.ts');
ok(/announceUnauthorized:\s*false/.test(commonApi), 'actor 探测未关闭 unauthorized 事件派发');
ok(/allowAnonymousRetry/.test(commonApi), '公开读端点缺少匿名重试分支');

// 4. 守卫组件：拦截文案 + 自动弹窗
const guards = read('src/router/guards.tsx');
ok(/copy\.login\.requiredTitle/.test(guards), '守卫面板缺少 requiredTitle 文案');
ok(/copy\.login\.requiredDescription/.test(guards), '守卫面板缺少 requiredDescription 文案');
ok(/copy\.login\.requiredButton/.test(guards), '守卫面板缺少 requiredButton 按钮');
ok(/openLoginDialog/.test(guards), 'AuthGuard 未在未登录时打开登录弹窗');

// 5. useRequireLogin：已登录直发，未登录挂起 onSuccess 补发回调
const authHook = read('src/hooks/auth.ts');
ok(/export function useRequireLogin\(\)/.test(authHook), '缺少 useRequireLogin');
ok(/actor\.data/.test(authHook), 'useRequireLogin 未判断登录态');
ok(/openLoginDialog\(\{\s*onSuccess\s*\}\)/.test(authHook), 'useRequireLogin 未挂起 onSuccess 补发回调');

// 6. 弹窗：登录成功先补发 onSuccess，再关闭弹窗 / 跳转
const dialog = read('src/components/auth/LoginDialog.tsx');
ok(/current\?\.onSuccess\?\.\(\)/.test(dialog) || /requestRef\.current\?\.onSuccess\?\.\(\)/.test(dialog), '登录成功后未补发原动作 onSuccess');
ok(/closeLoginDialog\(\)/.test(dialog), '登录成功后未关闭登录弹窗');
// 目标微信 / 手机 / 团队通道未实测，本轮不实现；源码不得硬编码这些入口
ok(!/微信|WeChat|wechat/.test(dialog), '弹窗混入未实测的微信通道入口');
ok(!/手机登录|短信验证码|phone.*login/.test(dialog), '弹窗混入未实测的手机通道入口');
ok(!/团队登录|team.*login/.test(dialog), '弹窗混入未实测的团队通道入口');

// 7. 路由：旧 /login 回首页；dashboard 受 AuthGuard 保护；公开页不挂守卫
const router = read('src/router/index.tsx');
ok(/Navigate replace to="\/"/.test(router), '旧 /login 未重定向回首页');
ok(/<AuthGuard\s*\/>/.test(router), 'dashboard 路由未包裹 AuthGuard');
ok(/dashboardRoutes/.test(router), 'dashboardRoutes 未接入受保护区');

// 8. 既有触发点：收藏 / 评论 / 回复 / 投票 / 打开应用 / 发布 / 通知均接 requireLogin
const detailView = read('src/components/common/ResourceDetailView.tsx');
ok(/toggleFavorite[\s\S]{0,120}requireLogin/.test(detailView) || /requireLogin\(\(\s*=>\s*[\s\S]{0,80}favorite/.test(detailView), '收藏动作未接 requireLogin');
ok(detailView.indexOf('requireLogin') !== -1, '详情页缺少 requireLogin 接线');
const votePage = read('src/pages/apps/AppsHuntPage.tsx');
ok(/requireLogin\(\(\)\s*=>/.test(votePage), '投票动作未接 requireLogin');
const header = read('src/components/common/PortalHeader.tsx');
ok(header.includes('requireLogin') && header.includes('navigate("/dashboard/publish")'), '发布入口未接 requireLogin');
ok(header.includes('requireLogin') && header.includes('navigate("/dashboard/notifications")'), '通知入口未接 requireLogin');

// 9. queryKey 只在 keys.ts 定义，且 keys.ts 零运行时依赖（只允许 import type）
const keys = read('src/hooks/keys.ts');
ok(/^import type/m.test(keys), 'keys.ts 存在运行时依赖，破坏零依赖约束');
ok(!/^import\s+(?!type\s)/m.test(keys), 'keys.ts 存在非 type 的运行时 import');

// 10. 独立测试文件覆盖规定场景
const testFile = 'tests/auth-guard-flow.test.tsx';
ok(exists(testFile), '缺少独立测试文件 tests/auth-guard-flow.test.tsx');
if (exists(testFile)) {
  const tests = read(testFile);
  for (const scenario of ['匿名浏览', 'unauthorized', 'session-invalid', '补发', '拦截文案', '二次覆盖']) {
    ok(tests.includes(scenario), `测试文件未覆盖场景: ${scenario}`);
  }
}

if (failures.length) {
  console.error(`[FAIL] T-P2-009 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P2-009: 游客动作先弹登录并补发；匿名浏览不弹；失效会话只清缓存；无二次覆盖弹窗；守卫文案与触发点就位；未实测通道未混入');
