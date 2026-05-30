import { useEffect, useMemo, useState } from "react";
import { computeBlockScores } from "@/data/scoring";
import type { Project } from "@/data/types";

const SIZE = 320;
const CENTER = SIZE / 2;
const RADIUS = 120;
const RINGS = [25, 50, 75, 100];

function pointFor(value: number, index: number, total: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  const r = (value / 100) * RADIUS;
  return {
    x: CENTER + r * Math.cos(angle),
    y: CENTER + r * Math.sin(angle),
  };
}

export function WorkstreamRadar({ project }: { project: Project }) {
  const blocks = useMemo(() => computeBlockScores(project), [project]);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const total = blocks.length;
  if (total < 3) return null;

  const polygon = blocks
    .map((b, i) => {
      const v = b.totalWeight > 0 ? (animated ? b.score : 0) : 0;
      const p = pointFor(v, i, total);
      return `${p.x},${p.y}`;
    })
    .join(" ");

  const answeredCount = blocks.filter((b) => b.totalWeight > 0).length;
  const avg =
    answeredCount === 0
      ? 0
      : Math.round(
          blocks
            .filter((b) => b.totalWeight > 0)
            .reduce((a, b) => a + b.score, 0) / answeredCount,
        );

  return (
    <div className="max-w-5xl mx-auto mb-8 glass rounded-3xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Radar por Workstream
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Comparação do score de cada bloco · média{" "}
            <span className="font-mono font-bold text-foreground">{avg}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-8">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="w-full max-w-[320px] shrink-0"
          role="img"
          aria-label="Gráfico radar de scores por workstream"
        >
          {/* rings */}
          {RINGS.map((ring) => (
            <polygon
              key={ring}
              points={blocks
                .map((_, i) => {
                  const p = pointFor(ring, i, total);
                  return `${p.x},${p.y}`;
                })
                .join(" ")}
              fill="none"
              className="stroke-border"
              strokeWidth="1"
            />
          ))}

          {/* axes */}
          {blocks.map((_, i) => {
            const p = pointFor(100, i, total);
            return (
              <line
                key={i}
                x1={CENTER}
                y1={CENTER}
                x2={p.x}
                y2={p.y}
                className="stroke-border"
                strokeWidth="1"
              />
            );
          })}

          {/* data polygon */}
          <polygon
            points={polygon}
            className="fill-primary/20 stroke-primary transition-all duration-1000 ease-out"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* data points */}
          {blocks.map((b, i) => {
            if (b.totalWeight === 0) return null;
            const p = pointFor(animated ? b.score : 0, i, total);
            return (
              <circle
                key={b.id}
                cx={p.x}
                cy={p.y}
                r="3.5"
                className="fill-primary transition-all duration-1000 ease-out"
              />
            );
          })}
        </svg>

        <ul className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 min-w-0 w-full">
          {blocks.map((b, i) => (
            <li
              key={b.id}
              className="flex items-center gap-3 text-[11px] min-w-0"
            >
              <span className="w-5 shrink-0 font-mono font-black text-muted-foreground/60">
                {i + 1}
              </span>
              <span className="flex-1 truncate font-bold uppercase tracking-wider text-muted-foreground">
                {b.title}
              </span>
              <span
                className={`shrink-0 font-mono font-black ${
                  b.totalWeight > 0 ? "text-primary" : "text-muted-foreground/50"
                }`}
              >
                {b.totalWeight > 0 ? b.score : "—"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
