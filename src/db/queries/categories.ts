import { getDb } from "../client";
import { nanoid } from "nanoid/non-secure";
import type { Category, TransactionType } from "@/types";

interface CategoryRow {
  id: string;
  name: string;
  type: TransactionType;
  icon: string | null;
  color: string | null;
  is_default: number;
  created_at: number;
  updated_at: number;
}

function rowToCategory(r: CategoryRow): Category {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    icon: r.icon ?? undefined,
    color: r.color ?? undefined,
    isDefault: r.is_default === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function getAllCategories(): Category[] {
  const db = getDb();
  const rows = db.getAllSync<CategoryRow>("SELECT * FROM categories ORDER BY created_at ASC");
  return rows.map(rowToCategory);
}

export function getCategoryById(id: string): Category | null {
  const db = getDb();
  const row = db.getFirstSync<CategoryRow>("SELECT * FROM categories WHERE id = ?", id);
  return row ? rowToCategory(row) : null;
}

export function getCategoriesByType(type: TransactionType): Category[] {
  const db = getDb();
  const rows = db.getAllSync<CategoryRow>(
    "SELECT * FROM categories WHERE type = ? ORDER BY created_at ASC", type
  );
  return rows.map(rowToCategory);
}

export function createCategory(input: Omit<Category, "id" | "createdAt" | "updatedAt">): Category {
  const db = getDb();
  const id = nanoid();
  const now = Date.now();
  db.runSync(
    "INSERT INTO categories (id, name, type, icon, color, is_default, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    id, input.name, input.type, input.icon ?? null, input.color ?? null,
    input.isDefault ? 1 : 0, now, now
  );
  return { ...input, id, createdAt: now, updatedAt: now };
}

export function updateCategory(id: string, patch: Partial<Omit<Category, "id" | "createdAt">>): void {
  const db = getDb();
  const current = getCategoryById(id);
  if (!current) throw new Error("Category not found");
  const updated = { ...current, ...patch, updatedAt: Date.now() };
  db.runSync(
    "UPDATE categories SET name = ?, type = ?, icon = ?, color = ?, is_default = ?, updated_at = ? WHERE id = ?",
    updated.name, updated.type, updated.icon ?? null, updated.color ?? null,
    updated.isDefault ? 1 : 0, updated.updatedAt, id
  );
}

export function deleteCategory(id: string): void {
  const db = getDb();
  db.runSync("DELETE FROM categories WHERE id = ?", id);
}
