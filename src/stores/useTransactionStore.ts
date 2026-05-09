import { create } from "zustand";
import * as txQueries from "@/db/queries/transactions";
import type { TransactionWithRelations, Transaction } from "@/types";

interface TransactionState {
  transactions: TransactionWithRelations[];
  loading: boolean;
  error: string | null;
  fetchAll: (filters?: txQueries.TransactionFilters) => void;
  add: (input: Omit<Transaction, "id" | "createdAt" | "updatedAt">) => void;
  update: (id: string, patch: Partial<Transaction>) => void;
  remove: (id: string) => void;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  loading: false,
  error: null,
  fetchAll: (filters) => {
    set({ loading: true });
    try {
      const data = txQueries.getTransactionsWithRelations(filters);
      set({ transactions: data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
  add: (input) => {
    txQueries.createTransaction(input);
    get().fetchAll();
  },
  update: (id, patch) => {
    txQueries.updateTransaction(id, patch);
    get().fetchAll();
  },
  remove: (id) => {
    txQueries.deleteTransaction(id);
    get().fetchAll();
  },
}));
