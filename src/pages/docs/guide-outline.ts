// 使用指南章节对照表（受控草案）。章节顺序与锚点对照基线 M11；指南正文以后端受控文档
// 为准，本登记仅用于离线 fixture 草案与回归核对，不构成页内锚点跳转实现。
// 只服务 lazy 的 TutorialsPage，不进入 eager 聚合模块。

export interface GuideChapter {
  /** 目标站章节锚点 id；本机未接入 slug 插件与锚点跳转，仅作登记对照。 */
  anchor: string;
  /** 章节标题（与 M11 章节顺序一致）。 */
  label: string;
}

/**
 * M11 指南章节顺序：
 * 发布准备 → 注册实名 → API Token → CLI 安装 → 连接服务 → 准备发布 → 更新 →
 * 对话发布 → FAQ → 快捷入口。
 */
export const GUIDE_CHAPTERS: ReadonlyArray<GuideChapter> = [
  { anchor: "publish-via-cli", label: "发布准备" },
  { anchor: "cli-register", label: "注册实名" },
  { anchor: "cli-token", label: "API Token" },
  { anchor: "cli-install", label: "CLI 安装" },
  { anchor: "cli-login", label: "连接服务" },
  { anchor: "cli-publish", label: "准备发布" },
  { anchor: "cli-update", label: "更新" },
  { anchor: "publish-via-agent", label: "对话发布" },
  { anchor: "cli-faq", label: "FAQ" },
  { anchor: "quick-links", label: "快捷入口" },
];

/** 本指南范围内登记的主章节锚点。 */
export const GUIDE_IN_SCOPE_ANCHOR = "publish-via-cli" as const;

/** X01 排除模块对应锚点：评测、团队入驻、SkillPay 不在本指南复制。 */
export const EXCLUDED_GUIDE_ANCHORS = [
  "trace-evaluation",
  "team-register-manage",
  "skillpay-overview",
] as const;

export function isExcludedGuideAnchor(anchor: string): boolean {
  return EXCLUDED_GUIDE_ANCHORS.includes(
    anchor as (typeof EXCLUDED_GUIDE_ANCHORS)[number],
  );
}
