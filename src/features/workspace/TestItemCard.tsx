import { useRef } from "react";
import { useAppState } from "@/context/AppStateContext";
import type { Project, TestItem } from "@/data/types";
import { readImageAsDataUrl } from "@/data/storage";
import { SeverityBadge } from "@/components/SeverityBadge";
import { Camera, Trash2, Lightbulb } from "lucide-react";
import { toast } from "sonner";

interface Props {
  project: Project;
  item: TestItem;
}

const STATUSES: { value: "pass" | "fail" | "na"; label: string; cls: string }[] = [
  { value: "pass", label: "Pass", cls: "data-[on=true]:bg-success data-[on=true]:text-white" },
  { value: "fail", label: "Fail", cls: "data-[on=true]:bg-destructive data-[on=true]:text-white" },
  { value: "na", label: "N/A", cls: "data-[on=true]:bg-muted-foreground data-[on=true]:text-background" },
];

export function TestItemCard({ project, item }: Props) {
  const { dispatch } = useAppState();
  const fileRef = useRef<HTMLInputElement>(null);
  const noteId = `note-${project.id}-${item.id}`;
  const status = project.results[item.id];
  const note = project.notes[item.id] ?? "";
  const image = project.images[item.id];

  async function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.warning("Imagem maior que 4MB — pode lentificar o app");
    }
    const dataUrl = await readImageAsDataUrl(file);
    dispatch({ type: "SET_IMAGE", projectId: project.id, itemId: item.id, image: dataUrl });
    e.target.value = "";
  }

  return (
    <div className="item-card p-8 rounded-[2rem] space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span className="text-[9px] font-black text-primary bg-primary/10 px-3 py-1 rounded-full tracking-widest uppercase">
              {item.id}
            </span>
            <h4 className="font-black text-xl tracking-tight italic uppercase">
              {item.action}
            </h4>
            <SeverityBadge severity={item.severity ?? "medium"} />
          </div>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed">
            {item.criteria}
          </p>
          {status === "fail" && item.recommendation && (
            <div className="mt-4 flex gap-3 p-4 rounded-2xl bg-destructive/5 border border-destructive/20">
              <Lightbulb className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-destructive mb-1">
                  Recomendação
                </p>
                <p className="text-xs text-foreground/80 leading-relaxed">
                  {item.recommendation}
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="flex bg-muted p-1.5 rounded-2xl border self-start">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              data-on={status === s.value}
              onClick={() =>
                dispatch({
                  type: "SET_RESULT",
                  projectId: project.id,
                  itemId: item.id,
                  status: s.value,
                })
              }
              className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all text-muted-foreground hover:text-foreground ${s.cls}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
        <div className="space-y-3">
          <label htmlFor={noteId} className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-1">
            Observações / Logs
          </label>
          <textarea
            id={noteId}
            value={note}
            onChange={(e) =>
              dispatch({
                type: "SET_NOTE",
                projectId: project.id,
                itemId: item.id,
                note: e.target.value,
              })
            }
            placeholder="Descreva o erro ou log do console..."
            className="w-full h-32 bg-muted/40 rounded-2xl p-4 text-xs border border-transparent focus:border-primary focus:bg-background transition-all focus:outline-none resize-none"
          />
        </div>
        <div className="space-y-3">
          <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-1">
            Evidência Snapshot
          </label>
          <div className="relative group h-32 flex items-center justify-center border-2 border-dashed rounded-2xl bg-muted/40 overflow-hidden hover:border-primary/40 transition-all">
            {image ? (
              <>
                <img src={image} alt={`Evidência do caso de teste ${item.id}: ${item.action}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  aria-label="Remover imagem de evidência"
                  onClick={() =>
                    dispatch({
                      type: "REMOVE_IMAGE",
                      projectId: project.id,
                      itemId: item.id,
                    })
                  }
                  className="absolute inset-0 bg-destructive/80 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center gap-2 group/btn"
              >
                <div className="p-2.5 rounded-full bg-card border group-hover/btn:bg-primary group-hover/btn:text-primary-foreground transition-all">
                  <Camera className="w-5 h-5" />
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                  Upload Imagem
                </span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onImage}
                />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
