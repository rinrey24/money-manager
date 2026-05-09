import { View, Text, Pressable } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useTranslation } from "react-i18next";
import { getCategoryIcon } from "@/lib/utils/icons";
import type { TransactionWithRelations } from "@/types";

interface Props {
  transaction: TransactionWithRelations;
  onPress?: () => void;
}

export default function TransactionItem({ transaction, onPress }: Props) {
  const { colors } = useTheme();
  const formatCurrency = useFormatCurrency();
  const { t } = useTranslation();
  const Icon = getCategoryIcon(transaction.category.icon || "more-horizontal");
  const isIncome = transaction.type === "income";

  const categoryName = transaction.category.name.startsWith("category.")
    ? t(transaction.category.name)
    : transaction.category.name;

  return (
    <Pressable onPress={onPress} className="flex-row items-center py-3 border-b border-border">
      <View
        className="w-10 h-10 rounded-full items-center justify-center"
        style={{ backgroundColor: transaction.category.color ? transaction.category.color + "20" : colors.border }}
      >
        <Icon color={transaction.category.color || colors.textSecondary} size={20} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-text-primary font-medium text-sm">{categoryName}</Text>
        {transaction.note ? (
          <Text className="text-text-secondary text-xs mt-0.5" numberOfLines={1}>{transaction.note}</Text>
        ) : null}
      </View>
      <Text className={`font-semibold ${isIncome ? "text-success" : "text-danger"}`}>
        {isIncome ? "+" : "-"}{formatCurrency(transaction.amount)}
      </Text>
    </Pressable>
  );
}
