/**
 * 首页（Hero / Marquee / Bento / Accordion）展示配置。
 *
 * 独立于 static-data.ts 的原因：这些配置只被 lazy 路由的 HomePage 使用，
 * 且带来 22 个 lucide 图标与首页全部文案。合并在 static-data 中时，
 * eager 模块（PortalHeader / StatePanel / Pagination 等）会把它们一起拉进首屏主包，
 * 使 HomePage 的代码分割失效。拆出后首页数据随 HomePage chunk 按需加载。
 */
import {
  Building2,
  Globe2,
  KeyRound,
  Network,
  PackageOpen,
  PlugZap,
  ScrollText,
  ShieldCheck,
  Star,
  Trophy,
  Users,
  Wand2,
  Bookmark,
  type LucideIcon,
} from "lucide-react";

export const homeHeroTitle = { first: "把好用的 AI 能力", second: "，带到每个人的工作中" } as const;

// 首页文案与上面的图标 / 列表配置同属 lazy HomePage 专用展示配置；
// 留在 static-data 会被 eager 模块（导航 / 页脚 / 登录弹窗）一起拉进首屏主包。
export const homeCopy = {
  heroSubtitle: "发现、评估、收藏并发布可信的 App、Skill、Plugin 与 MCP",
  exploreAll: "探索全部资源",
  readGuide: "阅读使用指南",
  hotPicks: "HOT PICKS",
  hotTitle: "热门应用",
  hotDescription: "员工正在高频使用的 AI 应用",
  noUsage: "暂无使用统计",
  usageCount: "{count} 次使用",
  ecosystemTitle: "从一个入口，进入整个 AI 资源生态",
  ecosystemDescription: "应用、技能、插件、MCP 与部门实践，统一发现与复用",
  discoverTitle: "从发现到复用，找到适合你的 AI 能力",
  discoverDescription: "悬停展开每一类能力，直达对应的资源入口",
  browseSkills: "浏览全部技能",
  appsInUse: "员工都在用的应用",
  appsInUseDescription: "顶部卡片会随着滚动堆叠，像翻阅一份热榜清单",
  recommendedBy: "{name} 推荐",
  stackCtaTitle: "还没找到合适的？",
  stackCtaDescription: "浏览全部应用，或到部门实践中心看看同事们的真实推荐。",
  browseAllApps: "浏览全部应用",
  ctaTitle: "准备好分享你的 AI 实践了吗",
  ctaDescription: "发布、维护并推荐你的 Skill 与插件，让团队共享经过验证的工作方式。",
  publishResource: "发布资源",
  viewChangelog: "查看更新日志",
  latestEyebrow: "LATEST · ",
  viewUpdates: "查看更新",
  viewAll: "查看全部",
} as const;

export const homeMarqueeItems: ReadonlyArray<{ icon: LucideIcon; label: string }> = [
  { icon: Star, label: "应用" },
  { icon: Wand2, label: "技能" },
  { icon: PlugZap, label: "插件" },
  { icon: Network, label: "MCP" },
  { icon: Trophy, label: "App Hunt 每周榜单" },
  { icon: ShieldCheck, label: "统一安全扫描" },
  { icon: Globe2, label: "网页端发布" },
  { icon: KeyRound, label: "企业 SSO 与权限" },
  { icon: Building2, label: "部门实践" },
  { icon: Bookmark, label: "收藏复用" },
  { icon: ScrollText, label: "审计透明" },
  { icon: Users, label: "团队共享" },
];

export const homeAccordionSlices: ReadonlyArray<{ icon: LucideIcon; keyword: string; eyebrow: string; title: string; text: string; href: string; action: string }> = [
  { icon: Trophy, keyword: "hunt", eyebrow: "APP HUNT", title: "发现正在改变工作方式的应用", text: "用员工真实投票形成每周榜单，让优秀实践更快进入团队。", href: "/apps-hunt", action: "查看本周榜单" },
  { icon: PlugZap, keyword: "circuit", eyebrow: "PLUGIN & MCP", title: "把企业工具带进 AI 工作流", text: "从代码托管、知识库到数据平台，选择经过权限和安全检查的连接能力。", href: "/plugins", action: "浏览连接资源" },
  { icon: Building2, keyword: "campus", eyebrow: "DEPARTMENT", title: "跟随部门实践复用成熟能力", text: "了解不同团队发布、维护与推荐的 AI 资源，找到最贴近业务的解法。", href: "/department-zone", action: "进入部门中心" },
];

export const homeTypeCards: ReadonlyArray<{ icon: LucideIcon; tint: string; title: string; text: string; count: (value: number) => string; href: string }> = [
  { icon: Wand2, tint: "bg-indigo-50 text-indigo-600", title: "技能", text: "可复用的方法与参考资产", count: (value) => `精选 ${value} 项`, href: "/skills" },
  { icon: PackageOpen, tint: "bg-sky-50 text-sky-600", title: "技能包", text: "按真实任务组织的完整工作流", count: (value) => `精选 ${value} 项`, href: "/skillpackage" },
  { icon: PlugZap, tint: "bg-emerald-50 text-emerald-600", title: "插件与 MCP", text: "受控、透明、可审计的连接能力", count: (value) => `精选 ${value} 项`, href: "/plugins" },
  { icon: Building2, tint: "bg-amber-50 text-amber-600", title: "部门实践", text: "来自业务团队的真实使用经验", count: (value) => `精选 ${value} 项`, href: "/department-zone" },
];
