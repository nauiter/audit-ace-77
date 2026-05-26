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

export interface BlockScore {
  id: number;
  title: string;
  score: number;
  passWeight: number;
  totalWeight: number;
  failCount: number;
  total: number;
}

export function computeBlockScores(project: Project): BlockScore[] {
  return TEST_TEMPLATE.map((block) => {
    let passW = 0;
    let totalW = 0;
    let failCount = 0;
    for (const item of block.items) {
      const w = itemWeight(item);
      const st = project.results[item.id];
      if (!st || st === "na") continue;
      totalW += w;
      if (st === "pass") passW += w;
      if (st === "fail") failCount += 1;
    }
    const score = totalW === 0 ? 0 : Math.round((passW / totalW) * 100);
    return {
      id: block.id,
      title: block.title,
      score,
      passWeight: passW,
      totalWeight: totalW,
      failCount,
      total: block.items.length,
    };
  });
}

export type MaturityLevel = {
  key: "mvp" | "startup" | "scale" | "enterprise";
  label: string;
  description: string;
  tone: "destructive" | "warning" | "primary" | "success";
};

export function computeMaturity(project: Project): MaturityLevel {
  const { score, coverage } = computeScore(project);

  // Conta itens críticos não resolvidos (fail ou pendente em items de severidade critical)
  let criticalTotal = 0;
  let criticalResolved = 0;
  for (const block of TEST_TEMPLATE) {
    for (const item of block.items) {
      if ((item.severity ?? "medium") !== "critical") continue;
      criticalTotal += 1;
      if (project.results[item.id] === "pass") criticalResolved += 1;
    }
  }
  const criticalOk = criticalTotal === 0 ? 1 : criticalResolved / criticalTotal;

  if (coverage >= 80 && score >= 90 && criticalOk === 1) {
    return {
      key: "enterprise",
      label: "Enterprise Ready",
      description: "Pronto para clientes corporativos. Cobertura alta e zero pendência crítica.",
      tone: "success",
    };
  }
  if (coverage >= 60 && score >= 75 && criticalOk >= 0.8) {
    return {
      key: "scale",
      label: "Scale Ready",
      description: "Preparado para crescer. Resolva os críticos restantes para liberar Enterprise.",
      tone: "primary",
    };
  }
  if (coverage >= 40 && score >= 60) {
    return {
      key: "startup",
      label: "Startup Ready",
      description: "Sólido para early adopters. Aumente cobertura e blinde os pontos críticos.",
      tone: "warning",
    };
  }
  return {
    key: "mvp",
    label: "MVP",
    description: "Protótipo em validação. Foque em fechar os itens críticos primeiro.",
    tone: "destructive",
  };
}

