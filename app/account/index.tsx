import { useEffect } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Header } from "@/components/layout/Header";
import { useAccountStore } from "@/stores/useAccountStore";
import { useTheme } from "@/hooks/useTheme";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { getAccountBalance } from "@/db/queries/accounts";
import { Plus, Wallet, Landmark, Smartphone, MoreHorizontal } from "lucide-react-native";
import { router } from "expo-router";

const accountTypeIcons: Record<string, React.ReactNode> = {};

export default function AccountListScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const formatCurrency = useFormatCurrency();
  const accounts = useAccountStore((s) => s.accounts);
  const fetchAll = useAccountStore((s) => s.fetchAll);

  useEffect(() => {
    fetchAll();
  }, []);

  const totalBalance = accounts.reduce((sum, a) => sum + getAccountBalance(a.id), 0);

  const getTypeIcon = (type: string, color?: string) => {
    const c = color || colors.textSecondary;
    switch (type) {
      case "cash": return <Wallet color={c} size={24} />;
      case "bank": return <Landmark color={c} size={24} />;
      case "ewallet": return <Smartphone color={c} size={24} />;
      default: return <MoreHorizontal color={c} size={24} />;
    }
  };

  return (
    <ScreenContainer>
      <Header
        title={t("account.title")}
        showBack
        rightAction={
          <Pressable onPress={() => router.push("/account/new")} className="p-2">
            <Plus color={colors.primary} size={24} />
          </Pressable>
        }
      />

      <View className="bg-primary rounded-2xl p-4 mb-4">
        <Text className="text-white/80 text-sm">{t("account.totalBalance")}</Text>
        <Text className="text-white text-2xl font-bold mt-1">{formatCurrency(totalBalance)}</Text>
      </View>

      <ScrollView>
        {accounts.map((acc) => {
          const balance = getAccountBalance(acc.id);
          return (
            <Pressable
              key={acc.id}
              onPress={() => router.push(`/account/${acc.id}`)}
              className="flex-row items-center bg-surface rounded-xl p-4 mb-2 border border-border"
            >
              <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: acc.color ? acc.color + "20" : colors.border }}>
                {getTypeIcon(acc.type, acc.color)}
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-text-primary font-medium">{acc.name}</Text>
                <Text className="text-text-secondary text-xs">{t(`account.${acc.type}`)}</Text>
              </View>
              <Text className="text-text-primary font-semibold">{formatCurrency(balance, acc.currency)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}
