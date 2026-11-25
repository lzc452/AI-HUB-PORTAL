// T-P6-044 参赛作品列表与荣誉榜草案回归：
// 作品条目/奖项卡片字段白名单；排序字面量 trasce 与字段 trasceScore 按实测
// 拼写保留，不规范化为 trace；样本 total=1432 与档位计数仅作证据轮廓，不回显
// 本机数据；综合/下载/收藏/最新页签与两赛道只做轮廓，无翻页/排序/投票写请求。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import AppsHuntPage from "@/pages/apps/AppsHuntPage";
import { ContestWorksOutline } from "@/components/apps/ContestWorksOutline";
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

describe("T-P6-044 作品列表与荣誉榜草案轮廓", () => {
  it("渲染作品/荣誉榜两段、四个排序页签、两赛道与四档位轮廓", () => {
    render(
      <MemoryRouter>
        <ContestWorksOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "大赛作品与荣誉榜（草案）" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "参赛作品" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "荣誉榜" })).toBeInTheDocument();

    for (const label of ["综合", "下载", "收藏", "最新"]) {
      expect(screen.getByRole("button", { name: label })).toBeDisabled();
    }
    expect(screen.getByText(/赛道一/)).toBeInTheDocument();
    expect(screen.getByText(/赛道二/)).toBeInTheDocument();
    for (const label of ["金奖", "银奖", "铜奖", "人气奖"]) {
      expect(screen.getByText(`${label}：—`)).toBeInTheDocument();
    }
    expect(screen.getByText("参赛作品列表待后端契约确认")).toBeInTheDocument();
    expect(screen.getByText("荣誉榜待后端契约确认")).toBeInTheDocument();
  });

  it("登记字段白名单与实测拼写；样本仅作证据，不接请求/写链路", () => {
    const source = readFileSync(
      path.join(srcDir, "components/apps/ContestWorksOutline.tsx"),
      "utf8",
    );
    for (const field of [
      "slug", "summary", "summaryZh", "category", "downloads", "stars",
      "trasceScore", "joinedAt", "ownerName", "ownerNickname", "priority",
      "awardName", "awardTier", "awardedAt", "contestId", "seasonNumber",
      "displayName", "skillSlug", "ownerHandle", "namespace",
    ]) {
      expect(source).toContain(field);
    }
    expect(source).toContain("trasceScore");
    expect(source).toContain('"trasce"');
    expect(source).not.toMatch(/traceScore/);
    expect(source).toContain("1432");
    expect(source).toContain("gold");
    expect(source).toContain("silver");
    expect(source).toContain("bronze");
    expect(source).toContain("sparkle");

    const code = stripComments(source);
    expect(code).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(code).not.toMatch(/\/contest\/skills|final-awards/);
    expect(code).not.toMatch(/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/);
  });
});

describe("T-P6-044 既有应用猎手只读核对", () => {
  it("挂载仅发 apps-hunt GET；不触发投票写请求，不混入大赛域字段", async () => {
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

    expect(requests).toHaveLength(1);
    expect(requests[0]).toBe("GET /internal/portal/apps-hunt");
    expect(requests.some((entry) => /^(POST|PUT|PATCH|DELETE)\b/.test(entry))).toBe(false);

    const source = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(source).not.toMatch(/trasceScore|final-awards|awardCounts|ContestWorksOutline/);
  });
});

describe("T-P6-044 草案挂载禁令", () => {
  it("未新增作品/榜单页面，路由与猎手页不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/ContestWorksPage.tsx"))).toBe(false);
    expect(existsSync(path.join(srcDir, "pages/apps/ContestWinnersPage.tsx"))).toBe(false);
    expect(existsSync(path.join(srcDir, "pages/apps/ContestAwardsPage.tsx"))).toBe(false);

    const router = stripComments(readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8"));
    expect(router).not.toMatch(/contest|\/contest/i);
    expect(router).not.toMatch(/ContestWorksOutline/);

    const huntPage = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(huntPage).not.toMatch(/ContestWorksOutline/);
  });
});
