// T-P5-035 企业关注 toggle 域草案回归：
// followersCount/followed 双态仅做受控展示轮廓；本机无 follow 端点/关系表，
// 不伪造请求、不本地翻转冒充成功；不新增「我的关注」页面/路由/导航。
// 纯组件渲染 + 源码静态核对，外部依赖不接 MSW 写链路。
import { render, screen } from "@testing-library/react";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { EnterpriseFollowOutline } from "@/components/dashboard/EnterpriseFollowOutline";

const srcDir = path.resolve(process.cwd(), "src");

function renderOutline(overrides: Partial<{ followed: boolean; followersCount: number }> = {}) {
  return render(
    <EnterpriseFollowOutline orgId="org-demo" name="示例企业" followed={false} {...overrides} />,
  );
}

describe("T-P5-035 企业关注双态轮廓", () => {
  it("未关注渲染 +关注 与关注数；已关注渲染 已关注", () => {
    const first = renderOutline({ followed: false, followersCount: 6 });
    const pending = first.getByRole("button", { name: /示例企业：\+关注/ });
    expect(pending).toHaveTextContent("+关注");
    expect(pending).toHaveTextContent("6");

    first.unmount();
    const second = renderOutline({ followed: true, followersCount: 7 });
    const done = second.getByRole("button", { name: /示例企业：已关注/ });
    expect(done).toHaveTextContent("已关注");
    expect(done).toHaveTextContent("7");
  });

  it("按钮保持禁用轮廓；点击不触发本地状态翻转", () => {
    renderOutline({ followed: false, followersCount: 6 });
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    button.click();
    expect(screen.getByRole("button")).toHaveTextContent("+关注");
  });

  it("组件不引入请求、写调用、登录弹窗或本地状态", () => {
    const source = readFileSync(
      path.join(srcDir, "components/dashboard/EnterpriseFollowOutline.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/apiFetch|useMutation|useState|fetch\(|useRequireLogin|openLoginDialog|toast/);
    expect(source).toContain("disabled");
  });

  it("草案接口登记目标字段 followed / followersCount", () => {
    const source = readFileSync(
      path.join(srcDir, "components/dashboard/EnterpriseFollowOutline.tsx"),
      "utf8",
    );
    expect(source).toContain("followed");
    expect(source).toContain("followersCount");
  });
});

describe("T-P5-035 我的关注页面禁令边界", () => {
  it("未新增 FollowingPage 文件", () => {
    expect(existsSync(path.join(srcDir, "pages/dashboard/FollowingPage.tsx"))).toBe(false);
    expect(existsSync(path.join(srcDir, "pages/dashboard/FollowingPage.ts"))).toBe(false);
  });

  it("Dashboard 路由与导航不含关注页入口", () => {
    const router = readFileSync(path.join(srcDir, "router/dashboard.tsx"), "utf8");
    const nav = readFileSync(path.join(srcDir, "apis/static-data.ts"), "utf8");
    expect(router).not.toMatch(/following|\/follow/i);
    expect(nav).not.toMatch(/dashboard\/following|我的关注|关注列表/i);
  });
});
