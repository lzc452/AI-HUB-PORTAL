// T-P3-026 使用指南章节结构/顺序与锚点白名单回归。
// 覆盖：章节顺序登记、范围内锚点、X01 排除模块锚点不进内容、GFM+sanitize 安全清理、
// 404 错误边界、匿名公开读不弹窗。外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { GUIDE_CHAPTERS, GUIDE_IN_SCOPE_ANCHOR, EXCLUDED_GUIDE_ANCHORS } from "@/pages/docs/guide-outline";
import { getContentPage } from "@/apis/docs";
import { fixtureDocs } from "@/apis/fixtures";
import { useLoginDialogStore } from "@/store/auth";
import type { ContentPageSlug } from "@/types";
import TutorialsPage from "@/pages/docs/TutorialsPage";
import { server } from "./setup";

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function renderTutorials() {
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter initialEntries={["/tutorials"]}>
        <Routes>
          <Route path="/tutorials" element={<TutorialsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const docsPayload = (bodyMarkdown: string) => ({
  pageKey: "tutorials",
  title: "使用指南",
  summary: "从发现资源到发布审核，快速掌握 AI Hub Portal。",
  bodyMarkdown,
  publishedAt: "2026-08-01T08:00:00.000Z",
  updatedAt: "2026-08-26T08:00:00.000Z",
});

const EXPECTED_LABELS = [
  "发布准备",
  "注册实名",
  "API Token",
  "CLI 安装",
  "连接服务",
  "准备发布",
  "更新",
  "对话发布",
  "FAQ",
  "快捷入口",
];

beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

describe("指南章节登记", () => {
  it("章节顺序与 M11 基线一致，范围内主锚点登记，排除锚点不进入章节表", () => {
    expect(GUIDE_CHAPTERS.map((chapter) => chapter.label)).toEqual(EXPECTED_LABELS);
    expect(GUIDE_CHAPTERS[0].anchor).toBe(GUIDE_IN_SCOPE_ANCHOR);
    const anchors = GUIDE_CHAPTERS.map((chapter) => chapter.anchor);
    for (const excluded of EXCLUDED_GUIDE_ANCHORS) {
      expect(anchors).not.toContain(excluded);
    }
  });

  it("离线 fixture 指南草案章节标题按登记顺序排列", () => {
    const headings = fixtureDocs.tutorials.markdown
      .split("\n")
      .filter((line) => line.startsWith("## "))
      .map((line) => line.slice(3).trim());
    expect(headings).toEqual(EXPECTED_LABELS);
  });

  it("排除模块锚点与被禁入口不出现在受控指南草案中", () => {
    const markdown = fixtureDocs.tutorials.markdown;
    for (const excluded of EXCLUDED_GUIDE_ANCHORS) {
      expect(markdown).not.toContain(excluded);
    }
    expect(markdown).not.toContain("/dashboard/keys");
    expect(markdown).not.toContain("skillpay");
    expect(markdown).not.toContain("enterprise-zone");
  });
});

describe("指南读链路", () => {
  it("匿名读取 tutorials 走公开端点，不触发登录弹窗", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/docs/tutorials", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(docsPayload("## 发布准备\n\n文档线索草案。"));
      }),
    );

    const page = await getContentPage("tutorials");
    expect(page.slug).toBe("tutorials");
    expect(requests).toHaveLength(1);
    expect(new URL(requests[0]).pathname).toBe("/internal/portal/docs/tutorials");
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("未知 pageKey 返回 404 信封，按错误边界处理", async () => {
    server.use(
      http.get("/internal/portal/docs/:pageKey", () =>
        HttpResponse.json(
          { code: "PORTAL_CONTENT_PAGE_NOT_FOUND", detail: "文档不存在" },
          { status: 404 },
        ),
      ),
    );

    await expect(getContentPage("missing" as ContentPageSlug)).rejects.toMatchObject({
      status: 404,
      code: "PORTAL_CONTENT_PAGE_NOT_FOUND",
    });
  });

  it("文档 404 进入占位态并保留标题，不弹登录", async () => {
    server.use(
      http.get("/internal/portal/docs/tutorials", () =>
        HttpResponse.json(
          { code: "PORTAL_CONTENT_PAGE_NOT_FOUND", detail: "文档不存在" },
          { status: 404 },
        ),
      ),
    );

    renderTutorials();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "使用指南" })).toBeInTheDocument(),
    );
    expect(screen.getByText("内容暂未发布")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("非 404 错误进入错误态并保留重试入口", async () => {
    server.use(
      http.get("/internal/portal/docs/tutorials", () =>
        HttpResponse.json(
          { code: "PORTAL_REQUEST_FAILED", detail: "加载失败" },
          { status: 500 },
        ),
      ),
    );

    renderTutorials();
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.getByText("重试")).toBeInTheDocument();
  });
});

describe("指南渲染安全", () => {
  it("GFM 标题按顺序渲染；脚本与 javascript 链接被清理", async () => {
    const body = [
      "## 发布准备",
      "",
      "## 对话发布",
      "",
      "[不安全](javascript:alert(1))",
      "",
      '<script>alert("x")</script>',
    ].join("\n");
    server.use(
      http.get("/internal/portal/docs/tutorials", () => HttpResponse.json(docsPayload(body))),
    );

    const { container } = renderTutorials();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "发布准备" })).toBeInTheDocument(),
    );
    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((node) => node.textContent?.trim());
    expect(headings).toEqual(["发布准备", "对话发布"]);
    expect(container.querySelector("script")).not.toBeInTheDocument();
    expect(container.querySelector('a[href="javascript:alert(1)"]')).not.toBeInTheDocument();
  });

  it("受控指南草案渲染时不出现排除模块锚点链接", async () => {
    server.use(
      http.get("/internal/portal/docs/tutorials", () =>
        HttpResponse.json(docsPayload(fixtureDocs.tutorials.markdown)),
      ),
    );

    const { container } = renderTutorials();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "发布准备" })).toBeInTheDocument(),
    );
    for (const excluded of EXCLUDED_GUIDE_ANCHORS) {
      expect(container.querySelector(`a[href="#${excluded}"]`)).not.toBeInTheDocument();
    }
  });
});
