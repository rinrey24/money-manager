import { View, type ViewProps } from "react-native";

interface Props extends ViewProps {
  className?: string;
}

export function Card({ children, className = "", ...props }: Props) {
  return (
    <View className={`bg-surface rounded-xl p-4 border border-border ${className}`} {...props}>
      {children}
    </View>
  );
}
