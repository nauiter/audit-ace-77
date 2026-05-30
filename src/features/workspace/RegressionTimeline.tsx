import { useMemo } from "react";
import { useAppState } from "@/context/AppStateContext";
import { computeScore } from "@/data/scoring";
import { Button } from "@/components/ui/button";
import { CameraIcon, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import type { Project } from "@/data/types";

const W = 720;
const H = 200;
const PAD = { top: 20, right: 16, bottom: 28, left: 36 };

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RegressionTimeline({ project }: { project: Project }) {
  const { dispatch } = useAppState();
  const current = useMemo(() => computeScore(project), [project]);

  const snapshots = useMemo(
    () =>
      [...(project.snapshots ?? [])].sort(
        (a, b) => +new Date(a.date) - +new Date(b.date),
      ),
    [project.snapshots],
  );

  const handleSnapshot = () => {
    dispatch({
      type: "SAVE_SNAPSHOT",
      projectId: project.id,
      snapshot: {
        date: new Date().toISOString(),
        score: current.score,
        coverage: current.coverage,
      },
    });
    toast.success("📸 Snapshot salvo", {
      description: `Score ${current.score}% · cobertura ${current.coverage}%`,
    });
  };

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const xFor = (i: number) =>
    PAD.left +
    (snapshots.length <= 1 ? plotW / 2 : (i / (snapshots.length - 1)) * plotW);
  const yFor = (v: number) => PAD.top + plotH - (v / 100) * plotH;

  const scoreLine = snapshots
    .map((s, i) => `${xFor(i)},${yFor(s.score)}`)
    .join(" ");
  const covLine = snapshots
    .map((s, i) => `${xFor(i)},${yFor(s.coverage)}`)
    .join(" ");

  const last = snapshots[snapshots.length - 1];
  const prev = snapshots[snapshots.length - 2];
  const delta = last && prev ? last.score - prev.score : null;

  return (
    <div className="max-w-5xl mx-auto mb-8 glass rounded-3xl p-6">
      <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Timeline de Regressão
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Evolução do score ao longo dos snapshots
            {delta !== null && (
              <span
                className={`ml-2 font-mono font-black ${
                  delta > 0
                    ? "text-success"
                    : delta < 0
                      ? "text-destructive"
                      : "text-muted-foreground"
                }`}
              >
                {delta > 0 ? "▲" : delta < 0 ? "▼" : "■"} {Math.abs(delta)} pts
              </span>
            )}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSnapshot}
          className="gap-2 rounded-xl text-[10px] font-bold uppercase tracking-widest"
        >
          <CameraIcon className="w-3.5 h-3.5" />
          Salvar Snapshot
        </Button>
      </div>

      {snapshots.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-12 text-muted-foreground">
          <TrendingUp className="w-8 h-8 mb-3 opacity-40" />
          <p className="text-sm font-bold">Nenhum snapshot ainda</p>
          <p className="text-xs mt-1 max-w-xs">
            Salve um snapshot para começar a acompanhar a evolução do score deste
            projeto.
          </p>
        </div>
      ) : (
        <>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full"
            role="img"
            aria-label="Gráfico de evolução do score ao longo do tempo"
          >
            {/* gridlines */}
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line
                  x1={PAD.left}
                  y1={yFor(v)}
                  x2={W - PAD.right}
                  y2={yFor(v)}
                  className="stroke-border"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 8}
                  y={yFor(v) + 3}
                  textAnchor="end"
                  className="fill-muted-foreground text-[9px] font-mono"
                >
                  {v}
                </text>
              </g>
            ))}

            {/* coverage line */}
            {snapshots.length > 1 && (
              <polyline
                points={covLine}
                fill="none"
                className="stroke-muted-foreground/40"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            )}

            {/* score line */}
            {snapshots.length > 1 && (
              <polyline
                points={scoreLine}
                fill="none"
                className="stroke-primary"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}

            {/* points */}
            {snapshots.map((s, i) => (
              <g key={s.date}>
                <circle
                  cx={xFor(i)}
                  cy={yFor(s.coverage)}
                  r="2.5"
                  className="fill-muted-foreground/50"
                />
                <circle
                  cx={xFor(i)}
                  cy={yFor(s.score)}
                  r="4"
                  className="fill-primary"
                />
              </g>
            ))}
          </svg>

          <div className="flex items-center gap-5 mt-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-primary rounded-full" /> Score
            </span>
            <span className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-muted-foreground/40 rounded-full border-dashed" />{" "}
              Cobertura
            </span>
            <span className="ml-auto font-mono normal-case tracking-normal">
              {snapshots.length} snapshot{snapshots.length > 1 ? "s" : ""}
            </span>
          </div>

          <p className="text-[10px] text-muted-foreground mt-2 font-mono">
            Último: {last && fmtDate(last.date)}
          </p>
        </>
      )}
    </div>
  );
}
