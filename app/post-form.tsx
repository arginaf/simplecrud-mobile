import { api } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PostFormScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    content?: string;
  }>();
  const isEditing = !!params.id;

  const [title, setTitle] = useState(params.title ?? "");
  const [content, setContent] = useState(params.content ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!title.trim() || !content.trim()) {
      return Alert.alert("Error", "Title and content are required");
    }
    setLoading(true);
    try {
      if (isEditing) {
        await api.patch(`/posts/${params.id}`, { title, content });
      } else {
        await api.post("/posts", { title, content });
      }
      router.back();
    } catch (e: unknown) {
      Alert.alert(
        "Error",
        e instanceof Error ? e.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-white dark:bg-gray-900"
    >
      <View className="flex-grow-1 px-5 pt-16">
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={22} color="#6366f1" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900 dark:text-white">
            {isEditing ? "Edit post" : "New post"}
          </Text>
        </View>
      </View>
      <ScrollView className="flex-grow-1 px-5 pt-1">
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Title
        </Text>
        <TextInput
          className="border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 mb-4 text-gray-900 dark:text-gray-100"
          placeholder="Post title"
          placeholderTextColor="#6b7280"
          value={title}
          onChangeText={setTitle}
        />

        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Content
        </Text>
        <TextInput
          className="border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 mb-6 text-gray-900 dark:text-gray-100"
          placeholder="Write your post…"
          placeholderTextColor="#6b7280"
          multiline
          numberOfLines={8}
          textAlignVertical="top"
          value={content}
          onChangeText={setContent}
          style={{ minHeight: 160 }}
        />

        <TouchableOpacity
          className="bg-indigo-500 rounded-xl py-4 items-center"
          onPress={() => {
            void handleSubmit();
          }}
          disabled={loading}
        >
          <Text className="text-white font-semibold text-base">
            {loading ? "Saving…" : isEditing ? "Update post" : "Publish post"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
