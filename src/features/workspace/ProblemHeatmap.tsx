import { useMemo } from "react";
import { TEST_TEMPLATE } from "@/data/testTemplate";
import { SEVERITY_LABEL } from "@/data/scoring";
import type { Project, Severity } from "@/data/types";
import { cn } from "@/lib/utils";

const SEVERITIES: Severity[] = ["critical", "high", "medium", "low"];

const SEV_TONE: Record<Severity, { base: string; text: string }> = {
  critical: { base: "var(--destructive)", text: "text-destructive" },
  high: { base: "var(--warning)", text: "text-warning" },
  medium: { base: "var(--primary)", text: "text-primary" },
  low: { base: "var(--muted-foreground)", text: "text-muted-foreground" },
};

function intensity(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 0.35;
  if (count === 2) return 0.6;
  if (count === 3) return 0.8;
  return 1;
}

export function ProblemHeatmap({ project }: { project: Project }) {
  const { grid, totals, totalFails } = useMemo(() => {
    const grid = TEST_TEMPLATE.map((block) => {
      const counts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
      for (const item of block.items) {
        if (project.results[item.id] === "fail") {
          counts[item.severity ?? "medium"] += 1;
        }
      }
      const rowTotal = SEVERITIES.reduce((a, s) => a + counts[s], 0);
      return { id: block.id, title: block.title, counts, rowTotal };
    });
    const totals: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const row of grid) for (const s of SEVERITIES) totals[s] += row.counts[s];
    const totalFails = SEVERITIES.reduce((a, s) => a + totals[s], 0);
    return { grid, totals, totalFails };
  }, [project]);

  return (
    <div className="max-w-5xl mx-auto mb-8 glass rounded-3xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Heatmap de Problemas
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Falhas por workstream e severidade ·{" "}
            <span className="font-mono font-bold text-foreground">{totalFails}</span> no total
          </p>
        </div>
      </div>

      {totalFails === 0 ? (
        <div className="py-10 text-center text-sm text-muted-foreground">
          Nenhuma falha registrada. 🎉
        </div>
      ) : (
        <div className="overflow-x-auto scrollbar-hide">
          <div className="min-w-[520px]">
            <div className="grid grid-cols-[minmax(150px,1.5fr)_repeat(4,minmax(56px,1fr))_minmax(56px,0.8fr)] gap-1.5 items-center">
              <div />
              {SEVERITIES.map((s) => (
                <div
                  key={s}
                  className={cn(
                    "text-center text-[9px] font-black uppercase tracking-widest pb-2",
                    SEV_TONE[s].text,
                  )}
                >
                  {SEVERITY_LABEL[s]}
                </div>
              ))}
              <div className="text-center text-[9px] font-black uppercase tracking-widest pb-2 text-muted-foreground">
                Total
              </div>

              {grid.map((row) => (
                <div key={row.id} className="contents">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground truncate pr-2">
                    {row.title}
                  </div>
                  {SEVERITIES.map((s) => {
                    const count = row.counts[s];
                    const op = intensity(count);
                    return (
                      <div
                        key={s}
                        className="aspect-[2/1] rounded-lg flex items-center justify-center border border-border/40 transition-all"
                        style={{
                          backgroundColor:
                            count > 0
                              ? `color-mix(in oklab, ${SEV_TONE[s].base} ${op * 100}%, transparent)`
                              : "transparent",
                        }}
                        title={`${row.title} · ${SEVERITY_LABEL[s]}: ${count} falha(s)`}
                      >
                        <span
                          className={cn(
                            "font-mono text-xs font-black",
                            count > 0 ? (op > 0.55 ? "text-background" : "text-foreground") : "text-muted-foreground/30",
                          )}
                        >
                          {count > 0 ? count : "·"}
                        </span>
                      </div>
                    );
                  })}
                  <div className="text-center font-mono text-xs font-black text-foreground">
                    {row.rowTotal > 0 ? row.rowTotal : <span className="text-muted-foreground/30">·</span>}
                  </div>
                </div>
              ))}

              <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground pt-2">
                Total
              </div>
              {SEVERITIES.map((s) => (
                <div key={s} className={cn("text-center font-mono text-xs font-black pt-2", SEV_TONE[s].text)}>
                  {totals[s] > 0 ? totals[s] : <span className="text-muted-foreground/30">·</span>}
                </div>
              ))}
              <div className="text-center font-mono text-xs font-black pt-2 text-foreground">{totalFails}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
