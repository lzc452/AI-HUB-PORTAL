// T-P7-048 Hermes 两步装配落地页与 Soul 轮播草案回归：
// Hero 公开口径、两步流程、轮播代号/名称/短评/封面占位/人设解读入口、
// 抽取次数槽位与组合推荐登录边界；不伪造封面/推荐组合/抽取状态；
// 抽取/保存/安装不写；第二步仅路径对照，不抢先做 050 页面。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import AppsHuntPage from "@/pages/apps/AppsHuntPage";
import { HermesAssemblyOutline } from "@/components/apps/HermesAssemblyOutline";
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

describe("T-P7-048 Hermes 装配落地页与 Soul 轮播草案轮廓", () => {
  it("渲染 Hero 口径、两步流程、轮播卡片、抽取槽位与路由对照", () => {
    render(
      <MemoryRouter>
        <HermesAssemblyOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "组装你的 Hermes Agent" })).toBeInTheDocument();
    expect(screen.getByText(/OpenClaw/)).toBeInTheDocument();
    expect(screen.getByText("1 选择 Soul")).toBeInTheDocument();
    expect(screen.getByText("2 选择技能包")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /下一步：选择技能包/ })).toBeDisabled();

    expect(screen.getByText("16 种 Soul 人设")).toBeInTheDocument();
    expect(screen.getByText(/每日 3 次盲盒抽取/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /上一页/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /下一页/ })).toBeDisabled();

    for (const [code, name] of [["YYDS", "神人"], ["MIAO", "喵之人"], ["MUM", "妈妈"]]) {
      expect(screen.getByText(`${code}・${name}`)).toBeInTheDocument();
    }
    expect(screen.getAllByText("人设解读")).toHaveLength(16);
    expect(screen.getAllByText("封面图未留存")).toHaveLength(16);
    expect(screen.getByRole("button", { name: /抽取Soul卡（0\/3）/ })).toBeDisabled();

    expect(screen.getByRole("button", { name: "Hermes 装配落地页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "技能包选择页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "人格测试页" })).toBeDisabled();
    expect(screen.getByText(/\/hermes\/soul-test/)).toBeInTheDocument();
    expect(screen.getByText(/matchedSoul/)).toBeInTheDocument();
  });

  it("登记卡片与路由白名单；证据仅作轮廓，不接请求/推荐/抽取写链路", () => {
    const source = readFileSync(
      path.join(srcDir, "components/apps/HermesAssemblyOutline.tsx"),
      "utf8",
    );
    for (const field of ["code", "name", "comment", "coverUrl", "interpretationLabel"]) {
      expect(source).toContain(field);
    }
    for (const code of ["YYDS", "HHHH", "MIAO", "OH-NO", "WHY", "GRASS", "MONK", "MUM",
      "SOLO", "GOOD", "MALO", "FAKE", "LOVE-R", "ZZZZ", "WORK-er", "GOGO"]) {
      expect(source).toContain(code);
    }

    const code = stripComments(source);
    expect(code).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(code).not.toMatch(/\/api\/v1\/activity|20260415|combinations|draw-state/);
    expect(code).not.toMatch(/react-router-dom|useNavigate|useLocation|<Link/);
    expect(code).not.toMatch(/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/);
    expect(code).not.toMatch(/localStorage|sessionStorage/);
    expect(code).not.toMatch(/coverUrl:\s*"https?:/);
  });
});

describe("T-P7-048 既有应用猎手只读核对", () => {
  it("挂载仅发 apps-hunt GET；不触发写请求，不混入 Hermes 域字段", async () => {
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
    expect(source).not.toMatch(/HermesAssemblyOutline|hermes|matchedSoul/);
  });
});

describe("T-P7-048 草案挂载禁令", () => {
  it("未新增装配页面，路由与猎手页不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/HermesAssemblyPage.tsx"))).toBe(false);

    const router = stripComments(readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8"));
    expect(router).not.toMatch(/hermes|soul/i);
    expect(router).not.toMatch(/HermesAssemblyOutline/);

    const huntPage = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(huntPage).not.toMatch(/HermesAssemblyOutline/);
  });
});
