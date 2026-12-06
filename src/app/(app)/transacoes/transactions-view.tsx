"use client";

import { Inbox, Pencil, Plus, Search, SearchX, Trash2, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Money } from "@/components/money";
import { TransactionDialog } from "@/components/transaction-dialog";
import { Amount, CategoryIcon, TypeBadge } from "@/components/transaction-row";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { useCategories, useDeleteTransaction, useTransactions } from "@/hooks/use-finance";
import { cn } from "@/lib/cn";
import { formatDate, formatMonth } from "@/lib/format";
import type { Transaction, TransactionType } from "@/lib/types";

function lastMonths(n: number) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
}

const TYPES: { value: TransactionType | ""; label: string }[] = [
  { value: "", label: "Todas" },
  { value: "income", label: "Receitas" },
  { value: "expense", label: "Despesas" },
];

export function TransactionsView() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<TransactionType | "">("");
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState("");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [dialog, setDialog] = useState(false);
  const [toDelete, setToDelete] = useState<Transaction | null>(null);

  const search = useDeferredValue(q);
  const { data, isPending, isFetching, isError, error } = useTransactions({ q: search, type, category, month });
  const { data: categories } = useCategories();
  const del = useDeleteTransaction();
  const months = useMemo(() => lastMonths(12), []);

  const categoryOptions = type ? categories?.[type] ?? [] : [...new Set([...(categories?.income ?? []), ...(categories?.expense ?? [])])];

  const totals = useMemo(() => {
    const income = data?.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0) ?? 0;
    const expense = data?.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0) ?? 0;
    return { income, expense, net: income - expense };
  }, [data]);

  const openNew = () => {
    setEditing(null);
    setDialog(true);
  };
  const openEdit = (tx: Transaction) => {
    setEditing(tx);
    setDialog(true);
  };
  const confirmDelete = () => {
    if (!toDelete) return;
    del.mutate(toDelete.id, { onSettled: () => setToDelete(null) });
  };
  const hasFilters = Boolean(q || type || category || month);
  const clear = () => {
    setQ("");
    setType("");
    setCategory("");
    setMonth("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transações"
        description="Busque, filtre e gerencie todos os seus lançamentos."
        actions={<Button onClick={openNew}><Plus className="h-4 w-4" /> Nova transação</Button>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Entradas", value: totals.income, dot: "bg-emerald-500" },
          { label: "Saídas", value: -totals.expense, dot: "bg-rose-500" },
          { label: "Resultado", value: totals.net, dot: "bg-brand-500" },
        ].map((t) => (
          <Card key={t.label} className="flex items-center justify-between gap-3 px-5 py-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />
              {t.label}
            </p>
            {isPending ? <div className="skeleton h-6 w-28" /> : <Money value={t.value} className="truncate text-lg font-semibold tracking-tight" />}
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        {/* Barra de filtros */}
        <div className="flex flex-col gap-3 border-b border-zinc-100 p-4 dark:border-zinc-800/70 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input className="input h-9 pl-9" placeholder="Buscar por descrição ou categoria…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-950" role="radiogroup" aria-label="Tipo">
              {TYPES.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={type === o.value}
                  onClick={() => { setType(o.value); setCategory(""); }}
                  className={cn(
                    "h-full rounded-md px-3 text-[13px] font-medium transition",
                    type === o.value ? "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-white dark:ring-zinc-700" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <select className="input h-9 w-auto min-w-[170px]" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoria">
              <option value="">Todas as categorias</option>
              {categoryOptions.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className="input h-9 w-auto min-w-[140px]" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Mês">
              <option value="">Todos os meses</option>
              {months.map((m) => <option key={m} value={m}>{formatMonth(m)}</option>)}
            </select>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clear}><X className="h-3.5 w-3.5" /> Limpar</Button>
            )}
          </div>
        </div>

        {isError ? (
          <EmptyState>Erro ao carregar: {error.message}</EmptyState>
        ) : isPending ? (
          <div className="space-y-3 p-5">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-10" />)}</div>
        ) : !data?.length ? (
          <EmptyState icon={hasFilters ? <SearchX className="h-4 w-4" /> : <Inbox className="h-4 w-4" />}>
            <div>
              <p className="font-medium text-zinc-700 dark:text-zinc-200">{hasFilters ? "Nada encontrado" : "Nenhuma transação ainda"}</p>
              <p className="mt-1">{hasFilters ? "Tente ajustar ou limpar os filtros." : "Adicione seu primeiro lançamento para começar."}</p>
            </div>
            {hasFilters ? <Button variant="secondary" size="sm" onClick={clear}>Limpar filtros</Button> : <Button size="sm" onClick={openNew}><Plus className="h-4 w-4" /> Nova transação</Button>}
          </EmptyState>
        ) : (
          <div className={cn("transition-opacity", isFetching && "opacity-60")}>
            {/* Tabela (desktop) */}
            <table className="hidden w-full text-sm md:table">
              <thead className="text-left text-xs text-zinc-500 dark:text-zinc-400">
                <tr className="border-b border-zinc-100 dark:border-zinc-800/70">
                  <th className="px-5 py-2.5 font-medium">Descrição</th>
                  <th className="px-5 py-2.5 font-medium">Categoria</th>
                  <th className="px-5 py-2.5 font-medium">Tipo</th>
                  <th className="px-5 py-2.5 font-medium">Data</th>
                  <th className="px-5 py-2.5 text-right font-medium">Valor</th>
                  <th className="w-24 px-5 py-2.5"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {data.map((tx) => (
                  <tr key={tx.id} className="group transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <CategoryIcon category={tx.category} size="sm" />
                        <span className="font-medium">{tx.description}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-zinc-600 dark:text-zinc-400">{tx.category}</td>
                    <td className="px-5 py-3"><TypeBadge type={tx.type} /></td>
                    <td className="num px-5 py-3 text-zinc-500 dark:text-zinc-400">{formatDate(tx.date)}</td>
                    <td className="px-5 py-3 text-right"><Amount tx={tx} /></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(tx)} aria-label={`Editar ${tx.description}`}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:!text-rose-600" onClick={() => setToDelete(tx)} aria-label={`Excluir ${tx.description}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Lista (mobile) */}
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70 md:hidden">
              {data.map((tx) => (
                <li key={tx.id} className="flex items-center gap-3 px-4 py-3">
                  <CategoryIcon category={tx.category} />
                  <button className="min-w-0 flex-1 text-left" onClick={() => openEdit(tx)}>
                    <p className="truncate text-sm font-medium">{tx.description}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{tx.category} · {formatDate(tx.date)}</p>
                  </button>
                  <Amount tx={tx} className="text-right text-sm" />
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setToDelete(tx)} aria-label={`Excluir ${tx.description}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                </li>
              ))}
            </ul>

            <div className="border-t border-zinc-100 px-5 py-3 text-xs text-zinc-500 dark:border-zinc-800/70 dark:text-zinc-400">
              {data.length} lançamento{data.length === 1 ? "" : "s"}{hasFilters && " com os filtros aplicados"}
            </div>
          </div>
        )}
      </Card>

      <TransactionDialog open={dialog} transaction={editing} onClose={() => setDialog(false)} />
      <ConfirmDialog
        open={!!toDelete}
        title="Excluir transação?"
        description={<>O lançamento <b className="font-medium text-zinc-900 dark:text-zinc-100">{toDelete?.description}</b> será removido permanentemente. Esta ação não pode ser desfeita.</>}
        loading={del.isPending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
