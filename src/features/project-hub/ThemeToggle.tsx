import { useAppState } from "@/context/AppStateContext";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const { state, dispatch } = useAppState();
  const isDark = state.theme === "dark";
  return (
    <Button
      variant="outline"
      size="icon"
      className="rounded-xl"
      aria-label={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      onClick={() =>
        dispatch({ type: "SET_THEME", theme: isDark ? "light" : "dark" })
      }
      title="Alternar tema"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-500" />
      ) : (
        <Moon className="w-4 h-4 text-primary" />
      )}
    </Button>
  );
}
