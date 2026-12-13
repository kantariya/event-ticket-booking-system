import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flame,
  XCircle,
} from "lucide-react";

export type BadgeTone = "success" | "warning" | "error" | "neutral" | "accent";

export interface StatusBadgeProps {
  tone: BadgeTone;
  label: string;
  icon?: "confirmed" | "cancelled" | "available" | "fast" | "soldout" | "started";
}

const toneClasses: Record<BadgeTone, string> = {
  success: "bg-success/15 text-success border-success/30",
  warning: "bg-warning/15 text-warning border-warning/30",
  error: "bg-error/15 text-error border-error/30",
  neutral: "bg-zinc-800 text-text-secondary border-border-subtle",
  accent: "bg-accent/15 text-violet-300 border-accent/30",
};

function renderIcon(icon?: StatusBadgeProps["icon"]) {
  const cls = "h-3.5 w-3.5 shrink-0";
  switch (icon) {
    case "confirmed":
    case "available":
      return <CheckCircle2 className={cls} aria-hidden="true" />;
    case "cancelled":
    case "soldout":
      return <XCircle className={cls} aria-hidden="true" />;
    case "fast":
      return <Flame className={cls} aria-hidden="true" />;
    case "started":
      return <Clock className={cls} aria-hidden="true" />;
    default:
      return <AlertCircle className={cls} aria-hidden="true" />;
  }
}

export function StatusBadge({ tone, label, icon }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]}`}
    >
      {icon ? renderIcon(icon) : null}
      {label}
    </span>
  );
}
