// T-P3-020 技能文件树清单与单文件预览回归：
// 字段投影（fileId/path/sizeBytes/sha256/mimeType/scanStatus/version）、
// 扁平清单、文本预览头元信息与截断标记、二进制/扫描未通过不进高亮、
// 空树 / 404 / 400 异常态、匿名 401 不弹登录；清单与预览各发一次公开读请求，
// 不触达 recommendations / token-usage / starred 无契约端点。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { getSkillFilePreview, listSkillFiles } from "@/apis/skills";
import { fixtureSkillFilePreview, fixtureSkillFiles } from "@/apis/fixtures";
import { SkillCodeViewer } from "@/components/common/SkillCodeViewer";
import { server } from "./setup";

const OWNER = "E1001";
const SLUG = "requirement-decomposer";

const markdownItem = {
  fileId: "f-1",
  path: "SKILL.md",
  sizeBytes: 1260,
  sha256: "9f2c7a1b3d4e5f60718293a4b5c6d7e8f90a1b2",
  mimeType: "text/markdown",
  scanStatus: "passed" as const,
  version: "1.2.0",
};

const jsonItem = {
  fileId: "f-2",
  path: "references/example.json",
  sizeBytes: 354,
  sha256: null,
  mimeType: "application/json",
  scanStatus: "passed" as const,
  version: "1.2.0",
};

function previewOf(item: typeof markdownItem, overrides: Record<string, unknown> = {}) {
  return {
    ...item,
    language: "markdown",
    binary: false,
    truncated: false,
    content: "# 执行流程\n\n1. 明确目标用户与验收标准。",
    ...overrides,
  };
}

// 登录守卫探针：匿名 401 降级，不弹窗、不重试写链路。
beforeEach(() => {
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function renderViewer() {
  const client = queryClient();
  return render(
    <QueryClientProvider client={client}>
      <SkillCodeViewer ownerEmployeeId={OWNER} slug={SLUG} />
    </QueryClientProvider>,
  );
}

function captureRequests() {
  const requests: string[] = [];
  return {
    requests,
    filesHandler: (items: object[]) =>
      http.get("/internal/portal/skills/:owner/:slug/files", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items, total: items.length });
      }),
    fileHandler: (body: Record<string, unknown>, status = 200) =>
      http.get("/internal/portal/skills/:owner/:slug/file", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(body, { status });
      }),
  };
}

describe("T-P3-020 文件清单 API 直连投影", () => {
  it("条目按 fileId/path/sizeBytes/sha256/mimeType/scanStatus/version 投影，不发二次子端点", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skills/:owner/:slug/files", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items: [markdownItem, jsonItem], total: 2 });
      }),
    );

    const items = await listSkillFiles(OWNER, SLUG);

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      fileId: "f-1",
      path: "SKILL.md",
      sizeBytes: 1260,
      sha256: "9f2c7a1b3d4e5f60718293a4b5c6d7e8f90a1b2",
      mimeType: "text/markdown",
      scanStatus: "passed",
      version: "1.2.0",
    });
    expect(items[1].sha256).toBeNull();
    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe(`/internal/portal/skills/${OWNER}/${SLUG}/files`);
    expect(requests.every((item) => !/recommendations|token-usage|starred/.test(item))).toBe(true);
  });

  it("单文件预览回传 language/binary/truncated/content，path 进入查询串", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skills/:owner/:slug/file", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(previewOf(markdownItem));
      }),
    );

    const preview = await getSkillFilePreview(OWNER, SLUG, "SKILL.md");

    expect(preview).toMatchObject({
      language: "markdown",
      binary: false,
      truncated: false,
      content: "# 执行流程\n\n1. 明确目标用户与验收标准。",
    });
    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe(`/internal/portal/skills/${OWNER}/${SLUG}/file`);
    expect(url.searchParams.get("path")).toBe("SKILL.md");
  });
});

