"use client";

import { Sparkline } from "@/components/charts/sparkline";
import { useChartTheme } from "@/components/charts/theme";
import { DeltaBadge } from "@/components/ui/card";

export function KpiCard({
  label,
  value,
  delta,
  invert,
  deltaUnit,
  trend,
  color,
  percent,
  loading,
  footnote = "vs. mês anterior",
}: {
  label: string;
  value: React.ReactNode;
  delta?: number | null;
  invert?: boolean;
  deltaUnit?: string;
  trend?: { month: string; value: number }[];
  color: string;
  percent?: boolean;
  loading?: boolean;
  footnote?: string;
}) {
  const t = useChartTheme();
  return (
    <div className="card flex flex-col p-5">
      <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      {loading ? (
        <div className="skeleton mt-2.5 h-7 w-32" />
      ) : (
        <div className="mt-1.5 text-2xl font-semibold tracking-tight">{value}</div>
      )}
      <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        {loading ? <div className="skeleton h-4 w-24" /> : <>{delta !== undefined && <DeltaBadge value={delta} invert={invert} unit={deltaUnit} />} {footnote}</>}
      </div>
      <div className="-mx-1 mt-auto h-12 pt-3">
        {!loading && trend && trend.length > 1 && <Sparkline data={trend} color={color} percent={percent} ring={t.surface} />}
      </div>
    </div>
  );
}
