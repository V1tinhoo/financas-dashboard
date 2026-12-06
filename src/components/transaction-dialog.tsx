"use client";

import { useEffect, useState } from "react";
import { useCategories, useSaveTransaction } from "@/hooks/use-finance";
import { cn } from "@/lib/cn";
import { todayISO } from "@/lib/format";
import type { Transaction, TransactionType } from "@/lib/types";
import { FormError } from "./form-error";
import { Button } from "./ui/button";
import { Modal } from "./ui/modal";

interface Props {
  open: boolean;
  onClose: () => void;
  transaction?: Transaction | null;
}

const empty = (type: TransactionType = "expense") => ({
  description: "",
  amount: "",
  type,
  category: "",
  date: todayISO(),
});

/** Aceita "1.500,50", "1500,50", "1500.50" e "1.500". */
function parseAmount(raw: string) {
  const v = raw.trim();
  if (v.includes(",")) return Number(v.replace(/\./g, "").replace(",", "."));
  if (/\.\d{3}$/.test(v)) return Number(v.replace(/\./g, ""));
  return Number(v);
}

export function TransactionDialog({ open, onClose, transaction }: Props) {
  const { data: categories } = useCategories();
  const save = useSaveTransaction();
  const [form, setForm] = useState(empty());

  useEffect(() => {
    if (!open) return;
    save.reset();
    setForm(transaction ? { ...transaction, amount: String(transaction.amount).replace(".", ",") } : empty());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, transaction]);

  const options = categories?.[form.type] ?? [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    save.mutate(
      { id: transaction?.id, data: { ...form, amount: parseAmount(form.amount) } },
      { onSuccess: onClose },
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={transaction ? "Editar transação" : "Nova transação"}
      description={transaction ? "Atualize os dados do lançamento." : "Registre uma receita ou despesa."}
    >
      <form onSubmit={submit} className="space-y-4">
        <FormError message={save.error?.message} />

        <div className="grid grid-cols-2 gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950" role="radiogroup" aria-label="Tipo">
          {(["expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={form.type === t}
              onClick={() => setForm({ ...form, type: t, category: "" })}
              className={cn(
                "flex h-8 items-center justify-center gap-2 rounded-md text-sm font-medium transition",
                form.type === t
                  ? "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-white dark:ring-zinc-700"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", t === "income" ? "bg-emerald-500" : "bg-rose-500")} />
              {t === "income" ? "Receita" : "Despesa"}
            </button>
          ))}
        </div>

        <div>
          <label className="label" htmlFor="tx-desc">Descrição</label>
          <input id="tx-desc" className="input" required maxLength={120} autoFocus placeholder="Ex.: Supermercado" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="tx-amount">Valor</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-400">R$</span>
              <input id="tx-amount" className="input num pl-9" inputMode="decimal" required placeholder="0,00" pattern="^\d{1,3}(\.?\d{3})*([.,]\d{1,2})?$" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="tx-date">Data</label>
            <input id="tx-date" type="date" className="input num" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="tx-cat">Categoria</label>
          <select id="tx-cat" className="input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="" disabled>Selecione uma categoria</option>
            {options.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="-mx-6 !mt-6 flex justify-end gap-2 border-t border-zinc-100 px-6 pt-4 dark:border-zinc-800">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={save.isPending}>{transaction ? "Salvar alterações" : "Adicionar transação"}</Button>
        </div>
      </form>
    </Modal>
  );
}
