import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import type { AppState, Project, Status } from "@/data/types";
import { defaultState, loadState, saveState } from "@/data/storage";
import { TEST_TEMPLATE } from "@/data/testTemplate";
import {
  ACHIEVEMENTS,
  evaluate,
  xpFor,
} from "@/features/gamification/GamificationEngine";

type Action =
  | { type: "HYDRATE"; state: AppState }
  | { type: "SET_THEME"; theme: "dark" | "light" }
  | { type: "CREATE_PROJECT"; nome: string }
  | { type: "DELETE_PROJECT"; id: string }
  | { type: "SET_RESULT"; projectId: string; itemId: string; status: Status }
  | { type: "SET_NOTE"; projectId: string; itemId: string; note: string }
  | { type: "SET_IMAGE"; projectId: string; itemId: string; image: string }
  | { type: "REMOVE_IMAGE"; projectId: string; itemId: string }
  | { type: "REPLACE_ALL"; state: AppState }
  | { type: "RESET" };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "HYDRATE":
    case "REPLACE_ALL":
      return action.state;
    case "RESET":
      return { ...defaultState, theme: state.theme };
    case "SET_THEME":
      return { ...state, theme: action.theme };
    case "CREATE_PROJECT": {
      const p: Project = {
        id:
          (globalThis.crypto?.randomUUID?.() ??
            Math.random().toString(36).slice(2)) + "",
        nome: action.nome,
        dataCriacao: new Date().toISOString(),
        results: {},
        notes: {},
        images: {},
      };
      return { ...state, projects: [p, ...state.projects] };
    }
    case "DELETE_PROJECT":
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.id),
      };
    case "SET_RESULT":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.projectId
            ? {
                ...p,
                results: { ...p.results, [action.itemId]: action.status },
              }
            : p,
        ),
      };
    case "SET_NOTE":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.projectId
            ? { ...p, notes: { ...p.notes, [action.itemId]: action.note } }
            : p,
        ),
      };
    case "SET_IMAGE":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.projectId
            ? { ...p, images: { ...p.images, [action.itemId]: action.image } }
            : p,
        ),
      };
    case "REMOVE_IMAGE":
      return {
        ...state,
        projects: state.projects.map((p) => {
          if (p.id !== action.projectId) return p;
          const next = { ...p.images };
          delete next[action.itemId];
          return { ...p, images: next };
        }),
      };
    default:
      return state;
  }
}

interface Ctx {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  totalXp: number;
  getProject: (id: string) => Project | undefined;
}

const AppStateContext = createContext<Ctx | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, defaultState);
  const hydrated = useRef(false);
  const prevProjects = useRef<Project[]>([]);

  // hydrate from localStorage
  useEffect(() => {
    const loaded = loadState();
    dispatch({ type: "HYDRATE", state: loaded });
    prevProjects.current = loaded.projects;
    hydrated.current = true;
    // apply theme
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", loaded.theme === "dark");
    }
  }, []);

  // persist + theme + gamification
  useEffect(() => {
    if (!hydrated.current) return;
    saveState(state);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", state.theme === "dark");
    }
    const fresh = evaluate(
      prevProjects.current,
      state.projects,
      state.achievements,
    );
    prevProjects.current = state.projects;
    if (fresh.length > 0) {
      // commit achievements immediately (mutation outside reducer is fine because we re-trigger)
      const next = [...state.achievements, ...fresh];
      const nextState: AppState = { ...state, achievements: next };
      saveState(nextState);
      // schedule a state replace via microtask
      queueMicrotask(() =>
        dispatch({ type: "REPLACE_ALL", state: nextState }),
      );
      fresh.forEach((a, i) => {
        const def = ACHIEVEMENTS[a.id];
        setTimeout(() => {
          toast.success(`🏆 ${def.title}`, {
            description: `${def.description} · +${def.xp} XP`,
          });
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.7 },
          });
        }, i * 400);
      });
    }
  }, [state]);

  const totalXp = useMemo(() => xpFor(state.achievements), [state.achievements]);

  const getProject = useCallback(
    (id: string) => state.projects.find((p) => p.id === id),
    [state.projects],
  );

  const value = useMemo(
    () => ({ state, dispatch, totalXp, getProject }),
    [state, totalXp, getProject],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}

export { TEST_TEMPLATE };
