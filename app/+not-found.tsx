import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";

export default function NotFoundScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-background p-6">
      <Text className="text-4xl mb-2">404</Text>
      <Text className="text-xl font-bold text-text-primary mb-4">Halaman tidak ditemukan</Text>
      <Pressable onPress={() => router.replace("/")} className="bg-primary px-6 py-3 rounded-xl">
        <Text className="text-white font-semibold">Kembali ke Beranda</Text>
      </Pressable>
    </View>
  );
}
