import { bandFor } from "@/data/scoring";
import { cn } from "@/lib/utils";

const tones = {
  success: { text: "text-success", bg: "bg-success/10", border: "border-success/30", bar: "bg-success" },
  primary: { text: "text-primary", bg: "bg-primary/10", border: "border-primary/30", bar: "bg-primary" },
  warning: { text: "text-warning", bg: "bg-warning/10", border: "border-warning/30", bar: "bg-warning" },
  destructive: { text: "text-destructive", bg: "bg-destructive/10", border: "border-destructive/30", bar: "bg-destructive" },
} as const;

export function ScoreBadge({
  score,
  size = "md",
  showBar = false,
  className,
}: {
  score: number;
  size?: "sm" | "md" | "lg";
  showBar?: boolean;
  className?: string;
}) {
  const band = bandFor(score);
  const t = tones[band.tone];
  const sizing =
    size === "lg"
      ? "px-4 py-2 text-xs"
      : size === "sm"
        ? "px-2 py-0.5 text-[9px]"
        : "px-3 py-1 text-[10px]";

  return (
    <div className={cn("inline-flex flex-col gap-1.5", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border font-black uppercase tracking-[0.2em]",
          sizing,
          t.text,
          t.bg,
          t.border,
        )}
      >
        <span className="font-mono">{score}</span>
        <span className="opacity-60">·</span>
        <span>{band.label}</span>
      </span>
      {showBar && (
        <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
          <div className={cn("h-full transition-all duration-700", t.bar)} style={{ width: `${score}%` }} />
        </div>
      )}
    </div>
  );
}
