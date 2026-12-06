"use client";

import { ArrowRight, Inbox, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CashflowChart } from "@/components/charts/cashflow-chart";
import { LegendDot } from "@/components/charts/chart-tooltip";
import { CategoryDonut } from "@/components/charts/category-donut";
import { Sparkline } from "@/components/charts/sparkline";
import { useChartTheme } from "@/components/charts/theme";
import { KpiCard } from "@/components/kpi-card";
import { Money } from "@/components/money";
import { TransactionDialog } from "@/components/transaction-dialog";
import { Amount, CategoryIcon } from "@/components/transaction-row";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, DeltaBadge, EmptyState, PageHeader } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { useUser } from "@/hooks/use-auth";
import { useSummary, useTransactions } from "@/hooks/use-finance";
import { formatDate, formatMonth, formatPercent } from "@/lib/format";
import type { MonthlyPoint } from "@/lib/types";

const PERIODS = [
  { value: 3, label: "3M" },
  { value: 6, label: "6M" },
  { value: 12, label: "12M" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

function change(cur?: number, prev?: number) {
  if (cur === undefined || prev === undefined || prev === 0) return null;
  return (cur - prev) / Math.abs(prev);
}

const rate = (m: MonthlyPoint) => (m.income ? m.balance / m.income : 0);

export function DashboardView() {
  const [months, setMonths] = useState(6);
  const [dialog, setDialog] = useState(false);
  const { data: user } = useUser();
  const summary = useSummary(months);
  const recent = useTransactions();
  const t = useChartTheme();
  const s = summary.data;
  const loading = summary.isPending;

  const cur = s?.monthly.at(-1);
  const prev = s?.monthly.at(-2);
  const trends = useMemo(() => {
    const m = s?.monthly ?? [];
    return {
      cumulative: m.map((p) => ({ month: p.month, value: p.cumulative })),
      income: m.map((p) => ({ month: p.month, value: p.income })),
      expense: m.map((p) => ({ month: p.month, value: p.expense })),
      rate: m.map((p) => ({ month: p.month, value: rate(p) })),
    };
  }, [s]);
  const spentShare = s && s.income ? Math.min(1, s.expense / s.income) : 0;
  const today = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}${user ? `, ${user.name.split(" ")[0]}` : ""}`}
        description={<span suppressHydrationWarning>{today.charAt(0).toUpperCase() + today.slice(1)} · resumo dos últimos {months} meses</span>}
        actions={
          <>
            <Segmented value={months} onChange={setMonths} options={PERIODS} label="Período" />
            <Button onClick={() => setDialog(true)}>
              <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Nova transação</span>
            </Button>
          </>
        }
      />

      {summary.isError && (
        <Card className="p-5 text-sm text-rose-600">Não foi possível carregar o resumo: {summary.error.message}</Card>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr]">
        {/* Destaque: saldo do período */}
        <div className="card relative overflow-hidden p-5 sm:col-span-2 xl:col-span-1">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">Saldo do período</p>
              {loading ? <div className="skeleton mt-2 h-10 w-48" /> : <Money value={s!.balance} className="mt-1 block text-[34px] font-semibold leading-tight tracking-tight" />}
              <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                {cur && (
                  <>
                    <DeltaBadge value={change(cur.balance, prev?.balance)} /> resultado de {formatMonth(cur.month)}: <Money value={cur.balance} sign className="font-medium text-zinc-700 dark:text-zinc-200" />
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="relative -mx-1 mt-3 h-16">
            {!loading && <Sparkline data={trends.cumulative} color={t.series.balance} ring={t.surface} />}
          </div>
          <div className="relative mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Gasto {formatPercent(spentShare)} do que entrou</span>
              <span>Poupado {formatPercent(1 - spentShare)}</span>
            </div>
            <div className="mt-2 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
              <div className="rounded-l-full transition-all" style={{ width: `${spentShare * 100}%`, background: t.series.expense }} />
              <div className="flex-1 rounded-r-full" style={{ background: t.series.income }} />
            </div>
          </div>
        </div>

        <KpiCard label="Receitas" value={<Money value={s?.income ?? 0} />} delta={change(cur?.income, prev?.income)} trend={trends.income} color={t.series.income} loading={loading} />
        <KpiCard label="Despesas" value={<Money value={s?.expense ?? 0} />} delta={change(cur?.expense, prev?.expense)} invert trend={trends.expense} color={t.series.expense} loading={loading} />
        <KpiCard
          label="Taxa de poupança"
          value={<span className="num">{formatPercent(s?.savingsRate ?? 0)}</span>}
          delta={cur && prev ? rate(cur) - rate(prev) : null}
          deltaUnit="p.p."
          trend={trends.rate}
          percent
          color={t.series.balance}
          loading={loading}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Fluxo de caixa"
            description="Receitas e despesas por mês"
            action={
              <div className="flex items-center gap-4">
                <LegendDot color={t.series.income} label="Receitas" />
                <LegendDot color={t.series.expense} label="Despesas" />
              </div>
            }
          />
          <div className="h-[300px] px-3 pb-4 pt-4 sm:px-5">
            {loading ? <div className="skeleton h-full" /> : <CashflowChart data={s!.monthly} />}
          </div>
        </Card>
        <Card>
          <CardHeader title="Despesas por categoria" description={`Últimos ${months} meses`} />
          <div className="p-5">
            {loading ? (
              <div className="skeleton mx-auto h-44 w-44 rounded-full" />
            ) : s!.expensesByCategory.length ? (
              <CategoryDonut data={s!.expensesByCategory} />
            ) : (
              <EmptyState icon={<Inbox className="h-4 w-4" />}>Sem despesas no período.</EmptyState>
            )}
          </div>
        </Card>
      </section>

      <Card>
        <CardHeader
          title="Transações recentes"
          description="Últimos lançamentos registrados"
          action={
            <Link href="/transacoes" className="group inline-flex items-center gap-1 text-[13px] font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
              Ver todas <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          }
        />
        <div className="mt-3">
          {recent.isPending ? (
            <div className="space-y-3 p-5 pt-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-10" />)}</div>
          ) : recent.data?.length ? (
            <ul className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-800/70 dark:border-zinc-800/70">
              {recent.data.slice(0, 6).map((tx) => (
                <li key={tx.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-5 py-3 sm:grid-cols-[auto_1fr_160px_120px_auto]">
                  <CategoryIcon category={tx.category} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{tx.description}</p>
                    <p className="text-xs text-zinc-500 sm:hidden">{tx.category} · {formatDate(tx.date)}</p>
                  </div>
                  <span className="hidden text-[13px] text-zinc-500 dark:text-zinc-400 sm:block">{tx.category}</span>
                  <span className="num hidden text-[13px] text-zinc-500 dark:text-zinc-400 sm:block">{formatDate(tx.date)}</span>
                  <Amount tx={tx} className="text-right text-sm" />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<Inbox className="h-4 w-4" />}>Nenhuma transação ainda. Adicione a primeira!</EmptyState>
          )}
        </div>
      </Card>

      <TransactionDialog open={dialog} onClose={() => setDialog(false)} />
    </div>
  );
}
