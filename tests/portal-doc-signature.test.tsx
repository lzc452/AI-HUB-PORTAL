// T-P3-029 验签公开文档签名轮廓与 about/updates 404 占位回归。
// 覆盖：七字段白名单、受控空态、无签名请求与密钥材料、占位页保留标题、
// 未登记 pageKey 404 语义、非 404 仍走错误重试、匿名公开读不弹窗。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import AboutPage from "@/pages/docs/AboutPage";
import UpdatesPage from "@/pages/docs/UpdatesPage";
import SignatureOutlineSection from "@/components/docs/SignatureOutlineSection";
import { DOC_SIGNATURE_FIELD_KEYS, DOC_SIGNATURE_FIELDS } from "@/pages/docs/verify-signature-outline";
import { getContentPage } from "@/apis/docs";
import { useLoginDialogStore } from "@/store/auth";
import type { ContentPageSlug } from "@/types";
import { server } from "./setup";

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function renderDocPage(slug: "about" | "updates") {
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter initialEntries={[`/${slug}`]}>
        <Routes>
          <Route path="/about" element={<AboutPage />} />
          <Route path="/updates" element={<UpdatesPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const docsPayload = (pageKey: string, title: string, bodyMarkdown: string) => ({
  pageKey,
  title,
  summary: "占位摘要。",
  bodyMarkdown,
  publishedAt: "2026-08-01T08:00:00.000Z",
  updatedAt: "2026-08-26T08:00:00.000Z",
});

const NOT_FOUND = {
  code: "PORTAL_CONTENT_PAGE_NOT_FOUND",
  detail: "文档不存在",
};

beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

describe("签名字段白名单与轮廓", () => {
  it("白名单恰好登记基线七字段，键序一致且说明非空", () => {
    expect(DOC_SIGNATURE_FIELD_KEYS).toEqual([
      "content_hash",
      "hash_version",
      "key_id",
      "payload",
      "signature",
      "signed",
      "signed_at",
    ]);
    for (const field of DOC_SIGNATURE_FIELDS) {
      expect(field.label.trim().length).toBeGreaterThan(0);
      expect(field.description.trim().length).toBeGreaterThan(0);
    }
  });

  it("轮廓渲染七字段与受控空态，不含验签通过/签名有效措辞", () => {
    render(<SignatureOutlineSection />);

    for (const key of DOC_SIGNATURE_FIELD_KEYS) {
      expect(screen.getByText(key)).toBeInTheDocument();
    }
    expect(screen.getByText("签名信息暂未提供")).toBeInTheDocument();

    const body = screen.getByRole("heading", { name: "签名信息" }).closest("section")?.textContent ?? "";
    expect(body).not.toContain("验签通过");
    expect(body).not.toContain("签名有效");
    expect(body).not.toContain("已验证");
  });

  it("轮廓不取数：渲染后不产生签名或公钥相关请求", async () => {
    const requests: { method: string; url: string }[] = [];
    server.use(
      http.all("/internal/portal/**/signature", ({ request }) => {
        requests.push({ method: request.method, url: request.url });
        return HttpResponse.json(NOT_FOUND, { status: 404 });
      }),
      http.all("/internal/portal/**/jwks", ({ request }) => {
        requests.push({ method: request.method, url: request.url });
        return HttpResponse.json(NOT_FOUND, { status: 404 });
      }),
    );

    render(<SignatureOutlineSection />);
    await waitFor(() => expect(screen.getByText("签名信息暂未提供")).toBeInTheDocument());
    expect(requests).toHaveLength(0);
  });

  it("白名单字段值不含示例哈希/签名/时间戳样本", () => {
    const sampleValue = /[0-9a-f]{32,}|[A-Za-z0-9+/]{40,}={0,2}|1[7-9]\d{11}/;
    for (const field of DOC_SIGNATURE_FIELDS) {
      expect([field.key, field.label, field.description].join(" ")).not.toMatch(sampleValue);
    }
  });
});

describe("about/updates 404 占位", () => {
  it("about 404 保留占位标题与空态，不断言页面已删除，匿名不弹窗", async () => {
    server.use(
      http.get("/internal/portal/docs/about", () =>
        HttpResponse.json(NOT_FOUND, { status: 404 }),
      ),
    );

    renderDocPage("about");

    await waitFor(() => expect(screen.getByRole("heading", { name: "关于我们" })).toBeInTheDocument());
    expect(screen.getByText("内容暂未发布")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText("已删除")).not.toBeInTheDocument();
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("updates 404 保留更新日志标题占位", async () => {
    server.use(
      http.get("/internal/portal/docs/updates", () =>
        HttpResponse.json(NOT_FOUND, { status: 404 }),
      ),
    );

    renderDocPage("updates");

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "更新日志" })).toBeInTheDocument(),
    );
    expect(screen.getByText("内容暂未发布")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("非 404 错误仍进入错误态并保留重试入口", async () => {
    server.use(
      http.get("/internal/portal/docs/about", () =>
        HttpResponse.json({ code: "PORTAL_REQUEST_FAILED", detail: "加载失败" }, { status: 500 }),
      ),
    );

    renderDocPage("about");

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.getByText("重试")).toBeInTheDocument();
  });

  it("未登记 pageKey 返回 404 信封，按错误边界处理", async () => {
    server.use(
      http.get("/internal/portal/docs/:pageKey", () =>
        HttpResponse.json(NOT_FOUND, { status: 404 }),
      ),
    );

    await expect(getContentPage("missing" as ContentPageSlug)).rejects.toMatchObject({
      status: 404,
      code: "PORTAL_CONTENT_PAGE_NOT_FOUND",
    });
  });

  it("匿名读取已登记文档不触发登录弹窗", async () => {
    server.use(
      http.get("/internal/portal/docs/about", () =>
        HttpResponse.json(docsPayload("about", "关于我们", "## AI Hub Portal\n\n正文草案。")),
      ),
    );

    renderDocPage("about");
    await waitFor(() => expect(screen.getByRole("heading", { name: "关于我们" })).toBeInTheDocument());
    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});
