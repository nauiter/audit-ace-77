export type Status = "pass" | "fail" | "na";

export type Severity = "low" | "medium" | "high" | "critical";

export interface TestItem {
  id: string;
  action: string;
  criteria: string;
  severity?: Severity;
  recommendation?: string;
}

export interface TestBlock {
  id: number;
  title: string;
  items: TestItem[];
}

export interface Snapshot {
  date: string; // ISO
  score: number; // 0-100 weighted
  coverage: number; // 0-100
}

export interface Project {
  id: string;
  nome: string;
  dataCriacao: string;
  results: Record<string, Status>;
  notes: Record<string, string>;
  images: Record<string, string>;
  snapshots?: Snapshot[];
}

export type AchievementId =
  | "first_blood"
  | "bug_hunter"
  | "halfway"
  | "auditor_master";

export interface Achievement {
  id: AchievementId;
  unlockedAt: string;
  projectId?: string;
}

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  xp: number;
  icon: string;
}

export interface AppState {
  projects: Project[];
  achievements: Achievement[];
  xp: number;
  theme: "dark" | "light";
}