describe("T-P3-020 文件树组件公开读链路", () => {
  it("正常清单：扁平渲染文件名，选中后预览文本与元信息头（大小/MIME/版本/扫描/SHA-256）", async () => {
    const { requests, filesHandler, fileHandler } = captureRequests();
    server.use(filesHandler([markdownItem, jsonItem]));
    server.use(fileHandler(previewOf(markdownItem)));

    renderViewer();

    await waitFor(() => expect(screen.getByText("SKILL.md")).toBeInTheDocument());
    expect(screen.getByText("example.json")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText(/明确目标用户与验收标准/)).toBeInTheDocument(),
    );

    const panel = screen.getByTestId("skill-file-preview");
    expect(within(panel).getByText("v1.2.0")).toBeInTheDocument();
    expect(within(panel).getByText("text/markdown")).toBeInTheDocument();
    expect(within(panel).getByText("扫描通过")).toBeInTheDocument();
    expect(within(panel).getByText(/SHA-256/)).toBeInTheDocument();

    expect(requests).toHaveLength(2);
    const listUrl = new URL(requests[0]);
    expect(listUrl.pathname).toBe(`/internal/portal/skills/${OWNER}/${SLUG}/files`);
    const previewUrl = new URL(requests[1]);
    expect(previewUrl.pathname).toBe(`/internal/portal/skills/${OWNER}/${SLUG}/file`);
    expect(previewUrl.searchParams.get("path")).toBe("SKILL.md");
    expect(requests.every((item) => !/recommendations|token-usage|starred/.test(item))).toBe(true);
  });

  it("超限截断：预览头展示「内容已截断」标记，正文仍渲染截断后内容", async () => {
    const { filesHandler, fileHandler } = captureRequests();
    server.use(filesHandler([markdownItem]));
    server.use(fileHandler(previewOf(markdownItem, { truncated: true })));

    renderViewer();

    await waitFor(() =>
      expect(screen.getByText("内容已截断")).toBeInTheDocument(),
    );
    expect(screen.getByText(/明确目标用户与验收标准/)).toBeInTheDocument();
  });

  it("二进制文件：content=null，不进高亮，渲染二进制不可预览占位", async () => {
    const binaryItem = {
      fileId: "f-3",
      path: "logo.png",
      sizeBytes: 20480,
      sha256: null,
      mimeType: "image/png",
      scanStatus: "passed" as const,
      version: "1.2.0",
    };
    const { filesHandler, fileHandler } = captureRequests();
    server.use(filesHandler([binaryItem]));
    server.use(
      fileHandler({ ...binaryItem, language: undefined, binary: true, truncated: false, content: null }),
    );

    renderViewer();

    await waitFor(() =>
      expect(screen.getByText("二进制文件，不提供在线预览")).toBeInTheDocument(),
    );
  });

  it("扫描未通过：content=null，渲染暂不可预览占位，不暴露下载或校验结论", async () => {
    const pendingItem = { ...markdownItem, scanStatus: "failed" as const };
    const { filesHandler, fileHandler } = captureRequests();
    server.use(filesHandler([pendingItem]));
    server.use(
      fileHandler({ ...pendingItem, language: undefined, binary: false, truncated: false, content: null }),
    );

    renderViewer();

    await waitFor(() => expect(screen.getByText("该文件暂不可预览")).toBeInTheDocument());
    expect(screen.queryByText(/下载|完整性|校验通过/)).not.toBeInTheDocument();
  });

  it("空树：渲染空态，不发预览请求", async () => {
    const { requests, filesHandler } = captureRequests();
    server.use(filesHandler([]));

    renderViewer();

    await waitFor(() => expect(screen.getByText("暂无可预览的文件")).toBeInTheDocument());
    expect(requests).toHaveLength(1);
    expect(requests[0]).not.toContain("/file?");
  });

  it("清单 404（不存在 / 未发布 / 不可见）：进入错误态，不渲染文件清单", async () => {
    server.use(
      http.get("/internal/portal/skills/:owner/:slug/files", () =>
        HttpResponse.json(
          { code: "PORTAL_RESOURCE_NOT_FOUND", detail: "资源不存在或不可见" },
          { status: 404 },
        ),
      ),
    );

    renderViewer();

    await waitFor(() =>
      expect(screen.getByRole("alert")).toBeInTheDocument(),
    );
    expect(screen.queryByText("SKILL.md")).not.toBeInTheDocument();
  });

  it("预览 400（非法路径）：预览区进入错误态，清单仍可见", async () => {
    const { filesHandler, fileHandler } = captureRequests();
    server.use(filesHandler([markdownItem]));
    server.use(
      fileHandler({ code: "PORTAL_FILE_PATH_INVALID", detail: "路径非法" }, 400),
    );

    renderViewer();

    await waitFor(() => expect(screen.getByText("SKILL.md")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
  });

  it("匿名 401：重试一次仍 401 后落错误态，不弹登录弹窗", async () => {
    server.use(
      http.get("/internal/portal/skills/:owner/:slug/files", () =>
        HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
      ),
    );

    renderViewer();

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("SKILL.md")).not.toBeInTheDocument();
  });
});

describe("T-P3-020 离线 fixture 保留", () => {
  it("fixture 清单扁平展开目录，预览回传内嵌文本", () => {
    const files = fixtureSkillFiles("requirement-decomposer");
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(file).toMatchObject({
        fileId: expect.any(String),
        path: expect.any(String),
        sizeBytes: expect.any(Number),
        sha256: null,
        mimeType: expect.any(String),
        scanStatus: "passed",
        version: "1.6.0",
      });
    }

    const preview = fixtureSkillFilePreview("requirement-decomposer", "SKILL.md");
    expect(preview.binary).toBe(false);
    expect(preview.content).not.toBeNull();
    expect(preview.truncated).toBe(false);
  });
});
