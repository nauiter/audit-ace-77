import type { Project, Severity, TestItem } from "./types";
import { TEST_TEMPLATE } from "./testTemplate";

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  low: 1,
  medium: 3,
  high: 5,
  critical: 10,
};

export const SEVERITY_LABEL: Record<Severity, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  critical: "Crítica",
};

export function itemWeight(item: TestItem): number {
  return SEVERITY_WEIGHT[item.severity ?? "medium"];
}

export type ScoreBand = {
  label: string;
  tone: "success" | "primary" | "warning" | "destructive";
};

export function bandFor(score: number): ScoreBand {
  if (score >= 90) return { label: "Excelente", tone: "success" };
  if (score >= 70) return { label: "Bom", tone: "primary" };
  if (score >= 50) return { label: "Atenção", tone: "warning" };
  return { label: "Crítico", tone: "destructive" };
}

export interface WeightedScore {
  score: number; // 0-100 weighted pass rate (excludes N/A and pendentes)
  passWeight: number;
  failWeight: number;
  totalWeight: number; // weight of all answered pass+fail
  templateWeight: number; // total weight of all items
  coverage: number; // % of items answered (pass+fail+na)
}

export function computeScore(project: Project): WeightedScore {
  let passWeight = 0;
  let failWeight = 0;
  let answered = 0;
  let templateWeight = 0;
  let totalItems = 0;

  for (const block of TEST_TEMPLATE) {
    for (const item of block.items) {
      const w = itemWeight(item);
      templateWeight += w;
      totalItems += 1;
      const st = project.results[item.id];
      if (!st) continue;
      answered += 1;
      if (st === "pass") passWeight += w;
      else if (st === "fail") failWeight += w;
    }
  }

  const totalWeight = passWeight + failWeight;
  const score = totalWeight === 0 ? 0 : Math.round((passWeight / totalWeight) * 100);
  const coverage = totalItems === 0 ? 0 : Math.round((answered / totalItems) * 100);

  return { score, passWeight, failWeight, totalWeight, templateWeight, coverage };
}
