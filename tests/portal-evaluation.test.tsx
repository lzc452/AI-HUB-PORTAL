// T-P3-023 TRACE 五维评测空态护栏回归：
// 本机无评测表/契约/端点，/internal/portal/:type/:id/evaluation 未注册返回 404。
// 前端不得新增评测 API 调用、五维分数、雷达图或综合评级；securityStatus /
// validation-checks / ClamAV / latestSecurityReport 不得被当作 TRACE 评测。
// 本切片无生产源码改动：以下断言守护「不伪造评测」的受控空态边界。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { mapPortalResourceDetail } from "@/apis";
import { ResourceDetailView } from "@/components/common";
import { useLoginDialogStore } from "@/store";
import type { PortalResourceItemDto } from "@/types";
import { server } from "./setup";

const repoRoot = path.resolve(__dirname, "..");

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function readSource(relDir: string) {
  const dir = path.join(repoRoot, relDir);
  if (!statSync(dir).isDirectory()) return "";
  return walk(dir)
    .filter((file) => /\.(ts|tsx)$/.test(file))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
}

// 五维 / 评语 / 综合评级 / 雷达在前端源码中均无证据，不得出现这些字段名或端点。
const FORBIDDEN_TOKENS = [
  "/evaluation",
  "evaluation",
  "radar",
  "trustScore",
  "reliabilityScore",
  "applicabilityScore",
  "complianceScore",
  "effectivenessScore",
  "userReason",
  "userSummary",
  "compositeScore",
  "overallRating",
] as const;

const EVAL_LABEL_RE = /五维|TRACE\s*评测|综合评分|综合评级|雷达|信任度|可靠性|适用性|规范性|有效性/;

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
    metadata: { overview: "## 概述正文", tags: ["规划"], version: "1.2.0", securityStatus: "passed" },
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

beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

describe("T-P3-023 源码静态护栏：评测域无端点/字段/页签", () => {
  it("apis / types / hooks / 视图不含评测端点、五维字段或雷达产物", () => {
    const bundle = [
      readSource("src/apis"),
      readSource("src/types"),
      readSource("src/hooks"),
      readSource("src/components"),
    ].join("\n");
    for (const token of FORBIDDEN_TOKENS) {
      expect(bundle.toLowerCase()).not.toContain(token.toLowerCase());
    }
  });

  it("详情页签不登记评测 Tab", () => {
    const copySource = readFileSync(
      path.join(repoRoot, "src/apis/static-data.ts"),
      "utf8",
    );
    const tabsMatch = copySource.match(/resourceTabs = \[([\s\S]*?)\]/);
    expect(tabsMatch).not.toBeNull();
    expect(tabsMatch![1]).not.toMatch(/evaluation|评测/);
  });
});

describe("T-P3-023 投影护栏：伪造五维字段不进页面模型", () => {
  it("DTO 夹带五维分数/评语/综合评级时被剥离，安全状态仍是扫描枚举", () => {
    const model = mapPortalResourceDetail(
      detailDto({
        // 模拟上游误带评测字段：前端投影不得拾取。
        trustScore: 4.6,
        reliabilityScore: 4.7,
        applicabilityScore: 4.5,
        complianceScore: 4.8,
        effectivenessScore: 4.4,
        userReason: "示例评语",
        userSummary: "示例总结",
        compositeScore: 4.7,
        overallRating: "4.7/5.0",
        radar: [4.6, 4.7, 4.5, 4.8, 4.4],
      } as Partial<PortalResourceItemDto>),
    );
    for (const key of [
      "trustScore",
      "reliabilityScore",
      "applicabilityScore",
      "complianceScore",
      "effectivenessScore",
      "userReason",
      "userSummary",
      "compositeScore",
      "overallRating",
      "radar",
      "rating",
    ] as const) {
      expect(key in model).toBe(false);
    }
    expect(model.securityStatus).toBe("passed");
  });
});

describe("T-P3-023 视图护栏：详情浏览不发评测请求、不渲染评分，匿名不弹窗", () => {
  function renderDetail(type: "skill" | "app" = "skill") {
    const dto = detailDto(
      type === "app"
        ? { resourceId: "app-1", resourceType: "app", slug: "expense-assistant" }
        : {},
    );
    return render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={["/"]}>
          <ResourceDetailView detail={mapPortalResourceDetail(dto)} />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it("native 详情无评测请求：不请求 /evaluation，页面不出现五维标签或综合评分", async () => {
    const requests: string[] = [];
    server.use(
      http.get(/\/internal\/portal\/.*/, ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([]);
      }),
    );

    renderDetail("skill");

    await waitFor(() => expect(screen.getAllByText("需求拆解专家").length).toBeGreaterThan(0));
    expect(requests.every((url) => !/\/evaluation/.test(url))).toBe(true);
    expect(screen.queryByText(EVAL_LABEL_RE)).not.toBeInTheDocument();
    // 扫描状态仍是安全报告口径，不呈现为分数。
    expect(screen.getByText("扫描通过")).toBeInTheDocument();
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("app 详情同样不请求评测端点", async () => {
    const requests: string[] = [];
    server.use(
      http.get(/\/internal\/portal\/.*/, ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([]);
      }),
    );

    renderDetail("app");

    await waitFor(() => expect(screen.getAllByText("需求拆解专家").length).toBeGreaterThan(0));
    expect(requests.every((url) => !/\/evaluation/.test(url))).toBe(true);
  });
});
