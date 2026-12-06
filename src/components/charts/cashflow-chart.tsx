"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { formatCompact, formatMonth } from "@/lib/format";
import type { MonthlyPoint } from "@/lib/types";
import { TooltipBox, TooltipRow } from "./chart-tooltip";
import { useChartTheme } from "./theme";

function CashflowTooltip({ active, payload, label, colors }: TooltipProps<number, string> & { colors: { income: string; expense: string } }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as MonthlyPoint;
  return (
    <TooltipBox title={formatMonth(String(label))}>
      <TooltipRow color={colors.income} label="Receitas" value={p.income} />
      <TooltipRow color={colors.expense} label="Despesas" value={p.expense} />
      <div className="my-1.5 h-px bg-zinc-200 dark:bg-zinc-700/70" />
      <TooltipRow label="Resultado" value={p.balance} strong />
    </TooltipBox>
  );
}

/** Receitas x despesas lado a lado por mês (receita sempre à esquerda). */
export function CashflowChart({ data }: { data: MonthlyPoint[] }) {
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={2} barCategoryGap="28%">
        <CartesianGrid stroke={t.grid} vertical={false} />
        <XAxis dataKey="month" tickFormatter={formatMonth} stroke={t.axis} fontSize={12} tickLine={false} axisLine={false} dy={6} />
        <YAxis tickFormatter={formatCompact} stroke={t.axis} fontSize={12} tickLine={false} axisLine={false} width={64} />
        <Tooltip content={<CashflowTooltip colors={t.series} />} cursor={{ fill: t.cursor, radius: 6 }} />
        <Bar dataKey="income" name="Receitas" fill={t.series.income} radius={[4, 4, 0, 0]} maxBarSize={28} />
        <Bar dataKey="expense" name="Despesas" fill={t.series.expense} radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
