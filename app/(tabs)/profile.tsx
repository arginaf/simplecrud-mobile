import { useAuthStore } from "@/lib/authStore";
import { router } from "expo-router";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  async function handleLogout() {
    await logout();
    router.replace("/(auth)/login");
  }

  const confirmLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: handleLogout,
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-900 p-4">
      <View className="flex p-3 border border-gray-500 rounded-2xl">
        <View className="bg-gray-800 rounded-2xl p-4 border border-gray-700 mb-4">
          <Text className="text-sm text-gray-400">Name</Text>
          <Text className="text-white font-medium">{user?.name}</Text>
        </View>

        <View className="bg-gray-800 rounded-2xl p-4 border border-gray-700 mb-4">
          <Text className="text-sm text-gray-400">Email</Text>
          <Text className="text-white font-medium">{user?.email}</Text>
        </View>
      </View>

      <TouchableOpacity
        className="bg-red-800 border border-gray-700 rounded-xl py-4 mt-5 items-center"
        onPress={() => {
          confirmLogout();
        }}
      >
        <Text className="text-gray-200 font-medium">Log out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
