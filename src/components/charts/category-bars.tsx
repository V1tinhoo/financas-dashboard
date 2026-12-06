"use client";

import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact } from "@/lib/format";
import type { CategoryTotal } from "@/lib/types";
import { ChartTooltip } from "./chart-tooltip";
import { useChartTheme } from "./theme";

export function CategoryBars({ data }: { data: CategoryTotal[] }) {
  const t = useChartTheme();
  const rows = data.map((d) => ({ ...d, fill: t.category(d.category) }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid stroke={t.grid} horizontal={false} />
        <XAxis type="number" tickFormatter={formatCompact} stroke={t.axis} fontSize={12} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="category" stroke={t.axis} fontSize={12} tickLine={false} axisLine={false} width={96} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: t.cursor }} />
        <Bar dataKey="total" name="Total" radius={[0, 4, 4, 0]} maxBarSize={18}>
          {rows.map((d) => <Cell key={d.category} fill={d.fill} />)}
          <LabelList dataKey="total" position="right" formatter={(v: number) => formatCompact(v)} fill={t.axis} fontSize={11} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
