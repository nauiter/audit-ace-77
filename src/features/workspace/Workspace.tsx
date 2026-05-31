import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAppState } from "@/context/AppStateContext";
import { TEST_TEMPLATE } from "@/data/testTemplate";
import { computeScore, computeMaturity } from "@/data/scoring";
import { TestItemCard } from "./TestItemCard";
import { ReportGenerator } from "./ReportGenerator";
import { ScoreVisuals } from "./ScoreVisuals";
import { ProblemHeatmap } from "./ProblemHeatmap";
import { WorkstreamRadar } from "./WorkstreamRadar";
import { RegressionTimeline } from "./RegressionTimeline";
import { ActionPlan } from "./ActionPlan";
import { ThemeToggle } from "@/features/project-hub/ThemeToggle";
import { TrophyShelf } from "@/features/gamification/TrophyShelf";
import { ScoreBadge } from "@/components/ScoreBadge";
import { MaturityBadge } from "@/components/MaturityBadge";
import { FooterNauiterMaster } from "@/components/FooterNauiterMaster";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  ArrowLeft,
  Download,
  Menu,
} from "lucide-react";
import { downloadJson } from "@/data/storage";
import type { Project } from "@/data/types";

function Sidebar({
  project,
  activeId,
  onPick,
}: {
  project: Project;
  activeId: number;
  onPick: (id: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2 p-4 h-full">
      <h3 className="text-[10px] font-black text-muted-foreground uppercase mb-4 px-3 tracking-[0.25em]">
        Workstreams
      </h3>
      <div className="space-y-1">
        {TEST_TEMPLATE.map((block) => {
          const done = block.items.filter((i) => project.results[i.id]).length;
          const active = block.id === activeId;
          return (
            <button
              key={block.id}
              onClick={() => onPick(block.id)}
              className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all group text-left font-bold text-[11px] uppercase tracking-widest ${
                active
                  ? "bg-primary/10 text-foreground border-l-4 border-primary"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <span className="group-hover:translate-x-1 transition-transform">
                {block.title}
              </span>
              <span
                className={`text-[9px] font-black px-2.5 py-1 rounded-lg transition-all ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground"
                }`}
              >
                {done}/{block.items.length}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Workspace({ project }: { project: Project }) {
  const { state } = useAppState();
  void state;
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<number>(TEST_TEMPLATE[0]?.id ?? 1);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeBlock = useMemo(
    () => TEST_TEMPLATE.find((b) => b.id === activeId) ?? TEST_TEMPLATE[0],
    [activeId],
  );

  const total = TEST_TEMPLATE.reduce((a, b) => a + b.items.length, 0);
  const done = Object.keys(project.results).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const pass = Object.values(project.results).filter((s) => s === "pass").length;
  const fail = Object.values(project.results).filter((s) => s === "fail").length;
  const scoring = useMemo(() => computeScore(project), [project]);
  const maturity = useMemo(() => computeMaturity(project), [project]);

  const blockDone = activeBlock.items.filter((i) => project.results[i.id]).length;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass sticky top-0 z-50 px-4 md:px-6 py-4 flex justify-between items-center border-b gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-xl lg:hidden" aria-label="Abrir menu de workstreams">
                <Menu className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-80">
              <Sidebar
                project={project}
                activeId={activeId}
                onPick={(id) => {
                  setActiveId(id);
                  setMobileOpen(false);
                }}
              />
            </SheetContent>
          </Sheet>
          <button
            type="button"
            aria-label="Voltar ao hub de projetos"
            onClick={() => navigate({ to: "/" })}
            className="p-2.5 rounded-xl bg-muted hover:bg-accent transition-all"
            title="Hub"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <Link to="/" className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest hover:text-primary">
              Hub →
            </Link>
            <h1 className="text-base md:text-lg font-black leading-tight uppercase tracking-tighter truncate italic">
              <span className="sr-only">QA Workspace — </span>{project.nome}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:block mr-1">
            <ScoreBadge score={scoring.score} />
          </div>
          <div className="text-right hidden md:block mr-2">
            <p className="text-[9px] text-muted-foreground uppercase tracking-[0.2em] font-bold">
              Progresso
            </p>
            <div className="w-32 h-1.5 bg-muted rounded-full mt-1 overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 rounded-xl text-[10px] font-bold uppercase tracking-widest"
            onClick={() =>
              downloadJson(project, `${project.nome.replace(/\s+/g, "-")}.json`)
            }
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exportar</span>
          </Button>
          <TrophyShelf />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <nav className="w-72 glass border-r hidden lg:flex flex-col overflow-y-auto scrollbar-hide">
          <Sidebar project={project} activeId={activeId} onPick={setActiveId} />
        </nav>

        <main className="flex-1 overflow-y-auto p-6 md:p-10 pb-40">
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <StatCard label="Total Cases" value={total} />
            <StatCard label="Pass" value={pass} accent="success" />
            <StatCard label="Fail" value={fail} accent="destructive" />
            <StatCard label="Score Ponderado" value={`${scoring.score}%`} accent="primary" />
          </section>

          <div className="max-w-5xl mx-auto -mt-4 mb-8 glass rounded-3xl p-6 flex flex-col gap-5">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Score Ponderado por Severidade
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Peso aprovado <span className="font-mono font-bold text-foreground">{scoring.passWeight}</span> de <span className="font-mono font-bold text-foreground">{scoring.totalWeight}</span> respondido · cobertura {scoring.coverage}%
              </p>
            </div>
            <ScoreVisuals project={project} score={scoring.score} />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-5 border-t">
              <div className="flex-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                  Nível de Maturidade
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-md">
                  {maturity.description}
                </p>
              </div>
              <MaturityBadge maturity={maturity} size="lg" />
            </div>
          </div>

          <ProblemHeatmap project={project} />

          <WorkstreamRadar project={project} />

          <RegressionTimeline project={project} />

          <ActionPlan project={project} />





          <section className="max-w-5xl mx-auto space-y-8">
            <div className="flex items-end justify-between border-b pb-6">
              <div>
                <span className="text-primary font-black text-[10px] uppercase tracking-[0.3em]">
                  Bloco Ativo
                </span>
                <h2 className="text-4xl font-black mt-1 italic tracking-tighter">
                  {activeBlock.title}
                </h2>
              </div>
              <div className="text-[10px] font-black text-muted-foreground px-5 py-2 bg-muted rounded-full border uppercase tracking-widest">
                {blockDone} / {activeBlock.items.length}
              </div>
            </div>
            <div className="space-y-6">
              {activeBlock.items.map((item) => (
                <TestItemCard key={item.id} project={project} item={item} />
              ))}
            </div>
          </section>

          <ReportGenerator project={project} />
        </main>
      </div>
      <FooterNauiterMaster />
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number | string;
  accent?: "success" | "destructive" | "primary";
}) {
  const border =
    accent === "success"
      ? "border-l-4 border-l-success"
      : accent === "destructive"
        ? "border-l-4 border-l-destructive"
        : accent === "primary"
          ? "border-l-4 border-l-primary"
          : "";
  const text =
    accent === "success"
      ? "text-success"
      : accent === "destructive"
        ? "text-destructive"
        : accent === "primary"
          ? "text-primary"
          : "";
  return (
    <div className={`glass p-6 rounded-3xl ${border}`}>
      <p className={`text-[10px] font-black uppercase tracking-widest ${text || "text-muted-foreground"}`}>
        {label}
      </p>
      <h2 className={`text-3xl font-black mt-1 font-mono ${text}`}>{value}</h2>
    </div>
  );
}
