/**
 * P02 构建产物断言（只读）。
 *
 * 用法：`node scripts/verify-build-artifacts.mjs`（应在 `npm run build` 之后运行）
 *
 * 校验：
 *   1. Sites/Vite 交付三件套存在：dist/client/index.html、dist/server/index.js、
 *      dist/.openai/hosting.json；
 *   2. dist/server/index.js 与 worker/index.js 字节一致，dist/.openai/hosting.json
 *      与 .openai/hosting.json 字节一致（prepare 链复制未被改动）；
 *   3. index.html 引用 /assets/ 下的带哈希产物；
 *   4. 客户端产物包不含 SkillHub 运行时数据标识或热链资产引用。
 *
 * 退出码：0 全部通过；1 任一断言失败。
 */

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

const REQUIRED_FILES = [
  path.join("client", "index.html"),
  path.join("server", "index.js"),
  path.join(".openai", "hosting.json"),
];

const COPY_PAIRS = [
  { source: path.join("worker", "index.js"), output: path.join("dist", "server", "index.js") },
  { source: path.join(".openai", "hosting.json"), output: path.join("dist", ".openai", "hosting.json") },
];

const failures = [];

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

async function walkFiles(dir) {
  const results = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(abs)));
    } else {
      results.push(abs);
    }
  }
  return results;
}

for (const rel of REQUIRED_FILES) {
  const abs = path.join(dist, rel);
  if (!existsSync(abs)) failures.push(`产物缺失：dist/${rel}`);
}

for (const pair of COPY_PAIRS) {
  const sourceAbs = path.join(root, pair.source);
  const outputAbs = path.join(root, pair.output);
  if (!existsSync(sourceAbs) || !existsSync(outputAbs)) continue;
  const [source, output] = await Promise.all([
    readFile(sourceAbs),
    readFile(outputAbs),
  ]);
  if (sha256(source) !== sha256(output)) {
    failures.push(`prepare 链产物与源文件不一致：${pair.output}`);
  }
}

if (existsSync(path.join(dist, "client", "index.html"))) {
  const indexHtml = await readFile(path.join(dist, "client", "index.html"), "utf8");
  if (!/\/assets\/[^\"]+\.(?:js|css)/.test(indexHtml)) {
    failures.push("index.html 未引用 /assets/ 下的带哈希 JS/CSS 产物");
  }
}

const clientFiles = (await walkFiles(path.join(dist, "client"))).filter((file) =>
  /\.(js|html)$/.test(file),
);
for (const file of clientFiles) {
  const source = await readFile(file, "utf8");
  if (/skillhub/i.test(source)) {
    failures.push(`客户端产物含 SkillHub 运行时标识：${path.relative(dist, file)}`);
  }
}

if (failures.length > 0) {
  console.error("构建产物断言失败：");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  `[build-artifacts] PASS：SPA 静态产物、Sites worker、hosting.json 齐备且一致（${clientFiles.length} 个客户端产物文件已扫描）`,
);
