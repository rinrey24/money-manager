import { View, Text } from "react-native";
import { Inbox } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";

interface Props {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, icon }: Props) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center py-10">
      {icon || <Inbox color={colors.textTertiary} size={48} />}
      <Text className="text-text-secondary text-lg font-medium mt-4">{title}</Text>
      {description && <Text className="text-text-tertiary text-sm mt-1">{description}</Text>}
    </View>
  );
}
