import type { MaturityLevel } from "@/data/scoring";
import { cn } from "@/lib/utils";

const TONE: Record<MaturityLevel["tone"], string> = {
  destructive: "bg-destructive/10 text-destructive border-destructive/30",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
  primary: "bg-primary/10 text-primary border-primary/30",
  success: "bg-success/10 text-success border-success/30",
};

export function MaturityBadge({
  maturity,
  size = "md",
}: {
  maturity: MaturityLevel;
  size?: "sm" | "md" | "lg";
}) {
  const padding = size === "lg" ? "px-5 py-3" : size === "sm" ? "px-3 py-1.5" : "px-4 py-2";
  const text = size === "lg" ? "text-xs" : "text-[10px]";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border font-black uppercase tracking-[0.2em]",
        padding,
        text,
        TONE[maturity.tone],
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {maturity.label}
    </span>
  );
}
