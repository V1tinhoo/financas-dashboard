"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { NewTransaction, TransactionFilters } from "@/lib/types";

export const keys = {
  transactions: (f: TransactionFilters = {}) => ["transactions", f] as const,
  summary: (months: number) => ["summary", months] as const,
  categories: ["categories"] as const,
};

export function useTransactions(filters: TransactionFilters = {}) {
  return useQuery({
    queryKey: keys.transactions(filters),
    queryFn: () => api.transactions(filters),
    placeholderData: keepPreviousData,
  });
}

export function useSummary(months = 6) {
  return useQuery({
    queryKey: keys.summary(months),
    queryFn: () => api.summary(months),
    placeholderData: keepPreviousData,
  });
}

export function useCategories() {
  return useQuery({ queryKey: keys.categories, queryFn: api.categories, staleTime: Infinity });
}

function useInvalidateFinance() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["transactions"] }),
      qc.invalidateQueries({ queryKey: ["summary"] }),
    ]);
}

export function useSaveTransaction() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: NewTransaction }) =>
      id ? api.updateTransaction(id, data) : api.createTransaction(data),
    onSuccess: (_, { id, data }) => {
      toast.success(id ? "Transação atualizada" : "Transação adicionada", { description: data.description });
      return invalidate();
    },
  });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: api.deleteTransaction,
    onSuccess: () => {
      toast.success("Transação excluída");
      return invalidate();
    },
    onError: (err) => toast.error("Não foi possível excluir", { description: err.message }),
  });
}
