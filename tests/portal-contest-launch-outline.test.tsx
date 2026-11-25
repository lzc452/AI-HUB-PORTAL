// T-P6-043 大赛落地页赛季信息/统计/奖项/校园热度草案回归：
// 四段受控空态与字段白名单；样本计数仅作证据轮廓不回显实时数据；赛果阶段
// 状态可见；报名/投稿/投票不接写链路；草案不挂路由、不替换应用猎手页。
// 既有 apps-hunt 周榜/投票/历史周期为不同构模型，仅核对只读渲染与请求边界。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import AppsHuntPage from "@/pages/apps/AppsHuntPage";
import { ContestLaunchOutline } from "@/components/apps/ContestLaunchOutline";
import { server } from "./setup";

const srcDir = path.resolve(process.cwd(), "src");

function stripComments(src: string) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
}

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
}

function wrapper(client: QueryClient) {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

const huntRows = [
  {
    periodId: "week-1",
    periodName: "本周应用猎手",
    periodStatus: "active",
    entryId: "entry-1",
    applicationId: "app-1",
    name: "费用助手",
    summary: "费用填报摘要",
    voteCount: 8,
    hasVoted: false,
  },
];

function captureHunt() {
  const requests: string[] = [];
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
    http.get("/internal/portal/apps-hunt", ({ request }) => {
      const url = new URL(request.url);
      requests.push(`${request.method} ${url.pathname}${url.search}`);
      return HttpResponse.json(huntRows);
    }),
  );
  return requests;
}

beforeEach(() => {
  server.resetHandlers();
});

describe("T-P6-043 大赛落地页草案轮廓", () => {
  it("渲染赛季信息/统计/奖项/校园热度/历史赛季五段与赛果阶段状态", () => {
    render(
      <MemoryRouter>
        <ContestLaunchOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "大赛落地页（草案）" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "赛季信息" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "参赛统计" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "奖项设置" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "校园热度" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "历史赛季" })).toBeInTheDocument();

    expect(screen.getByText(/赛果阶段/)).toBeInTheDocument();
    for (const label of ["参赛作品", "参赛作者"]) {
      expect(screen.getByText(`${label}：—`)).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "发布参赛 Skill" })).toBeDisabled();
    expect(screen.getByText("赛季信息待后端契约确认")).toBeInTheDocument();
    expect(screen.getByText("奖项档位待后端契约确认")).toBeInTheDocument();
    expect(screen.getByText("校园热度榜待后端契约确认")).toBeInTheDocument();
    expect(screen.getByText("历史赛季列表待后端契约确认")).toBeInTheDocument();
  });

  it("登记字段白名单与样本证据；不接请求/写链路，不回显样本计数", () => {
    const source = readFileSync(
      path.join(srcDir, "components/apps/ContestLaunchOutline.tsx"),
      "utf8",
    );
    for (const field of [
      "contestId", "seasonNumber", "status", "startDate", "endDate",
      "submissionEndDate", "resultDate", "nextSeasonStart", "sponsors",
      "entryCount", "totalAuthors", "awards", "top10", "top30",
      "schoolName", "trasceScore", "joinedAt",
    ]) {
      expect(source).toContain(field);
    }
    expect(source).toContain("result");
    expect(source).toContain("1432");
    expect(source).toContain("1052");

    const code = stripComments(source);
    expect(code).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(code).not.toMatch(/\/contest\/info|\/contest\/seasons|school\/heat|\/joined/);
    expect(code).not.toMatch(/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/);
  });
});

describe("T-P6-043 既有应用猎手只读核对", () => {
  it("渲染期次名/条目/票数；挂载仅发 apps-hunt GET，不触发投票写请求", async () => {
    const requests = captureHunt();
    render(
      <MemoryRouter initialEntries={["/apps-hunt"]}>
        <Routes>
          <Route path="/apps-hunt" element={<AppsHuntPage />} />
        </Routes>
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("本周应用猎手")).toBeInTheDocument());
    expect(screen.getByText("费用助手")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();

    expect(requests).toHaveLength(1);
    expect(requests[0]).toBe("GET /internal/portal/apps-hunt");
    expect(requests.some((entry) => /^(POST|PUT|PATCH|DELETE)\b/.test(entry))).toBe(false);
  });

  it("猎手页源码不接大赛域字段或草案组件", () => {
    const source = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(source).not.toMatch(/contestId|seasonNumber|entryCount|totalAuthors|sponsors|trasceScore/);
    expect(source).not.toMatch(/ContestLaunchOutline/);
  });
});

describe("T-P6-043 草案挂载禁令", () => {
  it("未新增大赛落地页，路由与猎手页不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/ContestLaunchPage.tsx"))).toBe(false);
    expect(existsSync(path.join(srcDir, "pages/apps/ContestPage.tsx"))).toBe(false);

    const router = stripComments(readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8"));
    expect(router).not.toMatch(/contest|\/contest/i);
    expect(router).not.toMatch(/ContestLaunchOutline/);

    const huntPage = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(huntPage).not.toMatch(/ContestLaunchOutline/);
  });
});
