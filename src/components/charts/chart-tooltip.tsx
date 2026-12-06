"use client";

import type { TooltipProps } from "recharts";
import { formatCurrency } from "@/lib/format";

export function TooltipBox({ title, children }: { title?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-w-[160px] rounded-lg border border-zinc-200 bg-white/95 px-3 py-2.5 text-xs shadow-pop backdrop-blur dark:border-zinc-700/80 dark:bg-zinc-900/95">
      {title !== undefined && <p className="mb-1.5 font-medium text-zinc-900 dark:text-zinc-100">{title}</p>}
      {children}
    </div>
  );
}

export function TooltipRow({ color, label, value, strong }: { color?: string; label: string; value: number; strong?: boolean }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      {color ? <span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: color }} /> : <span className="w-2" />}
      <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className={`num ml-auto pl-4 tabular-nums ${strong ? "font-semibold text-zinc-900 dark:text-white" : "font-medium text-zinc-700 dark:text-zinc-200"}`}>
        {formatCurrency(value)}
      </span>
    </div>
  );
}

export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
}: TooltipProps<number, string> & { labelFormatter?: (l: string) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <TooltipBox title={label !== undefined ? (labelFormatter ? labelFormatter(String(label)) : String(label)) : undefined}>
      {payload.map((p) => (
        <TooltipRow
          key={String(p.dataKey ?? p.name)}
          color={(p.payload as { fill?: string })?.fill ?? p.color}
          label={String(p.name)}
          value={Number(p.value)}
        />
      ))}
    </TooltipBox>
  );
}

export function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
      <span className="h-2 w-2 rounded-[3px]" style={{ background: color }} />
      {label}
    </span>
  );
}
