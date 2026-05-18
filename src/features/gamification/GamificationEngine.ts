import type {
  Achievement,
  AchievementDef,
  AchievementId,
  Project,
} from "@/data/types";
import { totalItems } from "@/data/testTemplate";

export const ACHIEVEMENTS: Record<AchievementId, AchievementDef> = {
  first_blood: {
    id: "first_blood",
    title: "Primeiro Sangue",
    description: "Completou seu primeiro item de teste",
    xp: 50,
    icon: "Droplet",
  },
  bug_hunter: {
    id: "bug_hunter",
    title: "Bug Hunter",
    description: "Registrou 5 falhas documentadas",
    xp: 150,
    icon: "Bug",
  },
  halfway: {
    id: "halfway",
    title: "Metade do Caminho",
    description: "Atingiu 50% de progresso em um projeto",
    xp: 100,
    icon: "Flag",
  },
  auditor_master: {
    id: "auditor_master",
    title: "Auditor Master",
    description: "Concluiu 100% de um projeto",
    xp: 500,
    icon: "Crown",
  },
};

export function projectProgress(p: Project): number {
  const total = totalItems();
  if (total === 0) return 0;
  return Object.keys(p.results).length / total;
}

export function projectFailsWithNotes(p: Project): number {
  return Object.entries(p.results).filter(
    ([id, st]) => st === "fail" && (p.notes[id] ?? "").trim().length > 0,
  ).length;
}

export function evaluate(
  prevProjects: Project[],
  nextProjects: Project[],
  alreadyUnlocked: Achievement[],
): Achievement[] {
  const unlockedSet = new Set(
    alreadyUnlocked.map((a) => `${a.id}:${a.projectId ?? ""}`),
  );
  const newOnes: Achievement[] = [];
  const now = new Date().toISOString();

  const totalDoneNext = nextProjects.reduce(
    (a, p) => a + Object.keys(p.results).length,
    0,
  );
  const totalDonePrev = prevProjects.reduce(
    (a, p) => a + Object.keys(p.results).length,
    0,
  );

  // first_blood (global, once)
  if (totalDonePrev === 0 && totalDoneNext > 0) {
    const key = `first_blood:`;
    if (!unlockedSet.has(key)) {
      newOnes.push({ id: "first_blood", unlockedAt: now });
      unlockedSet.add(key);
    }
  }

  for (const p of nextProjects) {
    const key = (id: AchievementId) => `${id}:${p.id}`;
    const prev = prevProjects.find((x) => x.id === p.id);

    // bug_hunter (per project)
    if (
      !unlockedSet.has(key("bug_hunter")) &&
      projectFailsWithNotes(p) >= 5
    ) {
      newOnes.push({
        id: "bug_hunter",
        unlockedAt: now,
        projectId: p.id,
      });
      unlockedSet.add(key("bug_hunter"));
    }

    const progress = projectProgress(p);
    const prevProgress = prev ? projectProgress(prev) : 0;

    if (
      !unlockedSet.has(key("halfway")) &&
      progress >= 0.5 &&
      prevProgress < 0.5
    ) {
      newOnes.push({ id: "halfway", unlockedAt: now, projectId: p.id });
      unlockedSet.add(key("halfway"));
    }

    if (
      !unlockedSet.has(key("auditor_master")) &&
      progress >= 1 &&
      prevProgress < 1
    ) {
      newOnes.push({
        id: "auditor_master",
        unlockedAt: now,
        projectId: p.id,
      });
      unlockedSet.add(key("auditor_master"));
    }
  }

  return newOnes;
}

export function xpFor(achievements: Achievement[]): number {
  return achievements.reduce((a, x) => a + ACHIEVEMENTS[x.id].xp, 0);
}
