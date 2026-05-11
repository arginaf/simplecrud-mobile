import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/authStore";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);

  async function handleRegister() {
    if (!name || !email || !password)
      return Alert.alert("Error", "Fill in all fields");
    setLoading(true);
    try {
      await api.post("/users", {
        name,
        email: email.trim().toLowerCase(),
        password,
      });
      await login(email.trim().toLowerCase(), password);
      router.replace("/(tabs)/posts");
    } catch (e: unknown) {
      Alert.alert(
        "Registration failed",
        e instanceof Error ? e.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-white"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 justify-center px-6 py-12">
          <Text className="text-3xl font-bold text-gray-900 mb-2">
            Create account
          </Text>
          <Text className="text-gray-500 mb-8">Join SimpleCRUD today</Text>

          <Text className="text-sm font-medium text-gray-700 mb-1">Name</Text>
          <TextInput
            className="border border-gray-300 rounded-xl px-4 py-3 mb-4 text-gray-900"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
          />

          <Text className="text-sm font-medium text-gray-700 mb-1">Email</Text>
          <TextInput
            className="border border-gray-300 rounded-xl px-4 py-3 mb-4 text-gray-900"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <Text className="text-sm font-medium text-gray-700 mb-1">
            Password
          </Text>
          <TextInput
            className="border border-gray-300 rounded-xl px-4 py-3 mb-6 text-gray-900"
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            className="bg-indigo-500 rounded-xl py-4 items-center"
            onPress={() => {
              void handleRegister();
            }}
            disabled={loading}
          >
            <Text className="text-white font-semibold text-base">
              {loading ? "Creating account…" : "Sign up"}
            </Text>
          </TouchableOpacity>

          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-500">Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text className="text-indigo-500 font-medium">Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
