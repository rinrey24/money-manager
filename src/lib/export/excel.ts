import * as XLSX from "xlsx";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { format } from "date-fns";
import { getTransactionsWithRelations } from "@/db/queries/transactions";
import type { Locale } from "@/types";

interface ExportOptions {
  startDate: number;
  endDate: number;
  locale: Locale;
  currency: string;
}

export async function exportTransactionsToExcel(opts: ExportOptions): Promise<string> {
  const txs = getTransactionsWithRelations({
    startDate: opts.startDate,
    endDate: opts.endDate,
  });

  const headers = opts.locale === "id"
    ? ["Tanggal", "Tipe", "Jumlah", "Kategori", "Akun", "Catatan"]
    : ["Date", "Type", "Amount", "Category", "Account", "Note"];

  const rows = txs.map((tx) => [
    format(new Date(tx.date), "yyyy-MM-dd HH:mm"),
    tx.type === "income"
      ? (opts.locale === "id" ? "Pemasukan" : "Income")
      : (opts.locale === "id" ? "Pengeluaran" : "Expense"),
    tx.amount,
    tx.category.name,
    tx.account.name,
    tx.note ?? "",
  ]);

  const totalIncome = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const summarySheet = [
    [opts.locale === "id" ? "Ringkasan" : "Summary"],
    [opts.locale === "id" ? "Total Pemasukan" : "Total Income", totalIncome],
    [opts.locale === "id" ? "Total Pengeluaran" : "Total Expense", totalExpense],
    [opts.locale === "id" ? "Saldo" : "Balance", totalIncome - totalExpense],
  ];

  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const ws2 = XLSX.utils.aoa_to_sheet(summarySheet);
  XLSX.utils.book_append_sheet(wb, ws1, "Transactions");
  XLSX.utils.book_append_sheet(wb, ws2, "Summary");

  const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
  const filename = `MoneyManager_${format(new Date(), "yyyyMMdd_HHmmss")}.xlsx`;
  const file = new File(Paths.document, filename);
  file.write(wbout, { encoding: "base64" });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      dialogTitle: opts.locale === "id" ? "Bagikan Data" : "Share Data",
      UTI: "com.microsoft.excel.xlsx",
    });
  }

  return file.uri;
}

export function getDateRangeForPeriod(period: string, locale: Locale): { startDate: number; endDate: number; label: string } {
  const now = new Date();
  let start: Date;
  let end: Date;
  let label: string;

  switch (period) {
    case "thisMonth":
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      label = locale === "id" ? "Bulan Ini" : "This Month";
      break;
    case "lastMonth":
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      label = locale === "id" ? "Bulan Lalu" : "Last Month";
      break;
    case "last3Months":
      start = new Date(now.getFullYear(), now.getMonth() - 3, 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      label = locale === "id" ? "3 Bulan Terakhir" : "Last 3 Months";
      break;
    case "lastYear":
      start = new Date(now.getFullYear() - 1, 0, 1);
      end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);
      label = locale === "id" ? "Tahun Lalu" : "Last Year";
      break;
    default:
      start = new Date(0);
      end = new Date(now.getFullYear() + 1, 11, 31, 23, 59, 59);
      label = locale === "id" ? "Semua Data" : "All Time";
  }

  return { startDate: start.getTime(), endDate: end.getTime(), label };
}
