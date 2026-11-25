import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import {
  ApiError,
  apiFetch,
  fetchResourceList,
  mapPortalResource,
  queryString,
} from "@/apis";
import type { PortalResourceItemDto, ResourceType } from "@/types";
import { server } from "./setup";

/**
 * T-P8-052 契约投影 / 错误码 / 分页形状补齐用例。
 *
 * 盘点结论：401 三分支（actor 匿名探测、写端点弹窗、公开读匿名重试成功/失败）、
 * 详情投影、评论排序与回复树、schema 回落、收藏乐观补丁与回滚、MCP 枚举守卫、
 * 专家包分页信封与成员 href 均已有专属套件断言，本文件不重复计数。
 * 以下用例只覆盖既有套件未直连覆盖的投影/错误信封/请求头/分页形状。
 */

const CREATED_AT = "2026-08-26T08:00:00.000Z";

function dto(overrides: Partial<PortalResourceItemDto> = {}): PortalResourceItemDto {
  return {
    resourceId: "r-1",
    resourceType: "app",
    ownerEmployeeId: "E1001",
    ownerName: "林知行",
    slug: "demo",
    name: "演示应用",
    summary: "摘要",
    status: "published",
    metadata: {},
    favoriteCount: 3,
    isFavorited: false,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  };
}

function clearCsrfCookie(): void {
  document.cookie = "csrf_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

describe("T-P8-052 错误信封投影（toApiError 兜底与 issues 归一化）", () => {
  it("500 空问题体回落 PORTAL_REQUEST_FAILED 错误码与兜底文案，traceId 缺省", async () => {
    server.use(http.get("http://localhost/internal/test", () => HttpResponse.json({}, { status: 500 })));
    const error = await apiFetch("http://localhost/internal/test").catch((value: unknown) => value);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 500,
      code: "PORTAL_REQUEST_FAILED",
      message: "请求失败",
      issues: [],
    });
    expect((error as ApiError).traceId).toBeUndefined();
  });

  it("仅 message 无 detail 时 message 优先于兜底文案，code 仍回落", async () => {
    server.use(http.get("http://localhost/internal/test", () => HttpResponse.json(
      { message: "服务暂不可用", traceId: "t-7" },
      { status: 502 },
    )));
    const error = await apiFetch("http://localhost/internal/test").catch((value: unknown) => value);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 502,
      code: "PORTAL_REQUEST_FAILED",
      message: "服务暂不可用",
      traceId: "t-7",
    });
  });

  it("issues 非法条目剔除，path 字符串按点拆分、空段剔除，数组保留", async () => {
    server.use(http.post("http://localhost/internal/test", () => HttpResponse.json({
      code: "DRAFT_VALIDATION_FAILED",
      detail: "草稿未通过提交校验",
      issues: [
        null,
        "not-an-object",
        { code: "MISSING_MESSAGE" },
        { message: "缺少 code" },
        { code: "EMPTY_SEGMENTS", message: "空段路径", path: ".a..b." },
        { code: "LEGACY_ARRAY", message: "数组路径", path: ["faq", "0", "answer"] },
        { code: "NO_PATH", message: "无路径" },
      ],
    }, { status: 400 })));

    const error = await apiFetch("http://localhost/internal/test", { method: "POST" })
      .catch((value: unknown) => value) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.issues).toHaveLength(3);
    expect(error.issues[0]).toMatchObject({ code: "EMPTY_SEGMENTS", message: "空段路径", path: ["a", "b"] });
    expect(error.issues[1]).toMatchObject({ code: "LEGACY_ARRAY", message: "数组路径", path: ["faq", "0", "answer"] });
    expect(error.issues[2]).toMatchObject({ code: "NO_PATH", message: "无路径" });
    expect("path" in error.issues[2]).toBe(false);
  });
});

