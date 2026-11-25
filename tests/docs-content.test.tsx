// T-P2-009 文档/帮助/发布指南/版本记录统一内容渲染与页面语义回归。
// 覆盖：MarkdownContent GFM 渲染与不安全链接/脚本清理；ContentPageView
// 正常 / 空态 / 异常 / 加载态与目录导航；DetailTabs 页签渲染。外部依赖一律 MSW。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { DetailTabs, MarkdownContent } from "@/components/common";
import { Tabs } from "@/components/ui/tabs";
import { ContentPageView } from "@/pages/docs/ContentPageView";
import { server } from "./setup";

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function renderDocs(slug: "tutorials" | "about" | "updates") {
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter>
        <ContentPageView slug={slug} />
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

describe("MarkdownContent 安全渲染", () => {
  it("GFM 表格保留；脚本与 javascript 链接被清理；https 链接保留", () => {
    const markdown = [
      "| 能力 | 状态 |",
      "| --- | --- |",
      "| 扫描 | 通过 |",
      "",
      "[不安全](javascript:alert(1))",
      "[参考文档](https://example.com/guide)",
      "",
      '<script>alert("x")</script>',
    ].join("\n");

    const { container } = render(<MarkdownContent markdown={markdown} />);

    expect(container.querySelector("table")).toBeInTheDocument();
    expect(container.querySelector("script")).not.toBeInTheDocument();
    expect(container.querySelector('a[href="javascript:alert(1)"]')).not.toBeInTheDocument();
    expect(container.querySelector('a[href="https://example.com/guide"]')).toBeInTheDocument();
  });
});

describe("ContentPageView 文档页状态", () => {
  it("加载态展示文档加载提示", () => {
    server.use(
      http.get("/internal/portal/docs/tutorials", () => new Promise(() => undefined)),
    );

    renderDocs("tutorials");
    expect(screen.getAllByText("正在加载文档").length).toBeGreaterThan(0);
  });

  it("请求失败进入异常态并保留重试入口", async () => {
    server.use(
      http.get("/internal/portal/docs/tutorials", () =>
        HttpResponse.json({ message: "加载失败" }, { status: 500 }),
      ),
    );

    renderDocs("tutorials");
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.getByText("重试")).toBeInTheDocument();
  });

  it("正常内容渲染标题、摘要、正文与跨页目录导航", async () => {
    server.use(
      http.get("/internal/portal/docs/tutorials", () =>
        HttpResponse.json(docsPayload("## 开始使用\n\n列表筛选会保存在 URL 中。")),
      ),
    );

    renderDocs("tutorials");
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "使用指南" })).toBeInTheDocument(),
    );
    expect(screen.getByText("从发现资源到发布审核，快速掌握 AI Hub Portal。")).toBeInTheDocument();
    expect(screen.getByText("开始使用")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "使用指南" })).toHaveAttribute("href", "/tutorials");
    expect(screen.getByRole("link", { name: "更新日志" })).toHaveAttribute("href", "/updates");
    expect(screen.getByRole("link", { name: "关于我们" })).toHaveAttribute("href", "/about");
  });

  it("正文为空或仅空白字符时进入空态，不渲染空容器", async () => {
    server.use(
      http.get("/internal/portal/docs/tutorials", () =>
        HttpResponse.json(docsPayload("   \n\t ")),
      ),
    );

    renderDocs("tutorials");
    await waitFor(() => expect(screen.getByText("暂无内容")).toBeInTheDocument());
    expect(screen.queryByText("开始使用")).not.toBeInTheDocument();
  });
});

describe("DetailTabs 页签", () => {
  it("按页签配置渲染标签", () => {
    render(
      <Tabs value="overview">
        <DetailTabs
          tabs={[
            { key: "overview", label: "概览" },
            { key: "versions", label: "版本" },
          ]}
        />
      </Tabs>,
    );

    expect(screen.getByRole("tab", { name: "概览" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "版本" })).toBeInTheDocument();
  });
});
