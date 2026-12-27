import { CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react";

const KINDS = {
  info: { icon: Info, classes: "border-blue/25 bg-blue-lt text-blue-dk" },
  success: { icon: CircleCheck, classes: "border-green/25 bg-green-bg text-green" },
  warning: { icon: TriangleAlert, classes: "border-amber/25 bg-amber-bg text-amber" },
  error: { icon: OctagonAlert, classes: "border-red/25 bg-red-bg text-red" },
};

export function Alert({ kind = "info", title, action, children }) {
  const { icon: Icon, classes } = KINDS[kind];
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[var(--radius)] border px-4 py-3 ${classes}`}
    >
      <div className="flex min-w-0 flex-1 basis-60 items-start gap-3">
        <Icon size={18} className="mt-0.5 shrink-0" aria-hidden />
        <div className="min-w-0">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className="text-ink-2">{children}</div>}
        </div>
      </div>
      {action}
    </div>
  );
}
