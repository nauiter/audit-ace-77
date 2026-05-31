import { useMemo, useState } from "react";
import { TEST_TEMPLATE } from "@/data/testTemplate";
import {
  SEVERITY_LABEL,
  SEVERITY_WEIGHT,
  itemWeight,
} from "@/data/scoring";
import type { Project, Severity } from "@/data/types";
import { cn } from "@/lib/utils";
import { ClipboardCheck, ChevronDown, AlertTriangle, ListChecks } from "lucide-react";

interface ActionRow {
  id: string;
  blockTitle: string;
  action: string;
  criteria: string;
  severity: Severity;
  weight: number;
  recommendation?: string;
  note?: string;
}

const SEV_TONE: Record<Severity, { dot: string; text: string; chip: string }> = {
  critical: {
    dot: "bg-destructive",
    text: "text-destructive",
    chip: "bg-destructive/10 text-destructive border-destructive/30",
  },
  high: {
    dot: "bg-warning",
    text: "text-warning",
    chip: "bg-warning/10 text-warning border-warning/30",
  },
  medium: {
    dot: "bg-primary",
    text: "text-primary",
    chip: "bg-primary/10 text-primary border-primary/30",
  },
  low: {
    dot: "bg-muted-foreground",
    text: "text-muted-foreground",
    chip: "bg-muted text-muted-foreground border-border",
  },
};

export function ActionPlan({ project }: { project: Project }) {
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo<ActionRow[]>(() => {
    const out: ActionRow[] = [];
    for (const block of TEST_TEMPLATE) {
      for (const item of block.items) {
        if (project.results[item.id] !== "fail") continue;
        const severity = item.severity ?? "medium";
        out.push({
          id: item.id,
          blockTitle: block.title,
          action: item.action,
          criteria: item.criteria,
          severity,
          weight: itemWeight(item),
          recommendation: item.recommendation,
          note: project.notes[item.id]?.trim() || undefined,
        });
      }
    }
    return out.sort((a, b) => b.weight - a.weight);
  }, [project]);

  const totalImpact = rows.reduce((a, r) => a + r.weight, 0);

  return (
    <div className="max-w-5xl mx-auto mb-8 glass rounded-3xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <ListChecks className="w-3.5 h-3.5 text-primary" /> Plano de Ação Priorizado
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {rows.length === 0
              ? "Sem pendências de correção."
              : `${rows.length} falha(s) ordenadas por impacto · peso total `}
            {rows.length > 0 && (
              <span className="font-mono font-bold text-foreground">{totalImpact}</span>
            )}
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
          <ClipboardCheck className="w-7 h-7 text-success" />
          Nenhuma correção pendente. 🎉
        </div>
      ) : (
        <ol className="space-y-2">
          {rows.map((row, idx) => {
            const isOpen = open === row.id;
            const tone = SEV_TONE[row.severity];
            return (
              <li
                key={row.id}
                className="rounded-2xl border border-border bg-muted/30 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : row.id)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/50 transition-colors"
                >
                  <span className="font-mono text-[11px] font-black text-muted-foreground w-6 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className={cn("w-2 h-2 rounded-full shrink-0", tone.dot)} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-bold truncate">
                      {row.action}
                    </span>
                    <span className="block text-[10px] uppercase tracking-widest text-muted-foreground truncate">
                      {row.blockTitle} · {row.id}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-[9px] font-black px-2 py-1 rounded-md border uppercase tracking-widest shrink-0 hidden sm:inline",
                      tone.chip,
                    )}
                  >
                    {SEVERITY_LABEL[row.severity]}
                  </span>
                  <span className="font-mono text-[10px] font-black text-muted-foreground shrink-0 w-8 text-right">
                    ×{SEVERITY_WEIGHT[row.severity]}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-muted-foreground shrink-0 transition-transform",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border/60">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">
                        Critério esperado
                      </p>
                      <p className="text-xs text-foreground leading-relaxed">
                        {row.criteria}
                      </p>
                    </div>
                    {row.recommendation && (
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-1">
                          Recomendação
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {row.recommendation}
                        </p>
                      </div>
                    )}
                    {row.note && (
                      <div className="flex gap-2 rounded-xl bg-warning/5 border border-warning/20 p-3">
                        <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-warning mb-0.5">
                            Nota do auditor
                          </p>
                          <p className="text-xs text-foreground leading-relaxed">
                            {row.note}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
