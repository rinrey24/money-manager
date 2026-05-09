import { useEffect } from "react";
import { BackHandler } from "react-native";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Header } from "@/components/layout/Header";
import { TransactionForm } from "@/components/transactions/TransactionForm";

export default function NewTransactionScreen() {
  const { t } = useTranslation();

  useEffect(() => {
    const onBack = () => {
      router.replace("/(tabs)");
      return true;
    };
    const subscription = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => subscription.remove();
  }, []);

  return (
    <ScreenContainer>
      <Header title={t("transaction.addFirst")} showBack onBack={() => router.replace("/(tabs)")} />
      <TransactionForm onSuccess={() => router.replace("/(tabs)")} />
    </ScreenContainer>
  );
}
