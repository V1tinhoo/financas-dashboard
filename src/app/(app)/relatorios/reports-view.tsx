"use client";

import { Inbox } from "lucide-react";
import { useState } from "react";
import { BalanceChart } from "@/components/charts/balance-chart";
import { CategoryBars } from "@/components/charts/category-bars";
import { LegendDot } from "@/components/charts/chart-tooltip";
import { useChartTheme } from "@/components/charts/theme";
import { Money } from "@/components/money";
import { Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { useSummary } from "@/hooks/use-finance";
import { cn } from "@/lib/cn";
import { formatMonth, formatPercent } from "@/lib/format";

const PERIODS = [
  { value: 3, label: "3M" },
  { value: 6, label: "6M" },
  { value: 12, label: "12M" },
];

export function ReportsView() {
  const [months, setMonths] = useState(6);
  const { data: s, isPending, isError, error } = useSummary(months);
  const t = useChartTheme();

  if (isError) return <Card className="p-5 text-sm text-rose-600">Erro ao carregar relatórios: {error.message}</Card>;

  // Ignora meses sem lançamentos para não distorcer média, melhor e pior mês.
  const active = s?.monthly.filter((m) => m.income !== 0 || m.expense !== 0) ?? [];
  const avgExpense = active.length ? active.reduce((t, m) => t + m.expense, 0) / active.length : 0;
  const best = active.length ? active.reduce((a, b) => (b.balance > a.balance ? b : a)) : undefined;
  const worst = active.length ? active.reduce((a, b) => (b.balance < a.balance ? b : a)) : undefined;
  const barsHeight = (n: number) => Math.max(180, n * 44);

  const stats = [
    { label: "Gasto médio mensal", value: <Money value={avgExpense} />, hint: `${active.length} ${active.length === 1 ? "mês" : "meses"} com lançamentos` },
    { label: "Melhor mês", value: best ? <Money value={best.balance} sign /> : "—", hint: best ? formatMonth(best.month) : "" },
    { label: "Pior mês", value: worst ? <Money value={worst.balance} sign /> : "—", hint: worst ? formatMonth(worst.month) : "" },
    { label: "Taxa de poupança", value: <span className="num">{formatPercent(s?.savingsRate ?? 0)}</span>, hint: "Receitas não gastas" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Relatórios"
        description="Análise detalhada de receitas, despesas e evolução do saldo."
        actions={<Segmented value={months} onChange={setMonths} options={PERIODS} label="Período" />}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((k) => (
          <Card key={k.label} className="p-5">
            <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">{k.label}</p>
            {isPending ? <div className="skeleton mt-2 h-7 w-32" /> : <div className="mt-1.5 text-xl font-semibold tracking-tight">{k.value}</div>}
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{k.hint}</p>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader
          title="Evolução do saldo"
          description="Resultado de cada mês e saldo acumulado no período"
          action={
            <div className="flex flex-wrap items-center gap-4">
              <LegendDot color={t.series.income} label="Mês positivo" />
              <LegendDot color={t.series.expense} label="Mês negativo" />
              <LegendDot color={t.series.balance} label="Saldo acumulado" />
            </div>
          }
        />
        <div className="h-80 px-3 pb-4 pt-4 sm:px-5">{isPending ? <div className="skeleton h-full" /> : <BalanceChart data={s.monthly} />}</div>
      </Card>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Despesas por categoria" description={`Total gasto nos últimos ${months} meses`} />
          <div className="px-3 pb-4 pt-4 sm:px-5" style={{ height: barsHeight(s?.expensesByCategory.length ?? 4) }}>
            {isPending ? <div className="skeleton h-full" /> : s.expensesByCategory.length ? <CategoryBars data={s.expensesByCategory} /> : <EmptyState icon={<Inbox className="h-4 w-4" />}>Sem despesas.</EmptyState>}
          </div>
        </Card>
        <Card>
          <CardHeader title="Receitas por categoria" description={`Total recebido nos últimos ${months} meses`} />
          <div className="px-3 pb-4 pt-4 sm:px-5" style={{ height: barsHeight(s?.incomeByCategory.length ?? 4) }}>
            {isPending ? <div className="skeleton h-full" /> : s.incomeByCategory.length ? <CategoryBars data={s.incomeByCategory} /> : <EmptyState icon={<Inbox className="h-4 w-4" />}>Sem receitas.</EmptyState>}
          </div>
        </Card>
      </section>

      <Card className="overflow-hidden">
        <CardHeader title="Resumo mensal" description="Detalhamento mês a mês" />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-xs text-zinc-500 dark:text-zinc-400">
              <tr className="border-y border-zinc-100 dark:border-zinc-800/70">
                <th className="px-5 py-2.5 font-medium">Mês</th>
                <th className="px-5 py-2.5 text-right font-medium">Receitas</th>
                <th className="px-5 py-2.5 text-right font-medium">Despesas</th>
                <th className="px-5 py-2.5 text-right font-medium">Resultado</th>
                <th className="px-5 py-2.5 text-right font-medium">Poupança</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {isPending
                ? [...Array(4)].map((_, i) => (
                    <tr key={i}><td colSpan={5} className="px-5 py-3"><div className="skeleton h-5" /></td></tr>
                  ))
                : s.monthly.slice().reverse().map((m) => {
                    const empty = m.income === 0 && m.expense === 0;
                    return (
                      <tr key={m.month} className={cn("transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/30", empty && "text-zinc-400 dark:text-zinc-600")}>
                        <td className="px-5 py-3 font-medium capitalize">{formatMonth(m.month)}</td>
                        <td className="px-5 py-3 text-right"><Money value={m.income} /></td>
                        <td className="px-5 py-3 text-right"><Money value={m.expense} /></td>
                        <td className={cn("px-5 py-3 text-right font-semibold", !empty && (m.balance < 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"))}>
                          {empty ? "—" : <Money value={m.balance} sign />}
                        </td>
                        <td className="num px-5 py-3 text-right text-zinc-500">{m.income ? formatPercent(m.balance / m.income) : "—"}</td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
