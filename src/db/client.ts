import * as SQLite from "expo-sqlite";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync("moneymanager.db");
    dbInstance.execSync("PRAGMA journal_mode = WAL;");
    dbInstance.execSync("PRAGMA foreign_keys = ON;");
  }
  return dbInstance;
}
