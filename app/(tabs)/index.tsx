import { Text, View, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { useEffect } from "react";
import { useTransactionStore } from "@/stores/useTransactionStore";
import { useAccountStore } from "@/stores/useAccountStore";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { Wallet, TrendingUp, TrendingDown, ArrowRight } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import TransactionItem from "@/components/transactions/TransactionItem";
import { router } from "expo-router";

export default function HomeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const formatCurrency = useFormatCurrency();
  const transactions = useTransactionStore((s) => s.transactions);
  const fetchTransactions = useTransactionStore((s) => s.fetchAll);
  const accounts = useAccountStore((s) => s.accounts);
  const fetchAccounts = useAccountStore((s) => s.fetchAll);

  useEffect(() => {
    fetchAccounts();
    fetchTransactions({ limit: 5 });
  }, []);

  const totalBalance = accounts.reduce((sum, a) => sum + a.initialBalance, 0);
  const monthlyIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const monthlyExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  return (
    <ScreenContainer scroll>
      <View className="pt-4 pb-2">
        <Text className="text-2xl font-bold text-text-primary">{t("dashboard.greetingMorning")}</Text>
        <Text className="text-text-secondary mt-1">{t("app.tagline")}</Text>
      </View>

      <View className="bg-primary rounded-2xl p-5 mb-4 mt-2">
        <Text className="text-white/80 text-sm">{t("dashboard.balance")}</Text>
        <Text className="text-white text-3xl font-bold mt-1">{formatCurrency(totalBalance)}</Text>
        <View className="flex-row mt-3 gap-4">
          <View className="flex-row items-center">
            <TrendingUp color="#34D399" size={16} />
            <Text className="text-white ml-1 text-sm">{formatCurrency(monthlyIncome)}</Text>
          </View>
          <View className="flex-row items-center">
            <TrendingDown color="#F87171" size={16} />
            <Text className="text-white ml-1 text-sm">{formatCurrency(monthlyExpense)}</Text>
          </View>
        </View>
      </View>

      <View className="mb-4">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-lg font-semibold text-text-primary">{t("dashboard.recentTransactions")}</Text>
          <ArrowRight color={colors.primary} size={20} onPress={() => router.push("/(tabs)/transactions")} />
        </View>
        {transactions.length === 0 ? (
          <View className="bg-surface rounded-xl p-6 items-center border border-border">
            <Text className="text-text-secondary">{t("transaction.empty")}</Text>
          </View>
        ) : (
          transactions.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} onPress={() => router.push(`/transaction/${tx.id}`)} />
          ))
        )}
      </View>
    </ScreenContainer>
  );
}
