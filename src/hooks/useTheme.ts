import { useColorScheme } from "nativewind";
import { lightColors, darkColors, type ThemeColors } from "@/lib/theme/colors";

export function useTheme(): { isDark: boolean; colors: ThemeColors } {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  return { isDark, colors: isDark ? darkColors : lightColors };
}
