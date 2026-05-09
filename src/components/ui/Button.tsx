import { Pressable, Text } from "react-native";
import { useTheme } from "@/hooks/useTheme";

interface Props {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
}

export function Button({ title, onPress, variant = "primary", className = "" }: Props) {
  const { colors } = useTheme();
  const bgClass = variant === "primary" ? "bg-primary" : variant === "outline" ? "border border-border bg-surface" : "";
  const textClass = variant === "primary" ? "text-white" : variant === "outline" ? "text-text-primary" : "text-primary";

  return (
    <Pressable onPress={onPress} className={`py-3 rounded-xl items-center ${bgClass} ${className}`}>
      <Text className={`font-semibold text-base ${textClass}`}>{title}</Text>
    </Pressable>
  );
}
