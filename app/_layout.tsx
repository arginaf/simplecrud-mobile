import { useAuthStore } from "@/lib/authStore";
import { Stack, router } from "expo-router";
import { cssInterop } from "nativewind";
import { useEffect } from "react";
import { ActivityIndicator, View as RNView } from "react-native";
import "../global.css";

const View = cssInterop(RNView, { className: "style" });

export default function RootLayout() {
  const { isLoading, loadSession, token } = useAuthStore();

  useEffect(() => {
    void loadSession();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (token) {
        router.replace("/(tabs)/posts");
      } else {
        router.replace("/(auth)/login");
      }
    }
  }, [isLoading, token]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-gray-900">
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View className="flex-1">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="post-form"
          options={{
            presentation: "fullScreenModal",
            animation: "slide_from_bottom",
            headerShown: false,
            gestureEnabled: false,
          }}
        />
      </Stack>
    </View>
  );
}
