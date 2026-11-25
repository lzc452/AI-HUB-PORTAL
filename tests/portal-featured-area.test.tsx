// T-P3-028 活动精选专区批量读取对齐回归：
// 受控区块只消费调用方显式传入的 ids，经 027 批量只读契约解析；
// 卡片按 ownerEmployeeId + slug 自映射技能详情，missing 键不渲染；
// 本机无专区成员 id 来源与专区模型：不发专区来源请求、不造固定榜单、不发写请求；
// 匿名公开读不弹窗。外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import FeaturedAreaSection from "@/components/areas/FeaturedAreaSection";
import { useLoginDialogStore } from "@/store";
import { server } from "./setup";

function skillDto(overrides: Record<string, unknown> = {}) {
  return {
    resourceId: "skill-1",
    resourceType: "skill",
    ownerEmployeeId: "E2001",
    ownerName: "周知远",
    slug: "analysis",
    name: "分析",
    summary: "完成数据分析",
    status: "published",
    metadata: {},
    favoriteCount: 3,
    isFavorited: false,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-26T08:00:00.000Z",
    ...overrides,
  };
}

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function renderSection(ids: string[]) {
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={<FeaturedAreaSection title="精选专区" description="专区成员由批量接口读取" ids={ids} />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

describe("T-P3-028 精选专区批量成员读取", () => {
  it("给定 ids 时经批量契约读取成员；卡片自映射技能详情，missing 键不渲染", async () => {
    const requests: { method: string; url: string; body: unknown }[] = [];
    server.use(
      http.post("/internal/portal/skills/batch", async ({ request }) => {
        requests.push({ method: request.method, url: request.url, body: await request.json() });
        return HttpResponse.json({ count: 1, items: [skillDto()], missing: ["skill-2"] });
      }),
    );

    renderSection(["skill-1", "skill-2"]);

    await waitFor(() => expect(screen.getByText("分析")).toBeInTheDocument());
    const link = screen.getByRole("link", { name: /分析/ });
    expect(link).toHaveAttribute("href", "/skills/E2001/analysis");
    expect(screen.getByText("完成数据分析")).toBeInTheDocument();
    expect(screen.getByText("周知远")).toBeInTheDocument();

    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe("POST");
    expect(requests[0].body).toEqual({ ids: ["skill-1", "skill-2"] });
    expect(screen.queryByText("skill-2")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("ids 为空不发批量请求，进入空态，不伪造条目", async () => {
    const requests: string[] = [];
    server.use(
      http.post("/internal/portal/skills/batch", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ count: 0, items: [], missing: [] });
      }),
    );

    renderSection([]);

    expect(requests).toHaveLength(0);
    await waitFor(() => expect(screen.getByText("暂无内容")).toBeInTheDocument());
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("批量 items 为空进入空态，不补缺失成员", async () => {
    server.use(
      http.post("/internal/portal/skills/batch", () =>
        HttpResponse.json({ count: 0, items: [], missing: ["skill-1"] }),
      ),
    );

    renderSection(["skill-1"]);

    await waitFor(() => expect(screen.getByText("暂无内容")).toBeInTheDocument());
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("匿名公开读不触发登录弹窗", async () => {
    server.use(
      http.post("/internal/portal/skills/batch", () =>
        HttpResponse.json({ count: 1, items: [skillDto()], missing: [] }),
      ),
    );

    renderSection(["skill-1"]);

    await waitFor(() => expect(screen.getByText("分析")).toBeInTheDocument());
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("不请求专区来源端点，除批量只读外不发写请求", async () => {
    const requests: { method: string; url: string }[] = [];
    server.use(
      http.post("/internal/portal/skills/batch", ({ request }) => {
        requests.push({ method: request.method, url: request.url });
        return HttpResponse.json({ count: 1, items: [skillDto()], missing: [] });
      }),
    );

    renderSection(["skill-1"]);

    await waitFor(() => expect(screen.getByText("分析")).toBeInTheDocument());
    expect(requests).toHaveLength(1);
    const url = new URL(requests[0].url);
    expect(url.pathname).toBe("/internal/portal/skills/batch");
    expect(requests[0].method).toBe("POST");
    for (const request of requests) {
      expect(request.url).not.toMatch(/areas|campaign|promotion|zone/i);
    }
  });
});
