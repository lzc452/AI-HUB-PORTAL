// T-P7-046 SOUL 广场卡片网格轮廓回归：
// 16 张卡片代号/名称/短评与入口对照；列表接口正文未留存，不断言内嵌字段结构；
// 不实现安装/对话/盲盒/写请求；游客独立 persona 列表接口未观察保留。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import AppsHuntPage from "@/pages/apps/AppsHuntPage";
import { SoulPlazaOutline } from "@/components/apps/SoulPlazaOutline";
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

describe("T-P7-046 SOUL 广场卡片网格草案轮廓", () => {
  it("渲染 16 张卡片的代号/名称/短评与两个入口对照", () => {
    render(
      <MemoryRouter>
        <SoulPlazaOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "SOUL 广场（草案）" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "SOUL 人格库" })).toBeInTheDocument();

    const personas = [
      ["YYDS", "神人"],
      ["HHHH", "幽默者"],
      ["MIAO", "喵之人"],
      ["OH-NO", "哦不人"],
      ["WHY", "疑问者"],
      ["GRASS", "草人"],
      ["MONK", "僧侣"],
      ["MUM", "妈妈"],
      ["SOLO", "独行者"],
      ["GOOD", "好人"],
      ["MALO", "吗喽"],
      ["FAKE", "假面人"],
      ["LOVE-R", "情种"],
      ["ZZZZ", "装睡者"],
      ["WORK-er", "工作者"],
      ["GOGO", "行人"],
    ];
    for (const [code, name] of personas) {
      expect(screen.getByText(`${code}・${name}`)).toBeInTheDocument();
    }
    expect(screen.getAllByText("人格短评")).toHaveLength(16);
    expect(screen.getAllByText("查看详情")).toHaveLength(16);

    expect(screen.getByRole("button", { name: /测试我的 SOUL/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /搭配专家包安装/ })).toBeDisabled();
  });

  it("登记字段白名单；证据仅作 DOM 轮廓，不接请求/跳转/写链路", () => {
    const source = readFileSync(path.join(srcDir, "components/apps/SoulPlazaOutline.tsx"), "utf8");
    for (const field of ["code", "name", "comment", "entryLabel"]) {
      expect(source).toContain(field);
    }
    for (const code of ["YYDS", "HHHH", "MIAO", "OH-NO", "WHY", "GRASS", "MONK", "MUM",
      "SOLO", "GOOD", "MALO", "FAKE", "LOVE-R", "ZZZZ", "WORK-er", "GOGO"]) {
      expect(source).toContain(code);
    }

    const code = stripComments(source);
    expect(code).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(code).not.toMatch(/\/api\/v1\/activity|20260415/);
    expect(code).not.toMatch(/react-router-dom|useNavigate|useLocation|<Link/);
    expect(code).not.toMatch(/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/);
    expect(code).not.toMatch(/drawState|blindBox|盲盒/);
  });
});

describe("T-P7-046 既有应用猎手只读核对", () => {
  it("挂载仅发 apps-hunt GET；不触发写请求，不混入 SOUL 域字段", async () => {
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
    expect(source).not.toMatch(/SoulPlazaOutline|persona|YYDS|hermes/);
  });
});

describe("T-P7-046 草案挂载禁令", () => {
  it("未新增广场页面，路由与猎手页不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/SoulPlazaPage.tsx"))).toBe(false);

    const router = stripComments(readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8"));
    expect(router).not.toMatch(/hermes|soul/i);
    expect(router).not.toMatch(/SoulPlazaOutline/);

    const huntPage = stripComments(readFileSync(path.join(srcDir, "pages/apps/AppsHuntPage.tsx"), "utf8"));
    expect(huntPage).not.toMatch(/SoulPlazaOutline/);
  });
});
