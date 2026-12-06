"use client";

import { useId } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis, type TooltipProps } from "recharts";
import { formatCurrency, formatMonth, formatPercent } from "@/lib/format";

function SparkTooltip({ active, payload, percent }: TooltipProps<number, string> & { percent?: boolean }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as { month: string; value: number };
  return (
    <div className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] shadow-pop dark:border-zinc-700 dark:bg-zinc-900">
      <span className="text-zinc-500">{formatMonth(p.month)}</span>{" "}
      <span className="num font-semibold">{percent ? formatPercent(p.value) : formatCurrency(p.value)}</span>
    </div>
  );
}

export function Sparkline({
  data,
  color,
  percent,
  ring = "#fff",
}: {
  data: { month: string; value: number }[];
  color: string;
  percent?: boolean;
  ring?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 2, left: 2, bottom: 2 }}>
        <defs>
          <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <YAxis hide domain={[(min: number) => min - Math.abs(min) * 0.08, (max: number) => max + Math.abs(max) * 0.04]} />
        <Tooltip content={<SparkTooltip percent={percent} />} cursor={{ stroke: color, strokeOpacity: 0.3 }} allowEscapeViewBox={{ x: true, y: true }} />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#spark-${id})`}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: ring }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
