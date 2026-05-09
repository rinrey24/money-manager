export type TransactionType = "income" | "expense";
export type AccountType = "cash" | "bank" | "ewallet" | "other";
export type ThemeMode = "light" | "dark" | "system";
export type Locale = "id" | "en";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  currency: string;
  icon?: string;
  color?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  note?: string;
  date: number;
  accountId: string;
  categoryId: string;
  createdAt: number;
  updatedAt: number;
}

export interface TransactionWithRelations extends Transaction {
  account: Account;
  category: Category;
}
