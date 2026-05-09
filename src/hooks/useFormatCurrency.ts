import { useLocaleStore } from "@/stores/useLocaleStore";

export function useFormatCurrency() {
  const locale = useLocaleStore((s) => s.locale);
  return (amount: number, currency = "IDR") => {
    const localeTag = locale === "id" ? "id-ID" : "en-US";
    return new Intl.NumberFormat(localeTag, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "IDR" ? 0 : 2,
    }).format(amount);
  };
}
