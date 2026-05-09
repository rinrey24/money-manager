import { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Header } from "@/components/layout/Header";
import { useCategoryStore } from "@/stores/useCategoryStore";
import { useTheme } from "@/hooks/useTheme";
import { Plus, Pencil } from "lucide-react-native";
import { router } from "expo-router";
import type { TransactionType } from "@/types";
import { getCategoryIcon } from "@/lib/utils/icons";

export default function CategoryListScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const categories = useCategoryStore((s) => s.categories);
  const fetchAll = useCategoryStore((s) => s.fetchAll);
  const [tab, setTab] = useState<TransactionType>("expense");

  useEffect(() => {
    fetchAll();
  }, []);

  const filtered = categories.filter((c) => c.type === tab);

  const IconComponent = ({ icon, color }: { icon?: string; color?: string }) => {
    const Icon = getCategoryIcon(icon || "more-horizontal");
    return <Icon color={color || colors.textSecondary} size={24} />;
  };

  return (
    <ScreenContainer>
      <Header
        title={t("category.title")}
        showBack
        rightAction={
          <Pressable onPress={() => router.push("/category/new")} className="p-2">
            <Plus color={colors.primary} size={24} />
          </Pressable>
        }
      />

      <View className="flex-row bg-surface rounded-xl p-1 mb-4 border border-border">
        <Pressable
          onPress={() => setTab("income")}
          className={`flex-1 py-2 rounded-lg ${tab === "income" ? "bg-primary" : ""}`}
        >
          <Text className={`text-center font-medium ${tab === "income" ? "text-white" : "text-text-secondary"}`}>
            {t("category.income")}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab("expense")}
          className={`flex-1 py-2 rounded-lg ${tab === "expense" ? "bg-primary" : ""}`}
        >
          <Text className={`text-center font-medium ${tab === "expense" ? "text-white" : "text-text-secondary"}`}>
            {t("category.expense")}
          </Text>
        </Pressable>
      </View>

      <ScrollView>
        <View className="flex-row flex-wrap gap-3">
          {filtered.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => router.push(`/category/${cat.id}`)}
              className="w-[30%] bg-surface rounded-xl p-3 items-center border border-border"
            >
              <View className="w-12 h-12 rounded-full items-center justify-center mb-2" style={{ backgroundColor: cat.color ? cat.color + "20" : colors.border }}>
                <IconComponent icon={cat.icon} color={cat.color} />
              </View>
              <Text className="text-xs text-text-primary text-center" numberOfLines={1}>
                {cat.name.startsWith("category.") ? t(cat.name) : cat.name}
              </Text>
            </Pressable>
          ))}
        </View>
        {filtered.length === 0 && (
          <View className="flex-1 items-center justify-center pt-10">
            <Text className="text-text-secondary">{t("common.noData")}</Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
