import { useLocalSearchParams, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Header } from "@/components/layout/Header";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { useEffect, useState } from "react";
import { getTransactionById } from "@/db/queries/transactions";
import type { Transaction } from "@/types";
import { View, ActivityIndicator } from "react-native";

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const tx = getTransactionById(id);
      setTransaction(tx);
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Header title={t("transaction.edit")} showBack />
      {transaction && (
        <TransactionForm
          initialData={transaction}
          onSuccess={() => router.replace("/(tabs)")}
        />
      )}
    </ScreenContainer>
  );
}
