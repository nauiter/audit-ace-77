import { useAppState } from "@/context/AppStateContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Trophy, Sparkles } from "lucide-react";
import { ACHIEVEMENTS } from "./GamificationEngine";

export function TrophyShelf() {
  const { state, totalXp } = useAppState();
  const unlockedIds = new Set(state.achievements.map((a) => `${a.id}:${a.projectId ?? ""}`));

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 rounded-xl font-black uppercase tracking-widest text-[10px]">
          <Trophy className="w-3.5 h-3.5 text-amber-500" />
          {totalXp} XP
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 font-black uppercase tracking-tighter italic">
            <Sparkles className="w-5 h-5 text-primary" /> Estante de Troféus
          </SheetTitle>
        </SheetHeader>
        <div className="mt-2 mb-6 px-4 py-5 rounded-2xl bg-primary/10 border border-primary/20">
          <p className="text-[10px] font-black uppercase tracking-widest text-primary">Total XP</p>
          <p className="text-4xl font-black font-mono mt-1">{totalXp}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {state.achievements.length} conquista(s) desbloqueada(s)
          </p>
        </div>
        <div className="space-y-3 overflow-y-auto pr-1 scrollbar-hide flex-1">
          {Object.values(ACHIEVEMENTS).map((def) => {
            const got = Array.from(unlockedIds).some((k) => k.startsWith(def.id + ":"));
            const count = state.achievements.filter((a) => a.id === def.id).length;
            return (
              <div
                key={def.id}
                className={`p-4 rounded-2xl border transition-all ${got ? "border-primary/40 bg-primary/5" : "border-border bg-muted/40 opacity-60"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black uppercase tracking-tight text-sm">{def.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{def.description}</p>
                  </div>
                  <span className="text-[10px] font-black px-2 py-1 rounded-md bg-background border">
                    +{def.xp} XP
                  </span>
                </div>
                {count > 1 && (
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary mt-2">
                    Desbloqueado {count}x
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
