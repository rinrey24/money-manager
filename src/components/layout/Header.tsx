import { View, Text, Pressable } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { router } from "expo-router";
import { useTheme } from "@/hooks/useTheme";

interface Props {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export function Header({ title, showBack, onBack, rightAction }: Props) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center justify-between py-3 px-4 border-b border-border">
      <View className="flex-row items-center flex-1">
        {showBack && (
          <Pressable onPress={onBack || (() => router.back())} className="mr-2 p-1">
            <ChevronLeft color={colors.textPrimary} size={24} />
          </Pressable>
        )}
        <Text className="text-xl font-bold text-text-primary">{title}</Text>
      </View>
      {rightAction}
    </View>
  );
}
