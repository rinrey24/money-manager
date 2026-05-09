import { useLocalSearchParams, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Header } from "@/components/layout/Header";
import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Alert } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { useCategoryStore } from "@/stores/useCategoryStore";
import { getCategoryById } from "@/db/queries/categories";
import type { Category, TransactionType } from "@/types";
import { categoryIcons, getCategoryIcon } from "@/lib/utils/icons";

const COLORS = ["#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#8B5CF6", "#EC4899", "#06B6D4", "#F97316", "#6366F1", "#14B8A6", "#E11D48", "#84CC16"];

export default function CategoryDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const addCategory = useCategoryStore((s) => s.add);
  const updateCategory = useCategoryStore((s) => s.update);
  const removeCategory = useCategoryStore((s) => s.remove);
  const isNew = !id || id === "new";

  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [icon, setIcon] = useState("more-horizontal");
  const [color, setColor] = useState(COLORS[0]);
  const [existing, setExisting] = useState<Category | null>(null);

  useEffect(() => {
    if (!isNew && id && id !== "new") {
      const cat = getCategoryById(id);
      if (cat) {
        setExisting(cat);
        setName(cat.name);
        setType(cat.type);
        setIcon(cat.icon || "more-horizontal");
        setColor(cat.color || COLORS[0]);
      }
    }
  }, [id]);

  const handleSave = () => {
    if (!name.trim()) return;
    if (isNew) {
      addCategory({ name: name.trim(), type, icon, color, isDefault: false });
    } else if (existing) {
      updateCategory(existing.id, { name: name.trim(), type, icon, color });
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing || existing.isDefault) {
      Alert.alert(t("common.warning"), t("category.cannotDeleteDefault"));
      return;
    }
    Alert.alert(t("category.confirmDelete"), "", [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: () => {
          removeCategory(existing.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <Header
        title={isNew ? t("category.add") : t("category.edit")}
        showBack
        rightAction={
          !isNew && existing && !existing.isDefault ? (
            <Pressable onPress={handleDelete} className="p-2">
              <Text className="text-danger font-medium">{t("common.delete")}</Text>
            </Pressable>
          ) : undefined
        }
      />

      <ScrollView className="flex-1">
        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">{t("category.name")}</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl p-3 text-text-primary"
            value={name.startsWith("category.") ? t(name) : name}
            onChangeText={setName}
            placeholder={t("category.name")}
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">{t("transaction.type")}</Text>
          <View className="flex-row bg-surface rounded-xl p-1 border border-border">
            <Pressable
              onPress={() => setType("income")}
              className={`flex-1 py-2 rounded-lg ${type === "income" ? "bg-primary" : ""}`}
            >
              <Text className={`text-center font-medium ${type === "income" ? "text-white" : "text-text-secondary"}`}>
                {t("transaction.income")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setType("expense")}
              className={`flex-1 py-2 rounded-lg ${type === "expense" ? "bg-primary" : ""}`}
            >
              <Text className={`text-center font-medium ${type === "expense" ? "text-white" : "text-text-secondary"}`}>
                {t("transaction.expense")}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text className="text-text-secondary text-sm mb-2">{t("category.icon")}</Text>
        <View className="flex-row flex-wrap gap-2 mb-4">
          {categoryIcons.map((iconName) => {
            const IconComp = getCategoryIcon(iconName);
            const selected = icon === iconName;
            return (
              <Pressable
                key={iconName}
                onPress={() => setIcon(iconName)}
                className={`w-10 h-10 rounded-lg items-center justify-center ${selected ? "bg-primary" : "bg-surface border border-border"}`}
              >
                <IconComp color={selected ? "#fff" : colors.textSecondary} size={20} />
              </Pressable>
            );
          })}
        </View>

        <Text className="text-text-secondary text-sm mb-2">{t("category.color")}</Text>
        <View className="flex-row flex-wrap gap-2 mb-6">
          {COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              className={`w-8 h-8 rounded-full ${color === c ? "border-2 border-white" : ""}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </View>

        <Pressable
          onPress={handleSave}
          className="bg-primary rounded-xl py-3.5 items-center"
        >
          <Text className="text-white font-semibold text-base">{t("common.save")}</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
