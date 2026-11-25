/**
 * 发布表单客户端约束草案。
 *
 * 截图策略对齐 PLATFORM `upload-policy.ts` 的 screenshot kind：10 MB、
 * png/jpeg/webp，不接受 SVG；技能包文件约束来自目标发布轮廓对照，本机尚无
 * 技能文件上传通道，仅登记规则草案，不接入上传链路、不据此伪造上传结果。
 * 客户端预校验通过不代表服务端扫描或校验通过。
 */

export const SCREENSHOT_UPLOAD_POLICY = {
  maxSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
} as const;

/** 目标轮廓中的技能包约束；当前非 App 上传步骤仍为占位，未接线。 */
export const SKILL_BUNDLE_POLICY = {
  requiredEntry: "SKILL.md",
  maxFiles: 200,
  maxTotalBytes: 10 * 1024 * 1024,
} as const;

/** 上传方式轮廓：本地上传已接入；GitHub 导入分支未走查，标记为未就绪。 */
export const PUBLISH_UPLOAD_SOURCES = [
  { key: "local", label: "本地上传", ready: true },
  { key: "github", label: "从 GitHub 导入", ready: false },
] as const;

export interface ScreenshotFileInput {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

/**
 * 截图客户端预校验。返回字段级错误文案；null 表示通过本地预校验。
 * 不发起上传会话，也不替代服务端 MIME/魔数/ClamAV 扫描。
 */
export function validateScreenshotUpload(file: ScreenshotFileInput): string | null {
  if (!Number.isSafeInteger(file.sizeBytes) || file.sizeBytes <= 0) return "截图文件大小无效";
  if (file.sizeBytes > SCREENSHOT_UPLOAD_POLICY.maxSizeBytes) return "截图单张不超过 10 MB";
  if (!SCREENSHOT_UPLOAD_POLICY.allowedMimeTypes.includes(file.mimeType as never)) {
    return "截图仅支持 PNG、JPEG 或 WebP 格式";
  }
  return null;
}
