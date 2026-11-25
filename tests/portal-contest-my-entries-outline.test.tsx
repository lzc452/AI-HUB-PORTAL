// T-P6-045 我的参赛空态与赛果阶段状态草案回归：
// 空态文案与权限上下文；赛果阶段投稿/投票控件禁用；规则轮廓登记
// （每账号每季最多 5 个、不可重复提交、两赛道、7 类禁止内容）；
// 外链社区发帖仅入口轮廓；不接投稿/投票写请求，不伪造我的条目。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import AppsHuntPage from "@/pages/apps/AppsHuntPage";
import { ContestMyEntriesOutline } from "@/components/apps/ContestMyEntriesOutline";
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

describe("T-P6-045 我的参赛空态与阶段状态草案轮廓", () => {
  it("渲染空态、权限上下文、规则轮廓、两赛道与禁止内容、赛果阶段禁用控件", () => {
    render(
      <MemoryRouter>
        <ContestMyEntriesOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "我的参赛（草案）" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "我的参赛 Skills" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "阶段状态" })).toBeInTheDocument();

    expect(screen.getByText("暂无参赛作品")).toBeInTheDocument();
    expect(screen.getByText(/401/)).toBeInTheDocument();
    expect(screen.getByText(/登录后视角/)).toBeInTheDocument();

    expect(screen.getByText("每期每账号最多上传 5 个 Skill")).toBeInTheDocument();
    expect(screen.getByText("不可重复提交相同作品")).toBeInTheDocument();
    expect(screen.getByText("创意脑洞赛道")).toBeInTheDocument();
    expect(screen.getByText("实用刚需赛道")).toBeInTheDocument();
    for (const label of ["价值观", "公序良俗", "恶意代码", "隐私", "不实信息", "抄袭", "造假"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByText(/创作/)).toBeInTheDocument();
    expect(screen.getByText(/等待审核/)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "发布参赛 Skill" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /去虾友会社区发帖拉票/ })).toBeDisabled();
    expect(screen.getByText("赛果阶段（样本状态，非本机实时状态）")).toBeInTheDocument();
  });

  it("登记条目与规则白名单；证据仅作轮廓，不接请求/写链路", () => {
    const source = readFileSync(
      path.join(srcDir, "components/apps/ContestMyEntriesOutline.tsx"),
      "utf8",
    );
    for (const field of ["slug", "name", "track", "status", "submittedAt"]) {
      expect(source).toContain(field);
    }
    for (const field of [
      "maxEntriesPerAccount",
      "duplicateSubmissionAllowed",
      "tracks",
      "prohibitedContent",
    ]) {
      expect(source).toContain(field);
    }
    expect(source).toContain("401");
    expect(source).toContain("暂无参赛作品");

    const code = stripComments(source);
    expect(code).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(code).not.toMatch(/\/contest\/my-entries|myEntries/);
    expect(code).not.toMatch(/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/);
    expect(code).not.toMatch(/voteForApp|useHuntVoteMutation/);
  });
});

describe("T-P6-045 既有应用猎手只读核对", () => {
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
    expect(source).not.toMatch(/my-entries|myEntries|ContestMyEntriesOutline/);
  });
});

describe("T-P6-045 草案挂载禁令", () => {
  it("未新增我的参赛页面，路由与猎手页不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/ContestMyEntriesPage.tsx"))).toBe(false);

    const router = stripComments(readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8"));
    expect(router).not.toMatch(/contest|\/contest/i);
    expect(router).not.toMatch(/ContestMyEntriesOutline/);

    const huntPage = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(huntPage).not.toMatch(/ContestMyEntriesOutline/);
  });
});
