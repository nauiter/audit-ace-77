import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAppState } from "@/context/AppStateContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "./ThemeToggle";
import { TrophyShelf } from "@/features/gamification/TrophyShelf";
import { StatsPanel } from "./StatsPanel";
import { FooterNauiterMaster } from "@/components/FooterNauiterMaster";
import {
  Plus,
  FolderKanban,
  Trash2,
  Download,
  Upload,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { totalItems } from "@/data/testTemplate";
import { computeScore } from "@/data/scoring";
import { ScoreBadge } from "@/components/ScoreBadge";
import {
  downloadJson,
  readJsonFile,
} from "@/data/storage";
import type { AppState } from "@/data/types";
import { toast } from "sonner";

export function ProjectHub() {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");

  const total = totalItems();

  function createProject() {
    const trimmed = nome.trim();
    if (!trimmed) return;
    dispatch({ type: "CREATE_PROJECT", nome: trimmed });
    setNome("");
    setOpen(false);
    toast.success("Projeto criado");
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await readJsonFile<AppState>(file);
      if (!data || !Array.isArray(data.projects)) throw new Error("inválido");
      dispatch({ type: "REPLACE_ALL", state: { ...data, theme: state.theme } });
      toast.success("Backup importado");
    } catch {
      toast.error("Arquivo inválido");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center font-black text-xl text-primary-foreground">
            AV
          </div>
          <div>
            <h1 className="text-lg font-black leading-tight uppercase tracking-tighter">
              QA Master<span className="sr-only"> — Strategic Quality Control</span>
            </h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
              Strategic Quality Control
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 rounded-xl font-bold text-[10px] uppercase tracking-widest"
            onClick={() =>
              downloadJson(state, `qa-master-backup-${Date.now()}.json`)
            }
          >
            <Download className="w-3.5 h-3.5" /> Exportar Tudo
          </Button>
          <label className="cursor-pointer">
            <Button
              variant="outline"
              size="sm"
              asChild
              className="gap-2 rounded-xl font-bold text-[10px] uppercase tracking-widest"
            >
              <span>
                <Upload className="w-3.5 h-3.5" /> Importar
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleImport}
                />
              </span>
            </Button>
          </label>
          <TrophyShelf />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 px-6 md:px-10 py-12 max-w-6xl w-full mx-auto">
        <StatsPanel />

        <div className="flex items-end justify-between mb-10 border-b pb-6">
          <div>
            <span className="text-primary font-black text-[10px] uppercase tracking-[0.3em]">
              Project Hub
            </span>
            <h2 className="text-4xl md:text-5xl font-black mt-1 italic tracking-tighter">
              Auditorias
            </h2>
            <p className="text-sm text-muted-foreground mt-2 font-medium">
              {state.projects.length} projeto(s) · {state.achievements.length} conquista(s)
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20">
                <Plus className="w-4 h-4" /> Novo Projeto
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-black uppercase tracking-tighter italic">
                  Criar Projeto de Auditoria
                </DialogTitle>
              </DialogHeader>
              <div className="py-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  Nome do projeto
                </label>
                <Input
                  autoFocus
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && createProject()}
                  placeholder="Ex: Sprint 12 - Auth Refactor"
                  className="mt-2 h-12 rounded-xl"
                />
              </div>
              <DialogFooter>
                <Button onClick={createProject} className="rounded-xl font-black uppercase tracking-widest text-xs">
                  Criar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {state.projects.length === 0 ? (
          <div className="glass rounded-3xl p-16 text-center">
            <FolderKanban className="w-12 h-12 mx-auto text-muted-foreground/50" />
            <h3 className="mt-4 font-black text-xl uppercase italic tracking-tighter">
              Nenhum projeto ainda
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              Crie sua primeira auditoria para começar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {state.projects.map((p) => {
              const done = Object.keys(p.results).length;
              const pct = total === 0 ? 0 : Math.round((done / total) * 100);
              const pass = Object.values(p.results).filter((s) => s === "pass").length;
              const fail = Object.values(p.results).filter((s) => s === "fail").length;
              const scoring = computeScore(p);
              return (
                <div
                  key={p.id}
                  className="item-card rounded-3xl p-6 group cursor-pointer"
                  onClick={() => navigate({ to: "/projects/$projectId", params: { projectId: p.id } })}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black uppercase italic tracking-tight text-xl truncate">
                        {p.nome}
                      </h3>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(p.dataCriacao).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Excluir projeto ${p.nome}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Excluir "${p.nome}"?`)) {
                          dispatch({ type: "DELETE_PROJECT", id: p.id });
                          toast.success("Projeto excluído");
                        }
                      }}
                      className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-muted-foreground"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Score
                      </span>
                      <ScoreBadge score={scoring.score} size="sm" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-muted-foreground">Progresso</span>
                      <span className="font-mono">{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>

                  <div className="flex items-center justify-between mt-5 pt-5 border-t">
                    <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest">
                      <span className="text-success">{pass} Pass</span>
                      <span className="text-destructive">{fail} Fail</span>
                      <span className="text-muted-foreground">{total - done} Pendente</span>
                    </div>
                    <Link
                      to="/projects/$projectId"
                      params={{ projectId: p.id }}
                      className="flex items-center gap-1 text-primary font-black text-[10px] uppercase tracking-widest group-hover:translate-x-1 transition-transform"
                    >
                      Abrir <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <FooterNauiterMaster />
    </div>
  );
}
