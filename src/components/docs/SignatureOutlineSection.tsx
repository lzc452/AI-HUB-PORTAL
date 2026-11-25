import { ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/common";
import { copy } from "@/apis/static-data";
import { DOC_SIGNATURE_FIELDS } from "@/pages/docs/verify-signature-outline";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * 文档签名轮廓预留区块（T-P3-029）。
 *
 * 仅渲染七字段白名单轮廓与受控空态：不取数、不发签名请求、不导入密钥材料；
 * 不固化示例哈希/签名/时间戳，不宣称验签通过。签名读取端点与公钥入口待后端
 * 契约落地后再接，本区块本轮不挂入任何页面。
 */
export default function SignatureOutlineSection() {
  return (
    <section className={cn(SECTION_CONTAINER, "py-12")}>
      <div className="mb-6 flex items-center gap-2.5">
        <span className="grid size-10 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
          <ShieldCheck size={18} />
        </span>
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-zinc-950">
            {copy.docs.signatureTitle}
          </h2>
          <p className="text-xs text-zinc-500">{copy.docs.signatureNote}</p>
        </div>
      </div>

      <EmptyState title={copy.docs.signatureEmpty} description="" />

      <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DOC_SIGNATURE_FIELDS.map((field) => (
          <div
            key={field.key}
            className="flex flex-col gap-1 rounded-2xl border border-zinc-900/10 bg-white p-4"
          >
            <dt className="text-xs font-mono text-zinc-500">{field.key}</dt>
            <dd className="text-sm font-medium text-zinc-900">{field.label}</dd>
            <dd className="text-xs leading-relaxed text-zinc-500">{field.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
