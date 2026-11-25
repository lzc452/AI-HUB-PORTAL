// T-P3-021 评论列表两层结构 / 排序 / 输入区轮廓回归：
// 扁平列表按 parentComment 组装楼中楼；sort=new 透传，非法排序回落默认；
// 输入区 0/500 计数与表情/图片轮廓控件可见；游客聚焦输入框触发登录弹窗；
// likeCount/liked/auditStatus/replyCount/rootId/nextCursor/namespace 不建模型字段；
// 发表/回复/点赞/图片上传写链路保持 W04 未验证，本套件不发写请求。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import {
  listResourceComments,
  mapPortalResourceDetail,
  mapResourceCommentTree,
  normalizeCommentSort,
} from "@/apis";
import { ResourceDetailView } from "@/components/common";
import { useLoginDialogStore } from "@/store";
import type { PortalCommentItemDto, PortalResourceItemDto } from "@/types";
import { server } from "./setup";

function commentDto(overrides: Record<string, unknown> = {}): PortalCommentItemDto {
  return {
    commentId: "c1",
    resourceType: "skill",
    resourceId: "skill-1",
    resourceName: "需求拆解专家",
    resourceHref: "/skills/E1001/requirement-decomposer",
    body: "很好用",
    kind: "comment" as const,
    author: { employeeId: "E1001", displayName: "林知行" },
    parentComment: null,
    createdAt: "2026-08-01T08:00:00.000Z",
    ...overrides,
  };
}

const replyDto = commentDto({
  commentId: "c2",
  body: "请问支持移动端吗",
  kind: "reply" as const,
  author: { employeeId: "E1002", displayName: "王小明" },
  parentComment: {
    commentId: "c1",
    body: "很好用",
    author: { employeeId: "E1001", displayName: "林知行" },
  },
  createdAt: "2026-08-02T08:00:00.000Z",
});

function detailDto(metadata: Record<string, unknown>): PortalResourceItemDto {
  return {
    resourceId: "skill-1",
    resourceType: "skill",
    ownerEmployeeId: "E1001",
    ownerName: "林知行",
    slug: "requirement-decomposer",
    name: "需求拆解专家",
    summary: "摘要描述",
    status: "published",
    currentVersionId: null,
    metadata,
    favoriteCount: 9,
    isFavorited: false,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-26T08:00:00.000Z",
  };
}

const fullMetadata: Record<string, unknown> = {
  overview: "## 概述正文",
  tags: ["规划"],
  version: "1.2.0",
  securityStatus: "passed",
};

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

// 登录守卫探针：匿名 401 是合法状态；聚焦输入框时由登录弹窗拦截。
beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

describe("T-P3-021 评论读链路投影与排序", () => {
  it("扁平列表按 parentComment 组装为父评论 + 一层楼中楼回复", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/comments", () =>
        HttpResponse.json([commentDto(), replyDto]),
      ),
    );

    const [top] = await listResourceComments("skill", "skill-1");
    expect(top).toMatchObject({
      commentId: "c1",
      body: "很好用",
      parentCommentId: null,
      replies: [
        {
          commentId: "c2",
          parentCommentId: "c1",
          body: "请问支持移动端吗",
        },
      ],
    });
  });

  it("空列表回落为空树，不伪造楼层或回复计数", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/comments", () => HttpResponse.json([])),
    );

    await expect(listResourceComments("skill", "skill-1")).resolves.toEqual([]);
  });

  it("sort=new 透传查询参数；缺省不带 sort；非法值归一化回落", () => {
    expect(normalizeCommentSort("new")).toBe("new");
    expect(normalizeCommentSort("hot")).toBeUndefined();
    expect(normalizeCommentSort("latest")).toBeUndefined();
    expect(normalizeCommentSort(undefined)).toBeUndefined();
  });

  it("sort=new 请求带 sort=new；缺省请求不带排序参数", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skill/skill-1/comments", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([commentDto()]);
      }),
    );

    await listResourceComments("skill", "skill-1", "new");
    await listResourceComments("skill", "skill-1");

    expect(requests).toHaveLength(2);
    expect(new URL(requests[0]).searchParams.get("sort")).toBe("new");
    expect(new URL(requests[1]).searchParams.has("sort")).toBe(false);
  });

  it("无证据字段不进页面模型：点赞/审核/回复计数/根标识/游标/命名空间均被剥离", () => {
    const enriched = commentDto({
      likeCount: 3,
      liked: true,
      auditStatus: "passed",
      replyCount: 2,
      rootId: "c1",
      nextCursor: "cursor-1",
      namespace: "portal",
    });

    const [top] = mapResourceCommentTree([enriched]);
    expect(top).toMatchObject({ commentId: "c1", body: "很好用", replies: [] });
    expect("likeCount" in top).toBe(false);
    expect("liked" in top).toBe(false);
    expect("auditStatus" in top).toBe(false);
    expect("replyCount" in top).toBe(false);
    expect("rootId" in top).toBe(false);
    expect("nextCursor" in top).toBe(false);
    expect("namespace" in top).toBe(false);
  });
});

function renderComments() {
  const detail = mapPortalResourceDetail(detailDto(fullMetadata));
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter initialEntries={["/?tab=comments"]}>
        <ResourceDetailView detail={detail} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("T-P3-021 评论输入区轮廓与游客登录拦截", () => {
  it("两层评论可见；输入区 0/500 计数与表情/图片轮廓控件渲染且未接线", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skill/skill-1/comments", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([commentDto(), replyDto]);
      }),
    );

    renderComments();

    await waitFor(() => expect(screen.getByText("请问支持移动端吗")).toBeInTheDocument());
    expect(screen.getByText("0 / 500")).toBeInTheDocument();

    const emoji = screen.getByLabelText("表情");
    const image = screen.getByLabelText("图片");
    expect(emoji).toBeDisabled();
    expect(image).toBeDisabled();
    expect(screen.queryByRole("button", { name: /点赞/ })).not.toBeInTheDocument();
  });

  it("最新优先切换发 sort=new；最早优先回落不带排序参数", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skill/skill-1/comments", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([commentDto()]);
      }),
    );

    renderComments();
    await waitFor(() => expect(requests.length).toBeGreaterThan(0));

    screen.getByRole("button", { name: "最新优先" }).click();
    await waitFor(() => expect(requests.length).toBeGreaterThan(1));
    expect(new URL(requests[requests.length - 1]).searchParams.get("sort")).toBe("new");

    screen.getByRole("button", { name: "最早优先" }).click();
    await waitFor(() => expect(requests.length).toBeGreaterThan(2));
    expect(new URL(requests[requests.length - 1]).searchParams.has("sort")).toBe(false);
  });

  it("游客聚焦输入框触发登录弹窗，不直接进入写链路", async () => {
    server.use(
      http.get("/internal/portal/skill/skill-1/comments", () =>
        HttpResponse.json([commentDto()]),
      ),
    );

    renderComments();
    await waitFor(() =>
      expect(screen.getByPlaceholderText("分享你的使用体验或建议")).toBeInTheDocument(),
    );

    screen.getByPlaceholderText("分享你的使用体验或建议").focus();
    await waitFor(() => expect(useLoginDialogStore.getState().request).not.toBeNull());
  });
});
