// P01 聚焦静态检查：本地代理目标与 Portal/Console 分端 SSO 约定。
// 只读 vite 配置源码、apis/auth 源码与纯路径构造函数；不连真实后端、不跑真实 OAuth。
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { createDingTalkCallbackPath } from "@/apis/auth";

const repoRoot = process.cwd();
const srcDir = path.join(repoRoot, "src");

function readSource(rel: string): string {
  return readFileSync(path.join(repoRoot, rel), "utf8");
}

function readSrc(rel: string): string {
  return readFileSync(path.join(srcDir, rel), "utf8");
}

describe("P01 本地代理约定", () => {
  const viteConfig = readSource("vite.config.ts");

  it("/internal 与 /v1 均转发到本机后端 3001", () => {
    expect(viteConfig).toContain('"/internal": "http://127.0.0.1:3001"');
    expect(viteConfig).toContain('"/v1": "http://127.0.0.1:3001"');
  });

  it("代理目标不再指向旧的 3000 端口", () => {
    expect(viteConfig).not.toContain("3000");
  });
});

describe("P01 Portal 分端 SSO 约定", () => {
  const authSource = readSrc(path.join("apis", "auth.ts"));

  it("Portal 只走 start 起点与本仓根路径回调，不使用 Console 的 /login 回调", () => {
    expect(authSource).toContain("/internal/identity/login/dingtalk/start");
    expect(authSource).toContain("/internal/identity/login/dingtalk/complete");
    expect(authSource).not.toContain("/console/login");
    expect(authSource).not.toMatch(/\/login\?dingtalk/);
  });

  it("回调路径为 /?dingtalk=complete&returnTo=…，returnTo 原样编码", () => {
    const callback = createDingTalkCallbackPath("/dashboard/me?tab=profile");
    const url = new URL(callback, "https://portal.example");
    expect(url.pathname).toBe("/");
    expect(url.searchParams.get("dingtalk")).toBe("complete");
    expect(url.searchParams.get("returnTo")).toBe("/dashboard/me?tab=profile");
  });

  it("运行时代码不向 /api/v1 草案发请求", () => {
    const apiFiles = readdirSync(path.join(srcDir, "apis")).filter((file) =>
      file.endsWith(".ts"),
    );
    for (const file of apiFiles) {
      const source = readFileSync(path.join(srcDir, "apis", file), "utf8");
      expect(source).not.toContain("/api/v1");
      expect(source).not.toMatch(/fetch\(\s*["`]https?:\/\//);
    }
  });
});
