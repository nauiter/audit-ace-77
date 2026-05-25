import type { Severity } from "@/data/types";
import { SEVERITY_LABEL } from "@/data/scoring";
import { cn } from "@/lib/utils";

const styles: Record<Severity, string> = {
  low: "bg-muted text-muted-foreground border-transparent",
  medium: "bg-primary/10 text-primary border-primary/20",
  high: "bg-warning/15 text-warning border-warning/30",
  critical: "bg-destructive/15 text-destructive border-destructive/30",
};

export function SeverityBadge({
  severity,
  className,
}: {
  severity: Severity;
  className?: string;
}) {
  return (
    <span
      title={`Severidade ${SEVERITY_LABEL[severity]}`}
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full border text-[9px] font-black uppercase tracking-[0.18em]",
        styles[severity],
        className,
      )}
    >
      ● {SEVERITY_LABEL[severity]}
    </span>
  );
}
