import { format as dateFnsFormat } from "date-fns";
import { id as idLocale, enUS } from "date-fns/locale";

export function formatDate(date: Date | number, locale: "id" | "en" = "id", pattern = "dd MMM yyyy"): string {
  return dateFnsFormat(date, pattern, { locale: locale === "id" ? idLocale : enUS });
}

export function formatTime(date: Date | number, locale: "id" | "en" = "id"): string {
  return dateFnsFormat(date, "HH:mm");
}
