import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileCheck, Copy, Check } from "lucide-react";
import type { Project } from "@/data/types";
import { TEST_TEMPLATE } from "@/data/testTemplate";
import {
  computeScore,
  computeBlockScores,
  computeMaturity,
  bandFor,
  SEVERITY_LABEL,
} from "@/data/scoring";
import { toast } from "sonner";

function buildMarkdown(project: Project): string {
  const lines: string[] = [];
  const scoring = computeScore(project);
  const band = bandFor(scoring.score);
  const maturity = computeMaturity(project);
  const blocks = computeBlockScores(project);

  const total = TEST_TEMPLATE.reduce((a, b) => a + b.items.length, 0);
  const done = Object.keys(project.results).length;
  const pass = Object.values(project.results).filter((s) => s === "pass").length;
  const fail = Object.values(project.results).filter((s) => s === "fail").length;
  const na = Object.values(project.results).filter((s) => s === "na").length;

  // Header executivo
  lines.push(`# Relatório Executivo de QA — ${project.nome}`);
  lines.push(``);
  lines.push(`> **Score Ponderado:** \`${scoring.score}/100\` · **${band.label}**`);
  lines.push(`> **Nível de Maturidade:** \`${maturity.label}\``);
  lines.push(`> _${maturity.description}_`);
  lines.push(``);
  lines.push(`**Gerado em:** ${new Date().toLocaleString()}  `);
  lines.push(`**Projeto criado em:** ${new Date(project.dataCriacao).toLocaleString()}`);
  lines.push(``);
  lines.push(`---`);
  lines.push(``);

  // Sumário executivo
  lines.push(`## 1. Sumário Executivo`);
  lines.push(``);
  lines.push(`| Métrica | Valor |`);
  lines.push(`| --- | --- |`);
  lines.push(`| Score Ponderado | **${scoring.score}%** (${band.label}) |`);
  lines.push(`| Nível de Maturidade | **${maturity.label}** |`);
  lines.push(`| Cobertura | ${scoring.coverage}% (${done}/${total} itens) |`);
  lines.push(`| Peso Aprovado | ${scoring.passWeight} / ${scoring.totalWeight} |`);
  lines.push(`| ✅ Pass | ${pass} |`);
  lines.push(`| ❌ Fail | ${fail} |`);
  lines.push(`| ⚪ N/A | ${na} |`);
  lines.push(``);

  // Score por workstream
  lines.push(`## 2. Score por Workstream`);
  lines.push(``);
  lines.push(`| Workstream | Score | Falhas | Cobertura |`);
  lines.push(`| --- | --- | --- | --- |`);
  for (const b of blocks) {
    const cov = `${b.totalWeight > 0 ? "respondido" : "—"}`;
    void cov;
    const scoreCell = b.totalWeight === 0 ? "—" : `${b.score}%`;
    lines.push(`| ${b.title} | ${scoreCell} | ${b.failCount} | ${b.passWeight}/${b.totalWeight} |`);
  }
  lines.push(``);

  // Itens críticos / falhas de alta severidade
  const criticalFails: Array<{ id: string; action: string; severity: string; note: string; recommendation?: string; block: string }> = [];
  for (const block of TEST_TEMPLATE) {
    for (const item of block.items) {
      const st = project.results[item.id];
      const sev = item.severity ?? "medium";
      if (st === "fail" && (sev === "critical" || sev === "high")) {
        criticalFails.push({
          id: item.id,
          action: item.action,
          severity: SEVERITY_LABEL[sev],
          note: project.notes[item.id] ?? "",
          recommendation: item.recommendation,
          block: block.title,
        });
      }
    }
  }

  lines.push(`## 3. Itens Críticos & Alto Risco`);
  lines.push(``);
  if (criticalFails.length === 0) {
    lines.push(`_Nenhuma falha crítica ou de alta severidade registrada._`);
  } else {
    for (const c of criticalFails) {
      lines.push(`### ⚠️ \`${c.id}\` — ${c.action}`);
      lines.push(``);
      lines.push(`- **Severidade:** ${c.severity}`);
      lines.push(`- **Workstream:** ${c.block}`);
      if (c.note) lines.push(`- **Observação:** ${c.note.replace(/\n/g, " ")}`);
      if (c.recommendation) lines.push(`- **Recomendação:** ${c.recommendation}`);
      lines.push(``);
    }
  }
  lines.push(``);

  // Detalhamento completo
  lines.push(`## 4. Detalhamento por Workstream`);
  lines.push(``);
  for (const block of TEST_TEMPLATE) {
    const bs = blocks.find((b) => b.id === block.id);
    lines.push(`### ${block.title}${bs && bs.totalWeight > 0 ? ` — ${bs.score}%` : ""}`);
    lines.push(``);
    lines.push(`| ID | Ação | Severidade | Status | Observação |`);
    lines.push(`| --- | --- | --- | --- | --- |`);
    for (const item of block.items) {
      const st = project.results[item.id] ?? "-";
      const sev = SEVERITY_LABEL[item.severity ?? "medium"];
      const note = (project.notes[item.id] ?? "").replace(/\n/g, " ").replace(/\|/g, "\\|");
      lines.push(`| ${item.id} | ${item.action} | ${sev} | ${st.toUpperCase()} | ${note || "—"} |`);
    }
    lines.push(``);
    const evidences = block.items.filter((i) => project.images[i.id]);
    if (evidences.length) {
      lines.push(`**Evidências anexadas:** ${evidences.map((i) => i.id).join(", ")}`);
      lines.push(``);
    }
  }

  return lines.join("\n");
}

export function ReportGenerator({ project }: { project: Project }) {
  const [md, setMd] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function generate() {
    setMd(buildMarkdown(project));
    setTimeout(() => {
      document.getElementById("report-output")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }

  async function copy() {
    if (!md) return;
    await navigator.clipboard.writeText(md);
    setCopied(true);
    toast.success("Relatório copiado");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <section className="max-w-5xl mx-auto pt-16">
      <div className="glass p-10 rounded-[2.5rem] border-primary/20 bg-gradient-to-br from-primary/5 to-transparent flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-2xl font-black mb-2 uppercase italic tracking-tighter">
            Relatório Executivo
          </h2>
          <p className="text-muted-foreground text-sm font-medium">
            Consolida score ponderado, maturidade, itens críticos e detalhamento por workstream.
          </p>
        </div>
        <Button
          size="lg"
          onClick={generate}
          className="gap-3 px-12 py-6 rounded-2xl text-sm font-black uppercase tracking-widest shadow-2xl shadow-primary/30"
        >
          Gerar Relatório <FileCheck className="w-5 h-5" />
        </Button>
      </div>

      {md && (
        <div id="report-output" className="mt-10 glass p-10 rounded-[2rem]">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-xl text-primary uppercase tracking-widest italic">
              Protocolo MD
            </h3>
            <Button onClick={copy} className="gap-2 rounded-xl font-black text-[10px] uppercase tracking-widest">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copiado" : "Copiar"}
            </Button>
          </div>
          <pre className="text-[11px] font-mono overflow-x-auto bg-muted/50 p-8 rounded-2xl whitespace-pre-wrap border leading-relaxed">
            {md}
          </pre>
        </div>
      )}
    </section>
  );
}
