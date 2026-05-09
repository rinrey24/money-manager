import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, View } from "react-native";
import type { PropsWithChildren } from "react";

interface Props extends PropsWithChildren {
  scroll?: boolean;
  edges?: Array<"top" | "bottom" | "left" | "right">;
  className?: string;
}

export function ScreenContainer({ children, scroll = false, edges = ["top"], className = "" }: Props) {
  const Content = scroll ? ScrollView : View;
  return (
    <SafeAreaView edges={edges} className={`flex-1 bg-background ${className}`}>
      <Content className="flex-1" contentContainerStyle={scroll ? { padding: 16 } : undefined}>
        {!scroll ? <View className="flex-1 px-4">{children}</View> : children}
      </Content>
    </SafeAreaView>
  );
}
