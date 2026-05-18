import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileCheck, Copy, Check } from "lucide-react";
import type { Project } from "@/data/types";
import { TEST_TEMPLATE } from "@/data/testTemplate";
import { toast } from "sonner";

function buildMarkdown(project: Project): string {
  const lines: string[] = [];
  lines.push(`# Relatório QA — ${project.nome}`);
  lines.push(``);
  lines.push(`**Data:** ${new Date().toLocaleString()}`);
  lines.push(`**Criado em:** ${new Date(project.dataCriacao).toLocaleString()}`);
  lines.push(``);

  const total = TEST_TEMPLATE.reduce((a, b) => a + b.items.length, 0);
  const done = Object.keys(project.results).length;
  const pass = Object.values(project.results).filter((s) => s === "pass").length;
  const fail = Object.values(project.results).filter((s) => s === "fail").length;
  const na = Object.values(project.results).filter((s) => s === "na").length;

  lines.push(`## Resumo`);
  lines.push(``);
  lines.push(`- Total: **${total}**`);
  lines.push(`- Concluídos: **${done}** (${Math.round((done / total) * 100)}%)`);
  lines.push(`- ✅ Pass: **${pass}**`);
  lines.push(`- ❌ Fail: **${fail}**`);
  lines.push(`- ⚪ N/A: **${na}**`);
  lines.push(``);

  for (const block of TEST_TEMPLATE) {
    lines.push(`## ${block.title}`);
    lines.push(``);
    lines.push(`| ID | Ação | Status | Observação |`);
    lines.push(`| --- | --- | --- | --- |`);
    for (const item of block.items) {
      const st = project.results[item.id] ?? "-";
      const note = (project.notes[item.id] ?? "").replace(/\n/g, " ").replace(/\|/g, "\\|");
      lines.push(`| ${item.id} | ${item.action} | ${st.toUpperCase()} | ${note || "—"} |`);
    }
    lines.push(``);
    const evidences = block.items.filter((i) => project.images[i.id]);
    if (evidences.length) {
      lines.push(`**Evidências:** ${evidences.map((i) => i.id).join(", ")}`);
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
            Finalizar Auditoria
          </h2>
          <p className="text-muted-foreground text-sm font-medium">
            Consolida observações e evidências em um relatório estruturado.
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
