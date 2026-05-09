import { getDb } from "./client";
import { nanoid } from "nanoid/non-secure";

export function seedIfEmpty() {
  const db = getDb();

  const accountCount = db.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) as count FROM accounts"
  );
  if (accountCount && accountCount.count === 0) {
    const now = Date.now();
    db.runSync(
      "INSERT INTO accounts (id, name, type, initial_balance, currency, icon, color, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      nanoid(), "Cash", "cash", 0, "IDR", "wallet", "#10B981", now, now
    );
  }

  const categoryCount = db.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) as count FROM categories"
  );
  if (categoryCount && categoryCount.count === 0) {
    const now = Date.now();
    const incomeCategories = [
      { name: "category.salary", icon: "briefcase", color: "#10B981" },
      { name: "category.bonus", icon: "gift", color: "#8B5CF6" },
      { name: "category.investment", icon: "trending-up", color: "#3B82F6" },
      { name: "category.other_income", icon: "plus-circle", color: "#64748B" },
    ];
    const expenseCategories = [
      { name: "category.food", icon: "utensils", color: "#F59E0B" },
      { name: "category.transport", icon: "car", color: "#3B82F6" },
      { name: "category.shopping", icon: "shopping-bag", color: "#EC4899" },
      { name: "category.bills", icon: "receipt", color: "#EF4444" },
      { name: "category.entertainment", icon: "film", color: "#8B5CF6" },
      { name: "category.health", icon: "heart-pulse", color: "#10B981" },
      { name: "category.education", icon: "graduation-cap", color: "#06B6D4" },
      { name: "category.other_expense", icon: "more-horizontal", color: "#64748B" },
    ];

    for (const c of incomeCategories) {
      db.runSync(
        "INSERT INTO categories (id, name, type, icon, color, is_default, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        nanoid(), c.name, "income", c.icon, c.color, 1, now, now
      );
    }
    for (const c of expenseCategories) {
      db.runSync(
        "INSERT INTO categories (id, name, type, icon, color, is_default, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        nanoid(), c.name, "expense", c.icon, c.color, 1, now, now
      );
    }
  }
}
