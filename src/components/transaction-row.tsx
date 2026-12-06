"use client";

import { useChartTheme } from "@/components/charts/theme";
import { Money } from "@/components/money";
import { categoryIcon } from "@/lib/categories";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import type { Transaction } from "@/lib/types";

/** Ícone da categoria num quadrado com a cor da categoria. */
export function CategoryIcon({ category, size = "md" }: { category: string; size?: "sm" | "md" }) {
  const t = useChartTheme();
  const Icon = categoryIcon(category);
  const color = t.category(category);
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-lg", size === "md" ? "h-9 w-9" : "h-7 w-7")}
      style={{ background: `${color}1f`, color }}
      aria-hidden="true"
    >
      <Icon className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"} />
    </span>
  );
}

export function Amount({ tx, className }: { tx: Transaction; className?: string }) {
  const value = tx.type === "income" ? tx.amount : -tx.amount;
  return (
    <Money
      value={value}
      sign
      className={cn("font-medium", tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-900 dark:text-zinc-100", className)}
    />
  );
}

export function TypeBadge({ type }: { type: Transaction["type"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
        type === "income"
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
          : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", type === "income" ? "bg-emerald-500" : "bg-zinc-400")} />
      {type === "income" ? "Receita" : "Despesa"}
    </span>
  );
}

export function CompactTransaction({ tx }: { tx: Transaction }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <CategoryIcon category={tx.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{tx.description}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {tx.category} · {formatDate(tx.date)}
        </p>
      </div>
      <Amount tx={tx} className="text-sm" />
    </li>
  );
}
