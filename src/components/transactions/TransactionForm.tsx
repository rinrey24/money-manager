import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Alert, Platform } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/useTheme";
import { useTransactionStore } from "@/stores/useTransactionStore";
import { useCategoryStore } from "@/stores/useCategoryStore";
import { useAccountStore } from "@/stores/useAccountStore";
import { useLocaleStore } from "@/stores/useLocaleStore";
import { getCategoryIcon } from "@/lib/utils/icons";
import type { Transaction, TransactionType } from "@/types";
import DateTimePicker from "@react-native-community/datetimepicker";

interface Props {
  initialData?: Transaction | null;
  onSuccess?: () => void;
}

export function TransactionForm({ initialData, onSuccess }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const locale = useLocaleStore((s) => s.locale);
  const addTransaction = useTransactionStore((s) => s.add);
  const updateTransaction = useTransactionStore((s) => s.update);
  const removeTransaction = useTransactionStore((s) => s.remove);
  const categories = useCategoryStore((s) => s.categories);
  const fetchCategories = useCategoryStore((s) => s.fetchAll);
  const accounts = useAccountStore((s) => s.accounts);
  const fetchAccounts = useAccountStore((s) => s.fetchAll);

  const [type, setType] = useState<TransactionType>(initialData?.type || "expense");
  const [amount, setAmount] = useState(initialData ? String(initialData.amount) : "");
  const [note, setNote] = useState(initialData?.note || "");
  const [date, setDate] = useState(initialData ? new Date(initialData.date) : new Date());
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || "");
  const [accountId, setAccountId] = useState(initialData?.accountId || "");
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchAccounts();
  }, []);

  const filteredCategories = categories.filter((c) => c.type === type);
  if (!categoryId && filteredCategories.length > 0 && !initialData) {
    setCategoryId(filteredCategories[0].id);
  }
  if (!accountId && accounts.length > 0 && !initialData) {
    setAccountId(accounts[0].id);
  }

  const handleSave = () => {
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert(t("common.error"), t("transaction.amount") + " > 0");
      return;
    }
    if (!categoryId) {
      Alert.alert(t("common.error"), t("transaction.category") + " " + t("common.noData"));
      return;
    }
    if (!accountId) {
      Alert.alert(t("common.error"), t("transaction.account") + " " + t("common.noData"));
      return;
    }

    const data = {
      type,
      amount: parsedAmount,
      note: note.trim() || undefined,
      date: date.getTime(),
      accountId,
      categoryId,
    };

    if (initialData) {
      updateTransaction(initialData.id, data);
    } else {
      addTransaction(data);
    }
    onSuccess?.();
  };

  const handleDelete = () => {
    if (!initialData) return;
    Alert.alert(t("transaction.delete"), t("common.confirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: () => {
          removeTransaction(initialData.id);
          onSuccess?.();
        },
      },
    ]);
  };

  const getCategoryName = (cat: typeof filteredCategories[0]) => {
    return cat.name.startsWith("category.") ? t(cat.name) : cat.name;
  };

  return (
    <ScrollView className="flex-1 pt-4">
      <View className="flex-row bg-surface rounded-xl p-1 mb-4 border border-border">
        <Pressable
          onPress={() => { setType("expense"); setCategoryId(""); }}
          className={`flex-1 py-2.5 rounded-lg ${type === "expense" ? "bg-danger" : ""}`}
        >
          <Text className={`text-center font-medium ${type === "expense" ? "text-white" : "text-text-secondary"}`}>
            {t("transaction.expense")}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => { setType("income"); setCategoryId(""); }}
          className={`flex-1 py-2.5 rounded-lg ${type === "income" ? "bg-success" : ""}`}
        >
          <Text className={`text-center font-medium ${type === "income" ? "text-white" : "text-text-secondary"}`}>
            {t("transaction.income")}
          </Text>
        </Pressable>
      </View>

      <View className="mb-4">
        <Text className="text-text-secondary text-sm mb-2">{t("transaction.amount")}</Text>
        <TextInput
          className="bg-surface border border-border rounded-xl p-3 text-text-primary text-xl font-bold"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.textTertiary}
        />
      </View>

      <View className="mb-4">
        <Text className="text-text-secondary text-sm mb-2">{t("transaction.date")}</Text>
        <Pressable
          onPress={() => setShowDatePicker(true)}
          className="bg-surface border border-border rounded-xl p-3"
        >
          <Text className="text-text-primary">
            {date.toLocaleDateString(locale === "id" ? "id-ID" : "en-US", {
              year: "numeric", month: "long", day: "numeric",
            })}
          </Text>
        </Pressable>
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_, d) => { setShowDatePicker(false); if (d) setDate(d); }}
          />
        )}
      </View>

      <View className="mb-4">
        <Text className="text-text-secondary text-sm mb-2">{t("transaction.category")}</Text>
        <View className="flex-row flex-wrap gap-2">
          {filteredCategories.map((cat) => {
            const Icon = getCategoryIcon(cat.icon || "more-horizontal");
            const selected = categoryId === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setCategoryId(cat.id)}
                className={`flex-row items-center px-3 py-2 rounded-full ${selected ? "bg-primary" : "bg-surface border border-border"}`}
              >
                <Icon color={selected ? "#fff" : cat.color || colors.textSecondary} size={16} />
                <Text className={`ml-1.5 text-sm ${selected ? "text-white" : "text-text-primary"}`}>
                  {getCategoryName(cat)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="mb-4">
        <Text className="text-text-secondary text-sm mb-2">{t("transaction.account")}</Text>
        <View className="flex-row flex-wrap gap-2">
          {accounts.map((acc) => {
            const selected = accountId === acc.id;
            return (
              <Pressable
                key={acc.id}
                onPress={() => setAccountId(acc.id)}
                className={`px-4 py-2 rounded-full ${selected ? "bg-primary" : "bg-surface border border-border"}`}
              >
                <Text className={selected ? "text-white font-medium" : "text-text-primary"}>
                  {acc.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="mb-6">
        <Text className="text-text-secondary text-sm mb-2">{t("transaction.note")}</Text>
        <TextInput
          className="bg-surface border border-border rounded-xl p-3 text-text-primary min-h-[80px]"
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
          placeholder={t("transaction.note")}
          placeholderTextColor={colors.textSecondary}
        />
      </View>

      <Pressable onPress={handleSave} className="bg-primary rounded-xl py-3.5 items-center mb-4">
        <Text className="text-white font-semibold text-base">{t("transaction.save")}</Text>
      </Pressable>

      {initialData && (
        <Pressable onPress={handleDelete} className="bg-surface border border-danger rounded-xl py-3.5 items-center mb-8">
          <Text className="text-danger font-semibold text-base">{t("transaction.delete")}</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
