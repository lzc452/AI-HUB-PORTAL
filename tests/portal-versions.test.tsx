// T-P3-022 native 资源版本历史时间线回归：
// 版本序列投影 versionId/version/changelog/createdAt/isCurrent/scanStatus；
// 时间线渲染当前标记、日期、变更说明与扫描状态；空历史空态；错误边界；
// app 不调用 versions 端点；匿名 401 不弹登录；securityReports/namespace/
// metadata/createdBy 无证据字段不进模型；历史版本不联动文件树、不提供下载。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { listResourceVersions, mapPortalResourceDetail } from "@/apis";
import { ResourceDetailView } from "@/components/common";
import { useLoginDialogStore } from "@/store";
import type { PortalResourceItemDto } from "@/types";
import { server } from "./setup";

function versionDto(overrides: Record<string, unknown> = {}) {
  return {
    versionId: "ver-1",
    version: "1.2.0",
    changelog: "修复若干问题，提升稳定性",
    createdAt: "2026-08-20T08:00:00.000Z",
    isCurrent: true,
    scanStatus: "passed" as const,
    ...overrides,
  };
}

function detailDto(overrides: Partial<PortalResourceItemDto> = {}): PortalResourceItemDto {
  return {
    resourceId: "skill-1",
    resourceType: "skill",
    ownerEmployeeId: "E1001",
    ownerName: "林知行",
    slug: "requirement-decomposer",
    name: "需求拆解专家",
    summary: "摘要描述",
    status: "published",
    currentVersionId: null,
    metadata: { overview: "## 概述正文", tags: ["规划"], version: "1.2.0" },
    favoriteCount: 9,
    isFavorited: false,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-26T08:00:00.000Z",
    ...overrides,
  };
}

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

// 登录守卫探针：匿名 401 是合法状态，版本读链路不触发登录弹窗。
beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

function renderVersions(detail: PortalResourceItemDto) {
  const model = mapPortalResourceDetail(detail);
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter initialEntries={["/?tab=versions"]}>
        <ResourceDetailView detail={model} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("T-P3-022 版本历史 API 投影", () => {
  it("条目投影 versionId/version/changelog/createdAt/isCurrent/scanStatus，ISO 时间透传", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", () =>
        HttpResponse.json([versionDto()]),
      ),
    );

    const [item] = await listResourceVersions("skill", "skill-1");
    expect(item).toMatchObject({
      versionId: "ver-1",
      version: "1.2.0",
      changelog: "修复若干问题，提升稳定性",
      createdAt: "2026-08-20T08:00:00.000Z",
      isCurrent: true,
      scanStatus: "passed",
    });
  });

  it("无证据字段不进页面模型：securityReports/namespace/metadata/createdBy 均被剥离", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", () =>
        HttpResponse.json([
          versionDto({
            securityReports: [{ reportId: "r-1" }],
            namespace: "portal",
            metadata: { hidden: true },
            createdByEmployeeId: "E1002",
          }),
        ]),
      ),
    );

    const [item] = await listResourceVersions("skill", "skill-1");
    expect("securityReports" in item).toBe(false);
    expect("namespace" in item).toBe(false);
    expect("metadata" in item).toBe(false);
    expect("createdByEmployeeId" in item).toBe(false);
  });

  it("空历史返回空数组，不伪造版本条目", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", () => HttpResponse.json([])),
    );

    await expect(listResourceVersions("skill", "skill-1")).resolves.toEqual([]);
  });
});

describe("T-P3-022 版本时间线视图", () => {
  it("正常渲染当前版本标记、版本号、日期、变更说明与扫描状态；匿名不弹窗", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([
          versionDto(),
          versionDto({
            versionId: "ver-0",
            version: "1.1.0",
            changelog: "首次发布",
            createdAt: "2026-07-10T08:00:00.000Z",
            isCurrent: false,
            scanStatus: "pending",
          }),
        ]);
      }),
    );

    renderVersions(detailDto());

    await waitFor(() => expect(screen.getByText("v1.1.0")).toBeInTheDocument());
    expect(screen.getAllByText("v1.2.0").length).toBeGreaterThan(0);
    expect(screen.getAllByText("当前版本")).toHaveLength(1);
    expect(screen.getByText("修复若干问题，提升稳定性")).toBeInTheDocument();
    expect(screen.getByText("首次发布")).toBeInTheDocument();
    expect(screen.getByText("扫描通过")).toBeInTheDocument();
    expect(screen.getByText("待服务端校验")).toBeInTheDocument();
    expect(useLoginDialogStore.getState().request).toBeNull();
    expect(requests).toHaveLength(1);
  });

  it("空 changelog 回落占位文案，不回填模板正文", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", () =>
        HttpResponse.json([versionDto({ changelog: "" })]),
      ),
    );

    renderVersions(detailDto());

    await waitFor(() => expect(screen.getByText("暂无变更说明")).toBeInTheDocument());
  });

  it("空历史进入空态，不渲染版本卡片", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", () => HttpResponse.json([])),
    );

    renderVersions(detailDto());

    await waitFor(() => expect(screen.getByText("暂无版本历史")).toBeInTheDocument());
    expect(screen.queryByText("v1.1.0")).not.toBeInTheDocument();
  });

  it("资源不可见 404 进入错误态，不绕过可见性", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", () =>
        HttpResponse.json(
          { code: "PORTAL_RESOURCE_NOT_FOUND", detail: "资源不存在或不可见" },
          { status: 404 },
        ),
      ),
    );

    renderVersions(detailDto());

    await waitFor(() =>
      expect(screen.getByRole("alert")).toBeInTheDocument(),
    );
  });

  it("app 资源不调用 versions 端点", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/app/app-1/versions", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([]);
      }),
    );

    renderVersions(
      detailDto({ resourceId: "app-1", resourceType: "app", slug: "expense-assistant" }),
    );

    await waitFor(() => expect(screen.getAllByText("版本与文件").length).toBeGreaterThan(0));
    expect(requests).toHaveLength(0);
  });

  it("历史版本条目不渲染下载链接或点选联动控件", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/versions", () =>
        HttpResponse.json([versionDto()]),
      ),
    );

    renderVersions(detailDto());

    await waitFor(() => expect(screen.getAllByText("v1.2.0").length).toBeGreaterThan(0));
    expect(screen.queryByRole("link", { name: /下载|download/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /下载|download/i })).not.toBeInTheDocument();
  });
});
