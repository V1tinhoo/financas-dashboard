"use client";

import { Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { formatCompact, formatMonth } from "@/lib/format";
import type { MonthlyPoint } from "@/lib/types";
import { TooltipBox, TooltipRow } from "./chart-tooltip";
import { useChartTheme } from "./theme";

function BalanceTooltip({ active, payload, label, colors }: TooltipProps<number, string> & { colors: { income: string; expense: string; balance: string } }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as MonthlyPoint;
  return (
    <TooltipBox title={formatMonth(String(label))}>
      <TooltipRow color={p.balance >= 0 ? colors.income : colors.expense} label="Resultado do mês" value={p.balance} />
      <TooltipRow color={colors.balance} label="Saldo acumulado" value={p.cumulative} strong />
    </TooltipBox>
  );
}

/** Resultado mensal (barras) e saldo acumulado (linha), no mesmo eixo em R$. */
export function BalanceChart({ data }: { data: MonthlyPoint[] }) {
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="bal-line" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.series.balance} stopOpacity={0.18} />
            <stop offset="100%" stopColor={t.series.balance} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={t.grid} vertical={false} />
        <XAxis dataKey="month" tickFormatter={formatMonth} stroke={t.axis} fontSize={12} tickLine={false} axisLine={false} dy={6} />
        <YAxis tickFormatter={formatCompact} stroke={t.axis} fontSize={12} tickLine={false} axisLine={false} width={64} />
        <ReferenceLine y={0} stroke={t.axis} strokeOpacity={0.5} />
        <Tooltip content={<BalanceTooltip colors={t.series} />} cursor={{ fill: t.cursor, radius: 6 }} />
        <Bar dataKey="balance" name="Resultado do mês" radius={[4, 4, 0, 0]} maxBarSize={28}>
          {data.map((d) => (
            <Cell key={d.month} fill={d.balance >= 0 ? t.series.income : t.series.expense} />
          ))}
        </Bar>
        <Line type="monotone" dataKey="cumulative" name="Saldo acumulado" stroke={t.series.balance} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: t.surface }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
