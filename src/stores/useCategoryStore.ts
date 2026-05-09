import { create } from "zustand";
import * as catQueries from "@/db/queries/categories";
import type { Category, TransactionType } from "@/types";

interface CategoryState {
  categories: Category[];
  loading: boolean;
  error: string | null;
  fetchAll: () => void;
  getByType: (type: TransactionType) => Category[];
  add: (input: Omit<Category, "id" | "createdAt" | "updatedAt">) => Category;
  update: (id: string, patch: Partial<Category>) => void;
  remove: (id: string) => void;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  loading: false,
  error: null,
  fetchAll: () => {
    set({ loading: true });
    try {
      const data = catQueries.getAllCategories();
      set({ categories: data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
  getByType: (type) => {
    return get().categories.filter((c) => c.type === type);
  },
  add: (input) => {
    const result = catQueries.createCategory(input);
    get().fetchAll();
    return result;
  },
  update: (id, patch) => {
    catQueries.updateCategory(id, patch);
    get().fetchAll();
  },
  remove: (id) => {
    catQueries.deleteCategory(id);
    get().fetchAll();
  },
}));
