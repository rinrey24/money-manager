import { getDb } from "../client";
import { nanoid } from "nanoid/non-secure";
import type { Transaction, TransactionType, TransactionWithRelations, Account, Category } from "@/types";
import { getAccountById } from "./accounts";
import { getCategoryById } from "./categories";

interface TransactionRow {
  id: string;
  type: TransactionType;
  amount: number;
  note: string | null;
  date: number;
  account_id: string;
  category_id: string;
  created_at: number;
  updated_at: number;
}

interface TransactionJoinRow extends TransactionRow {
  account_name: string;
  account_type: string;
  account_initial_balance: number;
  account_currency: string;
  account_icon: string | null;
  account_color: string | null;
  account_created_at: number;
  account_updated_at: number;
  category_name: string;
  category_type: TransactionType;
  category_icon: string | null;
  category_color: string | null;
  category_is_default: number;
  category_created_at: number;
  category_updated_at: number;
}

function rowToTransaction(r: TransactionRow): Transaction {
  return {
    id: r.id,
    type: r.type,
    amount: r.amount,
    note: r.note ?? undefined,
    date: r.date,
    accountId: r.account_id,
    categoryId: r.category_id,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function joinRowToTransactionWithRelations(r: TransactionJoinRow): TransactionWithRelations {
  return {
    id: r.id,
    type: r.type,
    amount: r.amount,
    note: r.note ?? undefined,
    date: r.date,
    accountId: r.account_id,
    categoryId: r.category_id,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    account: {
      id: r.account_id,
      name: r.account_name,
      type: r.account_type as Account["type"],
      initialBalance: r.account_initial_balance,
      currency: r.account_currency,
      icon: r.account_icon ?? undefined,
      color: r.account_color ?? undefined,
      createdAt: r.account_created_at,
      updatedAt: r.account_updated_at,
    },
    category: {
      id: r.category_id,
      name: r.category_name,
      type: r.category_type,
      icon: r.category_icon ?? undefined,
      color: r.category_color ?? undefined,
      isDefault: r.category_is_default === 1,
      createdAt: r.category_created_at,
      updatedAt: r.category_updated_at,
    },
  };
}

export function getAllTransactions(): Transaction[] {
  const db = getDb();
  const rows = db.getAllSync<TransactionRow>(
    "SELECT * FROM transactions ORDER BY date DESC"
  );
  return rows.map(rowToTransaction);
}

export function getTransactionById(id: string): Transaction | null {
  const db = getDb();
  const row = db.getFirstSync<TransactionRow>(
    "SELECT * FROM transactions WHERE id = ?", id
  );
  return row ? rowToTransaction(row) : null;
}

export interface TransactionFilters {
  startDate?: number;
  endDate?: number;
  type?: TransactionType;
  categoryId?: string;
  accountId?: string;
  limit?: number;
}

export function getTransactionsWithRelations(filters?: TransactionFilters): TransactionWithRelations[] {
  const db = getDb();
  let sql = `
    SELECT t.*,
      a.name as account_name, a.type as account_type, a.initial_balance as account_initial_balance,
      a.currency as account_currency, a.icon as account_icon, a.color as account_color,
      a.created_at as account_created_at, a.updated_at as account_updated_at,
      c.name as category_name, c.type as category_type, c.icon as category_icon,
      c.color as category_color, c.is_default as category_is_default,
      c.created_at as category_created_at, c.updated_at as category_updated_at
    FROM transactions t
    JOIN accounts a ON t.account_id = a.id
    JOIN categories c ON t.category_id = c.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (filters?.startDate) {
    sql += " AND t.date >= ?";
    params.push(filters.startDate);
  }
  if (filters?.endDate) {
    sql += " AND t.date <= ?";
    params.push(filters.endDate);
  }
  if (filters?.type) {
    sql += " AND t.type = ?";
    params.push(filters.type);
  }
  if (filters?.categoryId) {
    sql += " AND t.category_id = ?";
    params.push(filters.categoryId);
  }
  if (filters?.accountId) {
    sql += " AND t.account_id = ?";
    params.push(filters.accountId);
  }

  sql += " ORDER BY t.date DESC";

  if (filters?.limit) {
    sql += " LIMIT ?";
    params.push(filters.limit);
  }

  const rows = db.getAllSync<TransactionJoinRow>(sql, ...params);
  return rows.map(joinRowToTransactionWithRelations);
}

export function createTransaction(input: Omit<Transaction, "id" | "createdAt" | "updatedAt">): Transaction {
  const db = getDb();
  const id = nanoid();
  const now = Date.now();
  db.runSync(
    "INSERT INTO transactions (id, type, amount, note, date, account_id, category_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    id, input.type, input.amount, input.note ?? null, input.date,
    input.accountId, input.categoryId, now, now
  );
  return { ...input, id, createdAt: now, updatedAt: now };
}

export function updateTransaction(id: string, patch: Partial<Omit<Transaction, "id" | "createdAt">>): void {
  const db = getDb();
  const current = getTransactionById(id);
  if (!current) throw new Error("Transaction not found");
  const updated = { ...current, ...patch, updatedAt: Date.now() };
  db.runSync(
    "UPDATE transactions SET type = ?, amount = ?, note = ?, date = ?, account_id = ?, category_id = ?, updated_at = ? WHERE id = ?",
    updated.type, updated.amount, updated.note ?? null, updated.date,
    updated.accountId, updated.categoryId, updated.updatedAt, id
  );
}

export function deleteTransaction(id: string): void {
  const db = getDb();
  db.runSync("DELETE FROM transactions WHERE id = ?", id);
}

export function getMonthlyStats(year: number, month: number) {
  const db = getDb();
  const startDate = new Date(year, month - 1, 1).getTime();
  const endDate = new Date(year, month, 0, 23, 59, 59).getTime();

  const totals = db.getFirstSync<{ income: number | null; expense: number | null }>(
    `SELECT
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
     FROM transactions WHERE date >= ? AND date <= ?`,
    startDate, endDate
  );

  const byCategory = db.getAllSync<{ category_id: string; category_name: string; amount: number; color: string | null }>(
    `SELECT c.id as category_id, c.name as category_name, SUM(t.amount) as amount, c.color
     FROM transactions t JOIN categories c ON t.category_id = c.id
     WHERE t.date >= ? AND t.date <= ? AND t.type = 'expense'
     GROUP BY t.category_id ORDER BY amount DESC`,
    startDate, endDate
  );

  return {
    totalIncome: totals?.income ?? 0,
    totalExpense: totals?.expense ?? 0,
    byCategory: byCategory.map((r) => ({
      categoryId: r.category_id,
      categoryName: r.category_name,
      amount: r.amount,
      color: r.color ?? "#64748B",
    })),
  };
}
