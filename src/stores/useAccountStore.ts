import { create } from "zustand";
import * as accQueries from "@/db/queries/accounts";
import type { Account } from "@/types";

interface AccountState {
  accounts: Account[];
  loading: boolean;
  error: string | null;
  fetchAll: () => void;
  add: (input: Omit<Account, "id" | "createdAt" | "updatedAt">) => Account;
  update: (id: string, patch: Partial<Account>) => void;
  remove: (id: string) => void;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  loading: false,
  error: null,
  fetchAll: () => {
    set({ loading: true });
    try {
      const data = accQueries.getAllAccounts();
      set({ accounts: data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
  add: (input) => {
    const result = accQueries.createAccount(input);
    get().fetchAll();
    return result;
  },
  update: (id, patch) => {
    accQueries.updateAccount(id, patch);
    get().fetchAll();
  },
  remove: (id) => {
    accQueries.deleteAccount(id);
    get().fetchAll();
  },
}));
