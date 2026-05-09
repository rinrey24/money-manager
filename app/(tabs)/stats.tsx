import { View, Text, ScrollView, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { useState } from "react";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useTheme } from "@/hooks/useTheme";
import { getMonthlyStats } from "@/db/queries/transactions";
import { TrendingUp, TrendingDown } from "lucide-react-native";
import { PieChart, BarChart } from "react-native-gifted-charts";

const MONTHS = [
  { label: "stats.thisMonth", offset: 0 },
  { label: "stats.lastMonth", offset: -1 },
];

export default function StatsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const formatCurrency = useFormatCurrency();
  const [period, setPeriod] = useState(0);
  const now = new Date();
  const targetMonth = new Date(now.getFullYear(), now.getMonth() + period, 1);

  const stats = getMonthlyStats(targetMonth.getFullYear(), targetMonth.getMonth() + 1);

  const barData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const s = getMonthlyStats(d.getFullYear(), d.getMonth() + 1);
    const net = s.totalIncome - s.totalExpense;
    return {
      value: Math.abs(net),
      label: d.toLocaleString("default", { month: "short" }),
      frontColor: net >= 0 ? colors.success : colors.danger,
    };
  });

  const pieData = stats.byCategory.slice(0, 5).map((c) => ({
    value: c.amount,
    color: c.color || "#94A3B8",
    text: c.categoryName.replace("category.", ""),
  }));

  if (stats.byCategory.length > 5) {
    const others = stats.byCategory.slice(5).reduce((s, c) => s + c.amount, 0);
    pieData.push({ value: others, color: "#94A3B8", text: t("common.noData") });
  }

  return (
    <ScreenContainer scroll>
      <Text className="text-2xl font-bold text-text-primary mb-4 pt-2">{t("stats.title")}</Text>

      <View className="flex-row gap-2 mb-4">
        {MONTHS.map((m, i) => (
          <Pressable
            key={i}
            onPress={() => setPeriod(m.offset)}
            className={`px-4 py-2 rounded-full ${period === m.offset ? "bg-primary" : "bg-surface border border-border"}`}
          >
            <Text className={period === m.offset ? "text-white font-medium" : "text-text-secondary"}>
              {t(m.label)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="flex-row gap-3 mb-4">
        <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center gap-2 mb-2">
            <TrendingUp color={colors.success} size={20} />
            <Text className="text-text-secondary text-sm">{t("stats.totalIncome")}</Text>
          </View>
          <Text className="text-lg font-bold text-success">{formatCurrency(stats.totalIncome)}</Text>
        </View>
        <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center gap-2 mb-2">
            <TrendingDown color={colors.danger} size={20} />
            <Text className="text-text-secondary text-sm">{t("stats.totalExpense")}</Text>
          </View>
          <Text className="text-lg font-bold text-danger">{formatCurrency(stats.totalExpense)}</Text>
        </View>
      </View>

      {pieData.length > 0 && (
        <View className="bg-surface rounded-xl p-4 mb-4 border border-border">
          <Text className="text-lg font-semibold text-text-primary mb-3">{t("stats.byCategory")}</Text>
          <PieChart
            data={pieData}
            showText
            textColor={colors.textPrimary}
            radius={100}
            textSize={12}
            focusOnPress
            showValuesAsLabels
          />
        </View>
      )}

      <View className="bg-surface rounded-xl p-4 mb-4 border border-border">
        <Text className="text-lg font-semibold text-text-primary mb-3">{t("stats.monthlyTrend")}</Text>
        <BarChart
          data={barData}
          barWidth={18}
          spacing={20}
          roundedTop
          hideRules
          yAxisThickness={0}
          xAxisThickness={0}
          showReferenceLine1
          referenceLine1Position={0}
          referenceLine1Config={{ color: colors.border, thickness: 1 }}
        />
      </View>
    </ScreenContainer>
  );
}
