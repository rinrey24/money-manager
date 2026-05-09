import { useEffect, useState, useCallback } from "react";
import { View, Text, SectionList, RefreshControl, TextInput } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { useTransactionStore } from "@/stores/useTransactionStore";
import { useTheme } from "@/hooks/useTheme";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import TransactionItem from "@/components/transactions/TransactionItem";
import { router } from "expo-router";
import { Search } from "lucide-react-native";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import { id as idLocale, enUS } from "date-fns/locale";
import { useLocaleStore } from "@/stores/useLocaleStore";
import type { TransactionWithRelations } from "@/types";

function groupTransactionsByDate(txs: TransactionWithRelations[], locale: string) {
  const groups: { title: string; data: TransactionWithRelations[] }[] = [];
  const map = new Map<string, TransactionWithRelations[]>();
  const localeObj = locale === "id" ? idLocale : enUS;

  for (const tx of txs) {
    const d = new Date(tx.date);
    let label: string;
    if (isToday(d)) {
      label = "Hari Ini";
    } else if (isYesterday(d)) {
      label = "Kemarin";
    } else {
      label = format(d, "EEEE, dd MMM yyyy", { locale: localeObj });
    }
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(tx);
  }

  for (const [title, data] of map) {
    groups.push({ title, data });
  }
  return groups.sort((a, b) => b.data[0].date - a.data[0].date);
}

export default function TransactionsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const formatCurrency = useFormatCurrency();
  const locale = useLocaleStore((s) => s.locale);
  const transactions = useTransactionStore((s) => s.transactions);
  const fetchAll = useTransactionStore((s) => s.fetchAll);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAll();
    setRefreshing(false);
  }, []);

  const filtered = transactions.filter((tx) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      tx.note?.toLowerCase().includes(q) ||
      tx.category.name.toLowerCase().includes(q) ||
      tx.account.name.toLowerCase().includes(q)
    );
  });

  const sections = groupTransactionsByDate(filtered, locale);

  return (
    <ScreenContainer>
      <Text className="text-2xl font-bold text-text-primary mb-4 pt-2">{t("tabs.transactions")}</Text>

      <View className="flex-row items-center bg-surface rounded-xl px-3 mb-4 border border-border">
        <Search color={colors.textSecondary} size={20} />
        <TextInput
          className="flex-1 py-2.5 px-2 text-text-primary"
          placeholder={t("transaction.search")}
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {sections.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-text-secondary text-lg">{t("transaction.empty")}</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TransactionItem
              transaction={item}
              onPress={() => router.push(`/transaction/${item.id}`)}
            />
          )}
          renderSectionHeader={({ section: { title, data } }) => {
            const total = data.reduce((s, tx) => s + (tx.type === "income" ? tx.amount : -tx.amount), 0);
            return (
              <View className="flex-row justify-between items-center py-2 mt-2">
                <Text className="font-semibold text-text-primary">{title}</Text>
                <Text className={`text-sm font-medium ${total >= 0 ? "text-success" : "text-danger"}`}>
                  {total >= 0 ? "+" : ""}{formatCurrency(Math.abs(total))}
                </Text>
              </View>
            );
          }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        />
      )}
    </ScreenContainer>
  );
}
