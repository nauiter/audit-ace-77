import { useEffect, useState } from "react";
import { bandFor, computeBlockScores } from "@/data/scoring";
import type { Project } from "@/data/types";
import { cn } from "@/lib/utils";

const TONE = {
  success: { stroke: "stroke-success", text: "text-success", bar: "bg-success" },
  primary: { stroke: "stroke-primary", text: "text-primary", bar: "bg-primary" },
  warning: { stroke: "stroke-warning", text: "text-warning", bar: "bg-warning" },
  destructive: { stroke: "stroke-destructive", text: "text-destructive", bar: "bg-destructive" },
} as const;

function ScoreRing({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => setAnimated(score));
    return () => cancelAnimationFrame(t);
  }, [score]);

  const band = bandFor(score);
  const tone = TONE[band.tone];
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (animated / 100) * circ;

  return (
    <div className="relative flex items-center justify-center w-36 h-36 shrink-0">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          className="stroke-muted"
        />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className={cn(tone.stroke, "transition-[stroke-dashoffset] duration-1000 ease-out")}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-4xl font-black font-mono leading-none", tone.text)}>
          {score}
        </span>
        <span className={cn("text-[9px] font-black uppercase tracking-[0.2em] mt-1", tone.text)}>
          {band.label}
        </span>
      </div>
    </div>
  );
}

export function ScoreVisuals({ project, score }: { project: Project; score: number }) {
  const blocks = computeBlockScores(project);

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <ScoreRing score={score} />

      <div className="flex-1 space-y-3 min-w-0">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Score por Workstream
        </p>
        <div className="space-y-2.5">
          {blocks.map((b) => {
            const answered = b.totalWeight > 0;
            const tone = answered ? TONE[bandFor(b.score).tone] : null;
            return (
              <div key={b.id} className="flex items-center gap-3">
                <span className="w-40 shrink-0 truncate text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {b.title}
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                  {answered && (
                    <div
                      className={cn("h-full rounded-full transition-all duration-1000 ease-out", tone!.bar)}
                      style={{ width: `${b.score}%` }}
                    />
                  )}
                </div>
                <span
                  className={cn(
                    "w-10 shrink-0 text-right font-mono text-[11px] font-black",
                    answered ? tone!.text : "text-muted-foreground/50",
                  )}
                >
                  {answered ? `${b.score}` : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
