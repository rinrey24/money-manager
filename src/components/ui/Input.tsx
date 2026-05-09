import { TextInput, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import type { TextInputProps } from "react-native";

interface Props extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = "", ...props }: Props) {
  const { colors } = useTheme();
  return (
    <View className="mb-4">
      {label && <Text className="text-text-secondary text-sm mb-2">{label}</Text>}
      <TextInput
        className={`bg-surface border ${error ? "border-danger" : "border-border"} rounded-xl p-3 text-text-primary ${className}`}
        placeholderTextColor={colors.textSecondary}
        {...props}
      />
      {error && <Text className="text-danger text-xs mt-1">{error}</Text>}
    </View>
  );
}
