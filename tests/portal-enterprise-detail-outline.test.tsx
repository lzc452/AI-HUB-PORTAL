// T-P6-042 企业主页资料/发布者档案/成员技能草案回归：
// 三段受控空态与字段白名单；统计无假数；第三方联系方式不入投影；
// 草案不接未验证请求、不挂路由、不替换部门详情页。既有部门详情只读核对：
// 应用列表 / 负责人 / 成员 metadata 投影。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import DepartmentDetailPage from "@/pages/apps/DepartmentDetailPage";
import { EnterpriseDetailOutline } from "@/components/apps/EnterpriseDetailOutline";
import { server } from "./setup";

const srcDir = path.resolve(process.cwd(), "src");

function appDto(id: string, name: string) {
  return {
    resourceId: id,
    resourceType: "app" as const,
    ownerEmployeeId: "E1001",
    ownerName: "林知行",
    slug: id,
    name,
    summary: "应用摘要",
    status: "published",
    currentVersionId: null,
    metadata: {},
    favoriteCount: 3,
    isFavorited: false,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-28T08:00:00.000Z",
  };
}

const departmentDetail = {
  departmentId: "dept-1",
  name: "数据部",
  description: "数据智能团队",
  metadata: {
    leader: "周知远",
    memberCount: 9,
    members: [
      { employeeId: "E1001", displayName: "周知远", role: "负责人" },
      { employeeId: "E1009", displayName: "林澄", role: "产品经理" },
    ],
  },
  applications: [appDto("app-1", "费用助手")],
};

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
}

function wrapper(client: QueryClient) {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

function captureDepartment() {
  const requests: string[] = [];
  server.use(
    http.get("/internal/portal/departments/:departmentId", ({ request, params }) => {
      const url = new URL(request.url);
      requests.push(`${request.method} ${url.pathname}${url.search}`);
      void params;
      return HttpResponse.json(departmentDetail);
    }),
  );
  return requests;
}

beforeEach(() => {
  server.resetHandlers();
});

describe("T-P6-042 企业主页草案轮廓", () => {
  it("渲染资料/档案/成员技能三段、四个统计槽位与禁用关注轮廓", () => {
    render(
      <MemoryRouter>
        <EnterpriseDetailOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "企业主页（草案）" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "企业资料" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "发布者档案" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "成员技能" })).toBeInTheDocument();

    for (const label of ["技能数", "粉丝数", "下载量", "收藏数"]) {
      expect(screen.getByText(`${label}：—`)).toBeInTheDocument();
    }

    expect(screen.getByRole("button", { name: /关注/ })).toBeDisabled();
    expect(screen.getByText("企业资料待后端契约确认")).toBeInTheDocument();
    expect(screen.getByText("发布者档案待后端契约确认")).toBeInTheDocument();
    expect(screen.getByText("成员技能列表待后端契约确认")).toBeInTheDocument();
  });

  it("草案登记字段白名单；不接请求/写链路，不编条目、假数与联系方式", () => {
    const source = readFileSync(
      path.join(srcDir, "components/apps/EnterpriseDetailOutline.tsx"),
      "utf8",
    );
    for (const field of [
      "orgId", "enterpriseShortName", "enterpriseFullName", "industryTags",
      "isFeatured", "followed", "followersCount", "publishedSkillCount",
      "totalDownloads", "totalStars", "isDefault", "descriptionZh", "canonicalName", "namespace",
    ]) {
      expect(source).toContain(field);
    }
    expect(source).not.toMatch(/apiFetch|useQuery|useMutation|fetch\(/);
    expect(source).not.toMatch(/\/enterprises|\/publisher-profiles|\/skills\?sort/);
    expect(source).not.toMatch(/微信|电话|邮箱|QQ|wechat|phone|email|vx|Ｖ/);
  });
});

describe("T-P6-042 既有部门详情只读核对", () => {
  it("渲染应用列表、负责人与成员 metadata；只发部门详情 GET，不触发写请求", async () => {
    const requests = captureDepartment();
    render(
      <MemoryRouter initialEntries={["/department/dept-1"]}>
        <Routes>
          <Route path="/department/:departmentId" element={<DepartmentDetailPage />} />
        </Routes>
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("数据部")).toBeInTheDocument());
    expect(screen.getByText("费用助手")).toBeInTheDocument();
    expect(screen.getByText("周知远")).toBeInTheDocument();
    expect(screen.getByText("林澄")).toBeInTheDocument();

    expect(requests).toHaveLength(1);
    expect(requests[0]).toBe("GET /internal/portal/departments/dept-1");
    expect(requests.some((entry) => /^(POST|PUT|PATCH|DELETE)\b/.test(entry))).toBe(false);
    expect(requests.some((entry) => /enterprise|publisher-profiles/.test(entry))).toBe(false);
  });

  it("部门详情源码不接企业端点或企业域写链路", () => {
    const source = readFileSync(path.join(srcDir, "pages/apps/DepartmentDetailPage.tsx"), "utf8");
    expect(source).not.toMatch(/useMutation|\/enterprises|publisher-profiles/);
    expect(source).not.toMatch(/EnterpriseDetailOutline/);
  });
});

describe("T-P6-042 草案挂载禁令", () => {
  it("未新增企业主页页面，路由与部门详情不引用草案", () => {
    expect(existsSync(path.join(srcDir, "pages/apps/EnterpriseDetailPage.tsx"))).toBe(false);
    expect(existsSync(path.join(srcDir, "pages/apps/EnterpriseOrgPage.tsx"))).toBe(false);

    const router = readFileSync(path.join(srcDir, "router/apps.tsx"), "utf8");
    expect(router).not.toMatch(/enterprise|\/enterprise/i);
    expect(router).not.toMatch(/EnterpriseDetailOutline/);

    const detailPage = readFileSync(path.join(srcDir, "pages/apps/DepartmentDetailPage.tsx"), "utf8");
    expect(detailPage).not.toMatch(/EnterpriseDetailOutline/);
  });
});
