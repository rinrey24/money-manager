import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { useTheme } from "@/hooks/useTheme";
import { useThemeStore } from "@/stores/useThemeStore";
import { useLocaleStore } from "@/stores/useLocaleStore";
import { useState } from "react";
import {
  ChevronRight, Sun, Moon, Monitor, Globe, Database, Info,
  FileSpreadsheet,
} from "lucide-react-native";
import { router } from "expo-router";
import Constants from "expo-constants";
import { exportTransactionsToExcel, getDateRangeForPeriod } from "@/lib/export/excel";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const themeMode = useThemeStore((s) => s.mode);
  const setThemeMode = useThemeStore((s) => s.setMode);
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const [exporting, setExporting] = useState(false);

  const themeOptions = [
    { value: "light" as const, label: t("settings.themeLight"), icon: Sun },
    { value: "dark" as const, label: t("settings.themeDark"), icon: Moon },
    { value: "system" as const, label: t("settings.themeSystem"), icon: Monitor },
  ];

  const exportPeriods = [
    "thisMonth", "lastMonth", "last3Months", "lastYear", "allTime",
  ];

  const handleExport = async (period: string) => {
    setExporting(true);
    try {
      const range = getDateRangeForPeriod(period, locale);
      await exportTransactionsToExcel({
        startDate: range.startDate,
        endDate: range.endDate,
        locale,
        currency: "IDR",
      });
    } catch (e) {
      Alert.alert(t("common.error"), (e as Error).message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <Text className="text-2xl font-bold text-text-primary mb-4 pt-2">{t("settings.title")}</Text>

      <View className="mb-6">
        <Text className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-2">
          {t("settings.appearance")}
        </Text>
        <View className="bg-surface rounded-xl border border-border overflow-hidden">
          {themeOptions.map((opt, i) => {
            const Icon = opt.icon;
            const selected = themeMode === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setThemeMode(opt.value)}
                className={`flex-row items-center p-4 ${i < themeOptions.length - 1 ? "border-b border-border" : ""}`}
              >
                <Icon color={selected ? colors.primary : colors.textSecondary} size={20} />
                <Text className={`ml-3 flex-1 ${selected ? "text-primary font-semibold" : "text-text-primary"}`}>
                  {opt.label}
                </Text>
                {selected && <View className="w-3 h-3 rounded-full bg-primary" />}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="mb-6">
        <Text className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-2">
          {t("settings.language")}
        </Text>
        <View className="bg-surface rounded-xl border border-border overflow-hidden">
          <Pressable
            onPress={() => setLocale("id")}
            className={`flex-row items-center p-4 border-b border-border`}
          >
            <Globe color={locale === "id" ? colors.primary : colors.textSecondary} size={20} />
            <Text className={`ml-3 flex-1 ${locale === "id" ? "text-primary font-semibold" : "text-text-primary"}`}>
              Indonesia
            </Text>
            {locale === "id" && <View className="w-3 h-3 rounded-full bg-primary" />}
          </Pressable>
          <Pressable
            onPress={() => setLocale("en")}
            className={`flex-row items-center p-4`}
          >
            <Globe color={locale === "en" ? colors.primary : colors.textSecondary} size={20} />
            <Text className={`ml-3 flex-1 ${locale === "en" ? "text-primary font-semibold" : "text-text-primary"}`}>
              English
            </Text>
            {locale === "en" && <View className="w-3 h-3 rounded-full bg-primary" />}
          </Pressable>
        </View>
      </View>

      <View className="mb-6">
        <Text className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-2">
          {t("settings.data")}
        </Text>
        <View className="bg-surface rounded-xl border border-border overflow-hidden mb-3">
          <Pressable
            onPress={() => router.push("/category")}
            className="flex-row items-center p-4 border-b border-border"
          >
            <Database color={colors.textSecondary} size={20} />
            <Text className="ml-3 flex-1 text-text-primary">{t("settings.manageCategories")}</Text>
            <ChevronRight color={colors.textSecondary} size={20} />
          </Pressable>
          <Pressable
            onPress={() => router.push("/account")}
            className="flex-row items-center p-4"
          >
            <Database color={colors.textSecondary} size={20} />
            <Text className="ml-3 flex-1 text-text-primary">{t("settings.manageAccounts")}</Text>
            <ChevronRight color={colors.textSecondary} size={20} />
          </Pressable>
        </View>

        <View className="bg-surface rounded-xl border border-border overflow-hidden">
          {exportPeriods.map((period, i) => (
            <Pressable
              key={period}
              onPress={() => handleExport(period)}
              disabled={exporting}
              className={`flex-row items-center p-4 ${i < exportPeriods.length - 1 ? "border-b border-border" : ""}`}
            >
              <FileSpreadsheet color={colors.textSecondary} size={20} />
              <Text className="ml-3 flex-1 text-text-primary">{t(`export.${period}`)}</Text>
              {exporting ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <ChevronRight color={colors.textSecondary} size={20} />
              )}
            </Pressable>
          ))}
        </View>
      </View>

      <View className="mb-6">
        <Text className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-2">
          {t("settings.about")}
        </Text>
        <View className="bg-surface rounded-xl border border-border overflow-hidden">
          <View className="flex-row items-center p-4">
            <Info color={colors.textSecondary} size={20} />
            <Text className="ml-3 flex-1 text-text-primary">{t("settings.version")}</Text>
            <Text className="text-text-secondary">{Constants.expoConfig?.version || "1.0.0"}</Text>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}
