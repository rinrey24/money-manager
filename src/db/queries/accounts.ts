import { getDb } from "../client";
import { nanoid } from "nanoid/non-secure";
import type { Account, AccountType } from "@/types";

interface AccountRow {
  id: string;
  name: string;
  type: AccountType;
  initial_balance: number;
  currency: string;
  icon: string | null;
  color: string | null;
  created_at: number;
  updated_at: number;
}

function rowToAccount(r: AccountRow): Account {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    initialBalance: r.initial_balance,
    currency: r.currency,
    icon: r.icon ?? undefined,
    color: r.color ?? undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function getAllAccounts(): Account[] {
  const db = getDb();
  const rows = db.getAllSync<AccountRow>("SELECT * FROM accounts ORDER BY created_at ASC");
  return rows.map(rowToAccount);
}

export function getAccountById(id: string): Account | null {
  const db = getDb();
  const row = db.getFirstSync<AccountRow>("SELECT * FROM accounts WHERE id = ?", id);
  return row ? rowToAccount(row) : null;
}

export function createAccount(input: Omit<Account, "id" | "createdAt" | "updatedAt">): Account {
  const db = getDb();
  const id = nanoid();
  const now = Date.now();
  db.runSync(
    "INSERT INTO accounts (id, name, type, initial_balance, currency, icon, color, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    id, input.name, input.type, input.initialBalance, input.currency,
    input.icon ?? null, input.color ?? null, now, now
  );
  return { ...input, id, createdAt: now, updatedAt: now };
}

export function updateAccount(id: string, patch: Partial<Omit<Account, "id" | "createdAt">>): void {
  const db = getDb();
  const current = getAccountById(id);
  if (!current) throw new Error("Account not found");
  const updated = { ...current, ...patch, updatedAt: Date.now() };
  db.runSync(
    "UPDATE accounts SET name = ?, type = ?, initial_balance = ?, currency = ?, icon = ?, color = ?, updated_at = ? WHERE id = ?",
    updated.name, updated.type, updated.initialBalance, updated.currency,
    updated.icon ?? null, updated.color ?? null, updated.updatedAt, id
  );
}

export function deleteAccount(id: string): void {
  const db = getDb();
  db.runSync("DELETE FROM accounts WHERE id = ?", id);
}

export function getAccountBalance(accountId: string): number {
  const db = getDb();
  const account = getAccountById(accountId);
  if (!account) return 0;
  const result = db.getFirstSync<{ income: number | null; expense: number | null }>(
    `SELECT
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
     FROM transactions WHERE account_id = ?`,
    accountId
  );
  const income = result?.income ?? 0;
  const expense = result?.expense ?? 0;
  return account.initialBalance + income - expense;
}
