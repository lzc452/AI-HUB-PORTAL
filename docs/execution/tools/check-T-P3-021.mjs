// T-P3-021 评论列表两层结构 / 排序 / 输入区轮廓前端对齐校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-021.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf-8");
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const recordMd = read("docs/execution/T-P3-021-comments-frontend.md");
const apisCommon = read("src/apis/common.ts");
const typesCommon = read("src/types/common.ts");
const hooksCommon = read("src/hooks/common.ts");
const keysFile = read("src/hooks/keys.ts");
const detailView = read("src/components/common/ResourceDetailView.tsx");
const staticData = read("src/apis/static-data.ts");
const testFile = read("tests/portal-comments.test.tsx");

// 1. 记录锚点与后端契约提交
ok(recordMd.includes("T-P3-021"), "记录缺少任务编号 T-P3-021");
ok(recordMd.includes("reczz28dTVoVb5uy"), "记录缺少 record_id");
ok(recordMd.includes("4fc5319fae512a841e3a9ccd5901e0c974c37bf6"), "记录缺少后端契约提交 hash");
ok(/两层|楼中楼/.test(recordMd), "记录未标注两层结构口径");
ok(/hot/.test(recordMd), "记录未登记 hot 无评分模型禁区");
ok(!/运行时已验证|真实联调已通过|写链路已实现/.test(recordMd), "记录不得声称运行时 / 写链路已验证");

// 2. 页面模型不伪造无证据字段
for (const field of ["likeCount", "liked", "auditStatus", "replyCount", "rootId", "nextCursor", "namespace"]) {
  ok(!typesCommon.includes(field), `评论类型残留无证据字段 ${field}`);
}
ok(/export type PortalCommentSort = "new"/.test(typesCommon), "排序白名单类型缺少 PortalCommentSort");

// 3. 读链路：端点 / 排序归一化 / 匿名重试；不接 hot 与分页游标
ok(/\/internal\/portal\/\$\{resourceType\}\/\$\{resourceId\}\/comments/.test(apisCommon), "评论端点路径未对齐");
ok(/allowAnonymousRetry: true/.test(apisCommon), "评论读链路未启用匿名重试");
ok(/normalizeCommentSort/.test(apisCommon), "缺少评论排序归一化函数");
ok(/value === "new" \? "new" : undefined/.test(apisCommon), "排序归一化未收敛白名单 new");
ok(!/sort=hot|sort: "hot"/.test(apisCommon), "评论 API 残留 hot 热门排序");
ok(!/nextCursor|namespace|offset|limit/.test(apisCommon), "评论 API 残留无契约分页 / 游标 / 命名空间参数");

// 4. Hook 与 queryKey 带排序维度
ok(/useResourceComments\(type: ResourceType, id: string, sort\?: PortalCommentSort\)/.test(hooksCommon), "评论 hook 未接收排序参数");
ok(/commonKeys\.comments\(type, id, sort\)/.test(hooksCommon), "评论 queryKey 未纳入排序维度");
ok(/comments: \(type: ResourceType, id: string, sort\?: string\)/.test(keysFile), "评论 key 定义未纳入排序维度");

// 5. 视图：500 字计数 / 表情图片轮廓 / 排序切换 / 游客聚焦登录；无点赞控件与 hot 选项
ok(/const COMMENT_MAX_LENGTH = 500/.test(detailView), "输入区字数上限未对齐 500");
ok(/\{body\.length\} \/ \{COMMENT_MAX_LENGTH\}/.test(detailView), "输入区未渲染字数计数");
ok(/commentEmoji/.test(staticData), "copy 缺少表情控件文案");
ok(/commentImage/.test(staticData), "copy 缺少图片控件文案");
ok(/commentSortNew/.test(staticData), "copy 缺少最新优先文案");
ok(/commentSortOldest/.test(staticData), "copy 缺少最早优先文案");
ok(/onFocus=\{onRequireLogin\}/.test(detailView), "游客聚焦输入框未接登录拦截");
ok(!/点赞|ThumbsUp|likeCount/.test(detailView), "评论视图残留点赞控件");
ok(!/hot|热门/.test(detailView), "评论视图残留 hot 热门排序入口");

// 6. 回归覆盖：两层 / 空态 / sort=new / 非法回落 / 游客弹窗 / 计数 / 无证据字段剥离
for (const label of ["两层", "空列表", "sort=new", "归一化", "登录弹窗", "0 / 500", "无证据字段"]) {
  ok(testFile.includes(label), `评论回归测试缺少场景：${label}`);
}
ok(/normalizeCommentSort\("hot"\)/.test(testFile), "测试未覆盖非法 hot 排序回落");
ok(/likeCount|liked|auditStatus|replyCount|rootId|nextCursor|namespace/.test(testFile), "测试未断言无证据字段被剥离");
ok(!/post\("\/internal\/portal\/skill/.test(testFile), "回归套件不得发写评论请求");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-021 评论前端对齐校验通过");
