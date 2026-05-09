import { useColorScheme } from "nativewind";
import { useEffect, type PropsWithChildren } from "react";
import { View } from "react-native";
import { useThemeStore } from "@/stores/useThemeStore";

export function ThemeProvider({ children }: PropsWithChildren) {
  const mode = useThemeStore((s) => s.mode);
  const { setColorScheme } = useColorScheme();

  useEffect(() => {
    setColorScheme(mode);
  }, [mode]);

  return <View className="flex-1 bg-background">{children}</View>;
}
