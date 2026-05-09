import React from "react";
import { View, Text, Pressable } from "react-native";

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 items-center justify-center bg-background p-6">
          <Text className="text-xl font-bold text-text-primary mb-2">Oops!</Text>
          <Text className="text-text-secondary text-center mb-4">
            {this.state.error?.message || "Terjadi kesalahan"}
          </Text>
          <Pressable
            onPress={() => this.setState({ hasError: false, error: null })}
            className="bg-primary px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-semibold">Coba Lagi</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}
