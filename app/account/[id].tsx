import { useLocalSearchParams, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Header } from "@/components/layout/Header";
import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Alert } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { useAccountStore } from "@/stores/useAccountStore";
import { getAccountById } from "@/db/queries/accounts";
import type { Account, AccountType } from "@/types";

const CURRENCIES = ["IDR", "USD", "EUR", "GBP", "JPY", "SGD", "MYR"];
const ACCOUNT_TYPES: AccountType[] = ["cash", "bank", "ewallet", "other"];

export default function AccountDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const addAccount = useAccountStore((s) => s.add);
  const updateAccount = useAccountStore((s) => s.update);
  const removeAccount = useAccountStore((s) => s.remove);
  const isNew = !id || id === "new";

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("cash");
  const [initialBalance, setInitialBalance] = useState("0");
  const [currency, setCurrency] = useState("IDR");
  const [existing, setExisting] = useState<Account | null>(null);

  useEffect(() => {
    if (!isNew && id && id !== "new") {
      const acc = getAccountById(id);
      if (acc) {
        setExisting(acc);
        setName(acc.name);
        setType(acc.type);
        setInitialBalance(String(acc.initialBalance));
        setCurrency(acc.currency);
      }
    }
  }, [id]);

  const handleSave = () => {
    if (!name.trim()) return;
    const parsedBalance = parseFloat(initialBalance) || 0;
    if (isNew) {
      addAccount({ name: name.trim(), type, initialBalance: parsedBalance, currency });
    } else if (existing) {
      updateAccount(existing.id, { name: name.trim(), type, initialBalance: parsedBalance, currency });
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert(t("account.confirmDelete"), t("account.deleteWarning"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: () => {
          removeAccount(existing.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <Header
        title={isNew ? t("account.add") : t("account.edit")}
        showBack
        rightAction={
          !isNew ? (
            <Pressable onPress={handleDelete} className="p-2">
              <Text className="text-danger font-medium">{t("common.delete")}</Text>
            </Pressable>
          ) : undefined
        }
      />

      <ScrollView className="flex-1">
        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">{t("account.name")}</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl p-3 text-text-primary"
            value={name}
            onChangeText={setName}
            placeholder={t("account.name")}
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">{t("account.type")}</Text>
          <View className="flex-row flex-wrap gap-2">
            {ACCOUNT_TYPES.map((at) => (
              <Pressable
                key={at}
                onPress={() => setType(at)}
                className={`px-4 py-2 rounded-full ${type === at ? "bg-primary" : "bg-surface border border-border"}`}
              >
                <Text className={type === at ? "text-white font-medium" : "text-text-secondary"}>
                  {t(`account.${at}`)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">{t("account.initialBalance")}</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl p-3 text-text-primary"
            value={initialBalance}
            onChangeText={setInitialBalance}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">{t("account.currency")}</Text>
          <View className="flex-row flex-wrap gap-2">
            {CURRENCIES.map((c) => (
              <Pressable
                key={c}
                onPress={() => setCurrency(c)}
                className={`px-4 py-2 rounded-full ${currency === c ? "bg-primary" : "bg-surface border border-border"}`}
              >
                <Text className={currency === c ? "text-white font-medium" : "text-text-secondary"}>
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleSave}
          className="bg-primary rounded-xl py-3.5 items-center mt-4"
        >
          <Text className="text-white font-semibold text-base">{t("common.save")}</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
