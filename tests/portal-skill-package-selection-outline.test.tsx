// T-P7-050 技能包选择页（Hermes 组合搭配）草案回归：
// Hermes 专用 11 类行业筛选、搜索框轮廓、组合卡片复选框/专家包链接/简介/成员链接/+N；
// 复用本机既有 skill-packages 只读契约字段轮廓；不伪造包列表、成员 slug 或溢出数；
// 组合保存/已存回显/安装不写；专家包 Hermes 详情路由未实现，禁用并仅作路径对照。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import SkillPackagesPage from "@/pages/skills/SkillPackagesPage";
import { SkillPackageSelectionOutline } from "@/components/apps/SkillPackageSelectionOutline";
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

const PACKAGE_ROWS = { items: [], total: 0, page: 1, pageSize: 20 };

function capturePackages() {
  const requests: string[] = [];
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
    http.get("/internal/portal/skill-packages", ({ request }) => {
      const url = new URL(request.url);
      requests.push(`${request.method} ${url.pathname}${url.search}`);
      return HttpResponse.json(PACKAGE_ROWS);
    }),
  );
  return requests;
}

beforeEach(() => {
  server.resetHandlers();
});

describe("T-P7-050 技能包选择页草案轮廓", () => {
  it("渲染行业筛选、搜索框、卡片槽位、保存安装禁用按钮与路由对照", () => {
    render(
      <MemoryRouter>
        <SkillPackageSelectionOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "技能包选择" })).toBeInTheDocument();

    for (const filter of ["全部", "金融", "科技", "设计", "营销", "法律", "学术", "教育", "人力", "电商", "玄学"]) {
      expect(screen.getByRole("button", { name: filter })).toBeDisabled();
    }

    expect(screen.getByPlaceholderText("搜索技能包名称、描述")).toBeDisabled();
    expect(screen.getByText("专家包名待证据")).toBeInTheDocument();
    expect(screen.getByText("简介未留存")).toBeInTheDocument();
    expect(screen.getByText(/成员技能链接/)).toBeInTheDocument();
    expect(screen.getByText("+ N")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "查看专家包详情" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "确定并前往安装" })).toBeDisabled();

    expect(screen.getByText(/\/hermes\/skills\?matchedSoul=<SOUL>/)).toBeInTheDocument();
    expect(screen.getByText(/\/hermes\/skill\/<slug>/)).toBeInTheDocument();
    expect(screen.getByText(/\/skills\/<ns>\/<slug>/)).toBeInTheDocument();
  });

  it("登记卡片与路由白名单字段；不接请求/推荐/保存安装写链路，不伪造 slug 或包列表", () => {
    const source = readFileSync(
      path.join(srcDir, "components/apps/SkillPackageSelectionOutline.tsx"),
      "utf8",
    );
    for (const field of [
      "packageSlug",
      "name",
      "summary",
      "ownerName",
      "skillCount",
      "skillSlug",
      "namespace",
    ]) {
      expect(source).toContain(field);
    }
    for (const filter of ["金融", "玄学", "营销", "人力"]) {
      expect(source).toContain(filter);
    }

    const code = stripComments(source);
    expect(code).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(code).not.toMatch(/\/api\/v1\/skillsets|\/api\/v1\/activity|20260415|combinations|draw-state/);
    expect(code).not.toMatch(/react-router-dom|useNavigate|useLocation|<Link/);
    expect(code).not.toMatch(/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/);
    expect(code).not.toMatch(/localStorage|sessionStorage/);
    expect(code).not.toMatch(/href\s*=/);
    expect(code).not.toMatch(/\/hermes\/skill\/[a-z0-9-]+/);
    expect(code).not.toMatch(/packageSlug:\s*"[a-z0-9-]+"/);
    expect(code).not.toMatch(/skillSlug:\s*"[a-z0-9-]+"/);
  });
});

describe("T-P7-050 既有专家包目录只读核对", () => {
  it("挂载仅发 skill-packages GET；不触发写请求，不混入 Hermes 选择域字段", async () => {
    const requests = capturePackages();
    render(
      <MemoryRouter initialEntries={["/skillpackage"]}>
        <Routes>
          <Route path="/skillpackage" element={<SkillPackagesPage />} />
        </Routes>
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("没有找到匹配资源")).toBeInTheDocument());

    expect(requests).toHaveLength(1);
    const [method, requestUrl] = requests[0].split(" ");
    expect(method).toBe("GET");
    expect(new URL(requestUrl, "http://localhost").pathname).toBe("/internal/portal/skill-packages");
    expect(requests.some((entry) => /^(POST|PUT|PATCH|DELETE)\b/.test(entry))).toBe(false);

    const source = stripComments(
      readFileSync(path.join(srcDir, "pages/skills/SkillPackagesPage.tsx"), "utf8"),
    );
    expect(source).not.toMatch(/SkillPackageSelectionOutline|hermes|matchedSoul|skillsets/);
  });
});

describe("T-P7-050 草案挂载禁令", () => {
  it("未新增选择页，路由与专家包目录页不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/SkillPackageSelectionPage.tsx"))).toBe(false);

    for (const routerPath of ["router/apps.tsx", "router/skills.tsx"]) {
      const router = stripComments(readFileSync(path.join(srcDir, routerPath), "utf8"));
      expect(router).not.toMatch(/hermes|matchedSoul/i);
      expect(router).not.toMatch(/SkillPackageSelectionOutline/);
    }

    const packagesPage = stripComments(
      readFileSync(path.join(srcDir, "pages/skills/SkillPackagesPage.tsx"), "utf8"),
    );
    expect(packagesPage).not.toMatch(/SkillPackageSelectionOutline/);
  });
});