describe("T-P8-052 写方法请求头（csrf / nonce / timestamp）", () => {
  it("写方法携带 csrf cookie 令牌与 nonce/timestamp，GET 不携带写保护头", async () => {
    clearCsrfCookie();
    document.cookie = "csrf_token=tok-123";
    const captured: { method: string; headers: Headers }[] = [];
    server.use(
      http.post("http://localhost/internal/test", ({ request }) => {
        captured.push({ method: request.method, headers: request.headers });
        return HttpResponse.json({ ok: true });
      }),
      http.get("http://localhost/internal/test", ({ request }) => {
        captured.push({ method: request.method, headers: request.headers });
        return HttpResponse.json({ ok: true });
      }),
    );
    try {
      await apiFetch("http://localhost/internal/test", { method: "POST", body: "{}" });
      await apiFetch("http://localhost/internal/test");

      const post = captured.find((item) => item.method === "POST");
      const get = captured.find((item) => item.method === "GET");
      expect(post?.headers.get("x-csrf-token")).toBe("tok-123");
      expect(post?.headers.get("x-request-nonce")).toBeTruthy();
      expect(post?.headers.get("x-request-timestamp")).toBeTruthy();
      expect(get?.headers.get("x-csrf-token")).toBeNull();
      expect(get?.headers.get("x-request-nonce")).toBeNull();
      expect(get?.headers.get("x-request-timestamp")).toBeNull();
    } finally {
      clearCsrfCookie();
    }
  });

  it("无 csrf cookie 时写方法仍设 nonce/timestamp，但不设 csrf 头", async () => {
    clearCsrfCookie();
    const captured: Headers[] = [];
    server.use(http.put("http://localhost/internal/test", ({ request }) => {
      captured.push(request.headers);
      return HttpResponse.json({ ok: true });
    }));

    await apiFetch("http://localhost/internal/test", { method: "PUT", body: "{}" });

    expect(captured[0].get("x-csrf-token")).toBeNull();
    expect(captured[0].get("x-request-nonce")).toBeTruthy();
    expect(captured[0].get("x-request-timestamp")).toBeTruthy();
  });
});

describe("T-P8-052 列表投影 mapPortalResource", () => {
  it("href 按资源类型分流到对应详情路由", () => {
    const cases: Array<[ResourceType, string]> = [
      ["app", "/apps/E1001/demo"],
      ["skill", "/skills/E1001/demo"],
      ["plugin", "/plugins/E1001/demo"],
      ["mcp", "/mcp/demo"],
    ];
    for (const [type, expectedHref] of cases) {
      const summary = mapPortalResource(dto({ resourceType: type }));
      expect(summary.href).toBe(expectedHref);
    }
  });

  it("metadata 缺失或非对象时图标/头像/部门回落 null，tags 回退 customTagNames", () => {
    const withoutMetadata = mapPortalResource(dto({ metadata: null }));
    expect(withoutMetadata.iconUrl).toBeNull();
    expect(withoutMetadata.owner.avatarUrl).toBeNull();
    expect(withoutMetadata.owner.departmentName).toBeNull();
    expect(withoutMetadata.tags).toEqual([]);

    const fallbackTags = mapPortalResource(dto({ metadata: { tags: [], customTagNames: ["旧标签"] } }));
    expect(fallbackTags.tags).toEqual(["旧标签"]);

    const preferredTags = mapPortalResource(dto({ metadata: { tags: ["新标签"], customTagNames: ["旧标签"] } }));
    expect(preferredTags.tags).toEqual(["新标签"]);
  });

  it("currentVersionId 仅 app 类型挂载，其他类型不带该键", () => {
    const app = mapPortalResource(dto({ resourceType: "app", currentVersionId: "v-9" }));
    expect(app.currentVersionId).toBe("v-9");

    const skill = mapPortalResource(dto({ resourceType: "skill", currentVersionId: "v-9" }));
    expect("currentVersionId" in skill).toBe(false);
  });
});

describe("T-P8-052 分页形状与查询串", () => {
  it("fetchResourceList 展开分页信封并逐项投影，省略 undefined 与空串查询参数", async () => {
    const captured: URL[] = [];
    server.use(http.get("http://localhost/internal/portal/apps", ({ request }) => {
      captured.push(new URL(request.url));
      return HttpResponse.json({
        items: [dto({ resourceId: "x-1" }), dto({ resourceId: "x-2", resourceType: "skill" })],
        total: 2,
        page: 1,
        pageSize: 10,
      });
    }));

    const result = await fetchResourceList(
      "http://localhost/internal/portal/apps",
      { page: 1, pageSize: 10 },
      (item) => {
        const summary = mapPortalResource(item);
        return { id: summary.id, href: summary.href };
      },
    );

    expect(result.total).toBe(2);
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(10);
    expect(result.items).toEqual([
      { id: "x-1", href: "/apps/E1001/demo" },
      { id: "x-2", href: "/skills/E1001/demo" },
    ]);
    const params = captured[0].searchParams;
    expect(params.get("q")).toBeNull();
    expect(params.get("category")).toBeNull();
    expect(params.get("sortBy")).toBeNull();
    expect(params.get("page")).toBe("1");
    expect(params.get("pageSize")).toBe("10");
  });

  it("queryString 省略 undefined 与空串，保留数字/布尔，空参数返回空串", () => {
    expect(queryString({ a: "x", b: undefined, c: "", d: 2, e: true })).toBe("?a=x&d=2&e=true");
    expect(queryString({})).toBe("");
  });
});

describe("T-P8-052 204 响应体", () => {
  it("204 通用分支返回 undefined", async () => {
    server.use(http.get("http://localhost/internal/test", () => new HttpResponse(null, { status: 204 })));
    await expect(apiFetch("http://localhost/internal/test")).resolves.toBeUndefined();
  });
});
