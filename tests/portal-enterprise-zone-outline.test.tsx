// T-P6-041 企业专区四段与行业标签草案回归：
// 精选企业 / 最新入驻 / 热门技能 / 行业标签四段空态轮廓、12 标签字段形状草案；
// 企业列表搜索 / 排序 / 分页为受控空态控件，不接未验证端点、不发起写请求。
// 既有部门中心列表保留只读核对：本机部门卡片与本地关键词过滤，不冒充企业专区。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import DepartmentZonePage from "@/pages/apps/DepartmentZonePage";
import { EnterpriseZoneOutline } from "@/components/apps/EnterpriseZoneOutline";
import { server } from "./setup";

const srcDir = path.resolve(process.cwd(), "src");

const departments = [
  { departmentId: "dept-1", name: "数据部", description: "数据智能", memberCount: 9, applicationCount: 2 },
  { departmentId: "dept-2", name: "渠道部", description: "渠道运营", memberCount: 5, applicationCount: 1 },
];

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
}

function wrapper(client: QueryClient) {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

function captureDepartments() {
  const requests: string[] = [];
  server.use(
    http.get("/internal/portal/departments", ({ request }) => {
      const url = new URL(request.url);
      requests.push(`${request.method} ${url.pathname}${url.search}`);
      return HttpResponse.json(departments);
    }),
  );
  return requests;
}

beforeEach(() => {
  server.resetHandlers();
});

describe("T-P6-041 企业专区草案轮廓", () => {
  it("渲染四段标题、12 个行业标签草案与企业列表控件轮廓", () => {
    render(
      <MemoryRouter>
        <EnterpriseZoneOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "企业专区（草案）" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "精选企业" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "最新入驻" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "热门技能" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "行业标签" })).toBeInTheDocument();

    for (const label of ["互联网/科技", "金融", "医疗健康", "零售/电商", "教育", "企业服务",
      "工业制造", "政府/公共", "媒体/通信", "专业服务", "开源社区", "其他"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }

    expect(screen.getByRole("textbox", { name: "搜索企业名称（草案）" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "按下载量排序（草案）" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "上一页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "第 1 页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "下一页" })).toBeDisabled();
    expect(screen.getByText("企业列表待后端契约确认")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "如何入驻？" })).toHaveAttribute(
      "href",
      "/tutorials#team-register-manage",
    );
  });

  it("草案不接读端点 / 写链路，不编造企业条目与计数字段", () => {
    const source = readFileSync(
      path.join(srcDir, "components/apps/EnterpriseZoneOutline.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(source).not.toMatch(/\/enterprises|\/featured|\/latest|\/hot-skills|\/industry-tags/);
    expect(source).not.toMatch(/enterpriseId|skillCount|downloadCount|downloads|verified|isFollowed/);
    expect(source).toMatch(/displayNameEn|displayNameZh|sortOrder|tagKey/);
  });
});

describe("T-P6-041 既有部门中心列表核对", () => {
  it("渲染两条部门卡片；关键词为当前页本地过滤，不触发服务端二次查询", async () => {
    const requests = captureDepartments();
    render(
      <MemoryRouter>
        <DepartmentZonePage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("数据部")).toBeInTheDocument());
    expect(screen.getByText("渠道部")).toBeInTheDocument();

    const input = screen.getByPlaceholderText("搜索部门");
    fireEvent.change(input, { target: { value: "数据" } });

    expect(screen.queryByText("渠道部")).not.toBeInTheDocument();
    expect(screen.getByText("数据部")).toBeInTheDocument();
    expect(requests).toHaveLength(1);
    expect(requests[0]).toBe("GET /internal/portal/departments");
  });

  it("部门列表不接企业端点，不触发写请求", async () => {
    const requests = captureDepartments();
    render(
      <MemoryRouter>
        <DepartmentZonePage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("数据部")).toBeInTheDocument());
    expect(requests.some((entry) => /^(POST|PUT|PATCH|DELETE)\b/.test(entry))).toBe(false);
    expect(requests.some((entry) => /enterprise|featured|hot-skills|industry-tags/.test(entry))).toBe(false);

    const source = readFileSync(path.join(srcDir, "pages/apps/DepartmentZonePage.tsx"), "utf8");
    expect(source).not.toMatch(/useMutation|apiFetch|\/enterprises/);
  });
});

describe("T-P6-041 草案挂载禁令", () => {
  it("未新增企业页面，路由与工作台页面不引用专区草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/EnterpriseZonePage.tsx"))).toBe(false);
    expect(existsSync(path.join(srcDir, "pages/apps/EnterprisePage.tsx"))).toBe(false);

    const router = readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8");
    expect(router).not.toMatch(/enterprise|\/enterprise/i);
    expect(router).not.toMatch(/EnterpriseZoneOutline/);

    const zonePage = readFileSync(path.join(srcDir, "pages/apps/DepartmentZonePage.tsx"), "utf8");
    expect(zonePage).not.toMatch(/EnterpriseZoneOutline/);
  });
});
