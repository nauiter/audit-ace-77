import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { CheckCircle2, XCircle, Minus, Zap, FolderKanban } from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { totalItems } from "@/data/testTemplate";

const PASS_COLOR = "#22c55e";
const FAIL_COLOR = "#ef4444";
const NA_COLOR = "#94a3b8";

export function StatsPanel() {
  const { state, totalXp } = useAppState();

  const stats = useMemo(() => {
    const allResults = state.projects.flatMap((p) => Object.values(p.results));
    const pass = allResults.filter((s) => s === "pass").length;
    const fail = allResults.filter((s) => s === "fail").length;
    const na = allResults.filter((s) => s === "na").length;
    const total = allResults.length;
    const passRate = total > 0 ? Math.round((pass / total) * 100) : 0;
    return { pass, fail, na, total, passRate };
  }, [state.projects]);

  const template = totalItems();

  const barData = useMemo(
    () =>
      state.projects.map((p) => ({
        name: p.nome.length > 14 ? p.nome.slice(0, 14) + "…" : p.nome,
        Pass: Object.values(p.results).filter((s) => s === "pass").length,
        Fail: Object.values(p.results).filter((s) => s === "fail").length,
        NA: Object.values(p.results).filter((s) => s === "na").length,
      })),
    [state.projects],
  );

  const pieData = useMemo(
    () =>
      [
        { name: "Pass", value: stats.pass, color: PASS_COLOR },
        { name: "Fail", value: stats.fail, color: FAIL_COLOR },
        { name: "N/A", value: stats.na, color: NA_COLOR },
      ].filter((d) => d.value > 0),
    [stats],
  );

  if (state.projects.length === 0) return null;

  return (
    <section className="mb-10">
      <span className="text-primary font-black text-[10px] uppercase tracking-[0.3em]">
        Dashboard
      </span>
      <h2 className="text-2xl font-black italic tracking-tighter mt-1 mb-6">
        Estatísticas
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        <KpiCard
          icon={<FolderKanban className="w-4 h-4" />}
          label="Projetos"
          value={state.projects.length}
        />
        <KpiCard
          icon={<CheckCircle2 className="w-4 h-4" />}
          label="Auditados"
          value={`${stats.total} / ${state.projects.length * template}`}
        />
        <KpiCard
          icon={<XCircle className="w-4 h-4" />}
          label="Taxa Pass"
          value={`${stats.passRate}%`}
          accent
        />
        <KpiCard
          icon={<Zap className="w-4 h-4" />}
          label="XP Total"
          value={totalXp}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 glass rounded-3xl p-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-5">
            Comparativo por Projeto
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barGap={3} barCategoryGap="30%">
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fontWeight: 700 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  fontSize: 12,
                  fontWeight: 700,
                  border: "1px solid var(--color-border)",
                  background: "var(--color-card)",
                  color: "var(--color-foreground)",
                }}
                cursor={{ fill: "var(--color-muted)", opacity: 0.4 }}
              />
              <Bar dataKey="Pass" fill={PASS_COLOR} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Fail" fill={FAIL_COLOR} radius={[4, 4, 0, 0]} />
              <Bar dataKey="NA" fill={NA_COLOR} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-3xl p-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-5">
            Distribuição Global
          </p>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={48}
                  outerRadius={72}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Legend
                  iconSize={8}
                  iconType="circle"
                  formatter={(value) => (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {value}
                    </span>
                  )}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 700,
                    border: "1px solid var(--color-border)",
                    background: "var(--color-card)",
                    color: "var(--color-foreground)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Minus className="w-8 h-8 opacity-30" />
                <p className="text-xs font-bold uppercase tracking-widest">
                  Sem dados ainda
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent?: boolean;
}

function KpiCard({ icon, label, value, accent }: KpiCardProps) {
  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-3">
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <p className="text-2xl font-black font-mono mt-0.5 tracking-tighter">
          {value}
        </p>
      </div>
    </div>
  );
}
