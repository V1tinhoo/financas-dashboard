"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Money } from "@/components/money";
import { formatPercent } from "@/lib/format";
import type { CategoryTotal } from "@/lib/types";
import { ChartTooltip } from "./chart-tooltip";
import { useChartTheme } from "./theme";

export function CategoryDonut({ data }: { data: CategoryTotal[] }) {
  const t = useChartTheme();
  const total = data.reduce((s, d) => s + d.total, 0);
  const rows = data.map((d) => ({ ...d, fill: t.category(d.category) }));

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
      <div className="relative mx-auto h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="total" nameKey="category" innerRadius="72%" outerRadius="100%" paddingAngle={1.5} cornerRadius={3} stroke={t.surface} strokeWidth={2} startAngle={90} endAngle={-270}>
              {rows.map((d) => <Cell key={d.category} fill={d.fill} />)}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] text-zinc-500">Total gasto</span>
          <Money value={total} className="text-base font-semibold" />
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-3 text-[13px]">
        {rows.slice(0, 6).map((d) => {
          const share = total ? d.total / total : 0;
          return (
            <li key={d.category}>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: d.fill }} />
                <span className="truncate text-zinc-700 dark:text-zinc-300">{d.category}</span>
                <span className="num ml-auto text-xs text-zinc-400">{formatPercent(share)}</span>
                <Money value={d.total} className="w-24 text-right font-medium" />
              </div>
              <div className="ml-4 mt-1.5 h-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div className="h-full rounded-full" style={{ width: `${share * 100}%`, background: d.fill }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
