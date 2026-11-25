// T-P4-031 发布表单字段与约束回归：
// slug/版本/名称/说明/变更说明等 Zod 客户端约束；截图预校验（类型/体积）在
// 上传会话之前拦截并给出字段级原因；技能包约束与上传方式仅登记草案。
// 不连真实后端、不执行真实发布/上传/提交；服务端校验结果不在本机伪造。
import { describe, expect, it } from "vitest";

import { fallbacks, copy } from "@/apis/static-data";
import {
  SCREENSHOT_UPLOAD_POLICY,
  SKILL_BUNDLE_POLICY,
  PUBLISH_UPLOAD_SOURCES,
  validateScreenshotUpload,
} from "@/apis/publish-constraints";
import { publishDraftSchema } from "@/schemas";
import { useDashboardStore } from "@/store";

const MB = 1024 * 1024;

const validNative = {  type: "skill" as const,
  name: "可信资源",
  slug: "trusted-skill",
  description: "这是一个经过验证且可以安全使用的企业资源。",
  tagsText: "企业，可信",
  version: "1.0.0",
  changelog: "首次发布版本",
  repositoryUrl: "",
  connectionType: "streamable_http" as const,
};

function fieldIssues(input: Record<string, unknown>, field: string) {
  const result = publishDraftSchema.safeParse(input);
  if (result.success) return [];
  return result.error.issues.filter((issue) => issue.path[0] === field);
}

describe("T-P4-031 草稿 Schema 字段约束", () => {
  it("合法 native 草稿通过校验，版本默认 1.0.0", () => {
    const parsed = publishDraftSchema.parse(validNative);
    expect(parsed.version).toBe("1.0.0");
    expect(useDashboardStore.getState().drafts.skill.version).toBe(fallbacks.defaultVersion);
    expect(fallbacks.defaultVersion).toBe("1.0.0");
  });

  it.each(["Upper-Case", "has space", "under_score", "trailing-", "--double", "a_b", "中文标识"])(
    "非法 slug 被拦截并定位到 slug 字段：%s",
    (slug) => {
      expect(fieldIssues({ ...validNative, slug }, "slug").length).toBeGreaterThan(0);
    },
  );

  it("合法 slug 通过：trusted-skill 与 skill-2", () => {
    expect(fieldIssues({ ...validNative, slug: "trusted-skill" }, "slug")).toHaveLength(0);
    expect(fieldIssues({ ...validNative, slug: "skill-2" }, "slug")).toHaveLength(0);
  });

  it.each(["!", "", "1.0 0", "中文版本", "-1.0.0"])("非法版本号被拦截并定位到 version 字段：%s", (version) => {
    expect(fieldIssues({ ...validNative, version }, "version").length).toBeGreaterThan(0);
  });

  it("名称过短、说明过短、变更说明过短各自定位字段", () => {
    expect(fieldIssues({ ...validNative, name: "短" }, "name").length).toBeGreaterThan(0);
    expect(fieldIssues({ ...validNative, description: "太短" }, "description").length).toBeGreaterThan(0);
    expect(fieldIssues({ ...validNative, changelog: "短" }, "changelog").length).toBeGreaterThan(0);
  });

  it("非法仓库 URL 被定位到 repositoryUrl 字段", () => {
    expect(fieldIssues({ ...validNative, repositoryUrl: "not-a-url" }, "repositoryUrl").length).toBeGreaterThan(0);
  });
});

describe("T-P4-031 截图客户端预校验", () => {
  it("PNG/JPEG/WebP 且体积达标时通过本地预校验", () => {
    expect(validateScreenshotUpload({ fileName: "a.png", mimeType: "image/png", sizeBytes: 2 * MB })).toBeNull();
    expect(validateScreenshotUpload({ fileName: "b.jpg", mimeType: "image/jpeg", sizeBytes: MB })).toBeNull();
    expect(validateScreenshotUpload({ fileName: "c.webp", mimeType: "image/webp", sizeBytes: 3 * MB })).toBeNull();
  });

  it("GIF/SVG 等非白名单类型被拒绝并给出类型原因", () => {
    const gif = validateScreenshotUpload({ fileName: "d.gif", mimeType: "image/gif", sizeBytes: MB });
    const svg = validateScreenshotUpload({ fileName: "e.svg", mimeType: "image/svg+xml", sizeBytes: MB });
    expect(gif).toContain("PNG");
    expect(svg).toContain("PNG");
  });

  it("超过 10 MB 被拒绝并给出体积原因", () => {
    const oversized = validateScreenshotUpload({ fileName: "big.png", mimeType: "image/png", sizeBytes: 10 * MB + 1 });
    expect(oversized).toContain("10 MB");
  });

  it("空/非正整数体积被拒绝", () => {
    expect(validateScreenshotUpload({ fileName: "x.png", mimeType: "image/png", sizeBytes: 0 })).toContain("大小无效");
    expect(validateScreenshotUpload({ fileName: "x.png", mimeType: "image/png", sizeBytes: Number.NaN })).toContain("大小无效");
  });

  it("截图策略与后端 screenshot kind 对齐：10 MB、三种 MIME", () => {
    expect(SCREENSHOT_UPLOAD_POLICY.maxSizeBytes).toBe(10 * MB);
    expect(SCREENSHOT_UPLOAD_POLICY.allowedMimeTypes).toEqual(["image/png", "image/jpeg", "image/webp"]);
  });
});

describe("T-P4-031 目标轮廓约束草案（未接线上传链路）", () => {
  it("登记技能包约束：SKILL.md 入口、最多 200 文件、总计 ≤10.00 MB", () => {
    expect(SKILL_BUNDLE_POLICY.requiredEntry).toBe("SKILL.md");
    expect(SKILL_BUNDLE_POLICY.maxFiles).toBe(200);
    expect(SKILL_BUNDLE_POLICY.maxTotalBytes).toBe(10 * MB);
  });

  it("上传方式轮廓：本地上传就绪，GitHub 导入未就绪", () => {
    const sources = Object.fromEntries(PUBLISH_UPLOAD_SOURCES.map((item) => [item.key, item]));
    expect(sources.local.ready).toBe(true);
    expect(sources.github.ready).toBe(false);
  });

  it("拦截拒绝文案已登记到发布文案块", () => {
    expect(copy.publish.uploadRejected).toBeTruthy();
    expect(copy.publish.uploadNote).toContain("10 MB");
  });
});
