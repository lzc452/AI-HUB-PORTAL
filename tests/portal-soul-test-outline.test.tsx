// T-P7-049 SOUL 性格测试题目结构草案回归：
// 进度 1/15、上一题初始 disabled、单选每题 A/B/C（末题 A–D）控件轮廓；
// 结果页 YYDS・神人 样本轮廓与查看 Soul 信息入口；匿名登录闸门提示；
// 题库/选项/答案→persona 映射、pick 信封、持久化/续答/重置删除均未留存。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import AppsHuntPage from "@/pages/apps/AppsHuntPage";
import { SoulTestOutline } from "@/components/apps/SoulTestOutline";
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

describe("T-P7-049 SOUL 性格测试题目结构草案轮廓", () => {
  it("渲染登录闸门、进度与单选控件轮廓、结果页样本轮廓", () => {
    render(
      <MemoryRouter>
        <SoulTestOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "AI 搭子 Soul 人格测试（草案）" })).toBeInTheDocument();
    expect(screen.getByText(/先来了解一下你的灵魂画像/)).toBeInTheDocument();

    expect(screen.getByText("请先登录后再进行 Soul 性格测试")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "登录" })).toBeDisabled();

    expect(screen.getByText("1 / 15")).toBeInTheDocument();
    expect(screen.getByText("共 15 题 · 单选题")).toBeInTheDocument();
    expect(screen.getByText(/选项 A/)).toBeInTheDocument();
    expect(screen.getByText(/选项 B/)).toBeInTheDocument();
    expect(screen.getByText(/选项 C/)).toBeInTheDocument();
    expect(screen.getByText(/A–D/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /上一题/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /下一题/ })).toBeDisabled();

    expect(screen.getByText("YYDS・神人")).toBeInTheDocument();
    expect(screen.getByText("SOUL 设定解读")).toBeInTheDocument();
    expect(screen.getByText("推荐原因")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /查看 Soul 信息/ })).toBeDisabled();
    expect(screen.getByText(/W06 单次样本结果/)).toBeInTheDocument();
  });

  it("登记题目与结果白名单；证据仅作轮廓，不接请求/持久化/写链路", () => {
    const source = readFileSync(path.join(srcDir, "components/apps/SoulTestOutline.tsx"), "utf8");
    for (const field of ["index", "total", "prompt", "optionCodes"]) {
      expect(source).toContain(field);
    }
    for (const field of [
      "personaCode",
      "personaName",
      "interpretation",
      "recommendation",
      "entryLabel",
    ]) {
      expect(source).toContain(field);
    }
    expect(source).toContain("YYDS");
    expect(source).toContain("神人");

    const code = stripComments(source);
    expect(code).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(code).not.toMatch(/\/api\/v1\/activity|20260415|souls\/pick|draw-state|combinations/);
    expect(code).not.toMatch(/react-router-dom|useNavigate|useLocation|<Link/);
    expect(code).not.toMatch(/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/);
    expect(code).not.toMatch(/localStorage|sessionStorage/);
  });
});

describe("T-P7-049 既有应用猎手只读核对", () => {
  it("挂载仅发 apps-hunt GET；不触发写请求，不混入 SOUL 测试域字段", async () => {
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
    expect(source).not.toMatch(/SoulTestOutline|soul-test|personaCode/);
  });
});

describe("T-P7-049 草案挂载禁令", () => {
  it("未新增测试页面，路由与猎手页不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/SoulTestPage.tsx"))).toBe(false);

    const router = stripComments(readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8"));
    expect(router).not.toMatch(/hermes|soul/i);
    expect(router).not.toMatch(/SoulTestOutline/);

    const huntPage = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(huntPage).not.toMatch(/SoulTestOutline/);
  });
});
