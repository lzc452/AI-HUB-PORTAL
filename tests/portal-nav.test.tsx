import { describe, expect, it } from "vitest";
import { portalMobileNavItems, portalNavItems } from "@/apis/static-data";

// 本机公开列表 / 落地页路由（与 src/router/* 登记一致；动态详情页与 dashboard 受保护路由不进 sitemap / 导航）。
const PUBLIC_LIST_ROUTES = [
  "/",
  "/apps",
  "/apps-hunt",
  "/department-zone",
  "/skills",
  "/skillpackage",
  "/plugins",
  "/mcp",
  "/tutorials",
  "/updates",
  "/about",
];

// 目标站已排除模块：企业专区 / SkillPay / SOUL / 大赛 / 运营专区 / Hermes / 开源外链，
// 一期门户导航不得出现这些入口（审计终版排除口径）。
const EXCLUDED_PATH_FRAGMENTS = [
  "/skillpay",
  "/soul",
  "/contest",
  "/enterprise-zone",
  "/areas/",
  "/hermes",
  "/skillspackage",
  "loopforge",
  "verify-signature",
];

function normalizeHref(href: string) {
  return href.split(/[?#]/)[0];
}

type NavLeaf = { label: string; href: string; description?: string };

const desktopLeaves: NavLeaf[] = portalNavItems.flatMap((group) =>
  group.children.map((child) => ({ label: child.label, href: child.href, description: child.description })),
);

describe("T-P3-015 顶部导航与移动抽屉入口分组", () => {
  it("桌面下拉叶子与移动抽屉条目一一对应，双宽度入口集合一致", () => {
    const desktopHrefs = desktopLeaves.map((item) => normalizeHref(item.href));
    const mobileHrefs = portalMobileNavItems.map((item) => normalizeHref(item.href));
    expect(mobileHrefs).toEqual(desktopHrefs);

    const desktopLabels = desktopLeaves.map((item) => item.label);
    const mobileLabels = portalMobileNavItems.map((item) => item.label);
    expect(mobileLabels).toEqual(desktopLabels);
  });

  it("每个导航条目链接都命中本机已登记的公开路由", () => {
    for (const leaf of desktopLeaves) {
      const path = normalizeHref(leaf.href);
      expect(PUBLIC_LIST_ROUTES).toContain(path);
    }
  });

  it("排除模块与开源外链不出现在导航配置中", () => {
    const allConfig = JSON.stringify(portalNavItems);
    for (const fragment of EXCLUDED_PATH_FRAGMENTS) {
      expect(allConfig).not.toContain(fragment);
    }
  });

  it("分组标题、叶子标签与描述均非空，叶子链接不重复", () => {
    for (const group of portalNavItems) {
      expect(group.label.trim()).not.toBe("");
      expect(group.children.length).toBeGreaterThan(0);
      for (const leaf of group.children) {
        expect(leaf.label.trim()).not.toBe("");
        expect(leaf.description.trim()).not.toBe("");
        expect(leaf.href.trim()).not.toBe("");
      }
    }
    const leafHrefs = desktopLeaves.map((item) => normalizeHref(item.href));
    expect(new Set(leafHrefs).size).toBe(leafHrefs.length);
  });

  it("受保护的 dashboard 路由不进入公开导航", () => {
    const allHrefs = [...desktopLeaves, ...portalMobileNavItems].map((item) => item.href);
    for (const href of allHrefs) {
      expect(normalizeHref(href).startsWith("/dashboard")).toBe(false);
    }
  });
});
