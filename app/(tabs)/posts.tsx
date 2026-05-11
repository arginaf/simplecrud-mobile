import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/authStore";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Post {
  id: string;
  title: string;
  content: string;
  user_id: string;
  user?: { id: string; name: string; email: string };
  created_at: string;
}

export default function PostsScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const user = useAuthStore((s) => s.user);

  const fetchPosts = useCallback(async () => {
    try {
      const data = await api.get<Post[]>("/posts");
      setPosts(data);
    } catch (e: unknown) {
      Alert.alert(
        "Error",
        e instanceof Error ? e.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void fetchPosts();
    }, [fetchPosts]),
  );

  async function deletePost(id: string) {
    Alert.alert("Delete post", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/posts/${id}`);
            setPosts((prev) => prev.filter((p) => p.id !== id));
          } catch (e: unknown) {
            Alert.alert(
              "Error",
              e instanceof Error ? e.message : "Something went wrong",
            );
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#6366f1" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void fetchPosts();
            }}
          />
        }
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <View className="items-center mt-20">
            <Text className="text-gray-400 text-lg">No posts yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="bg-gray-900 rounded-2xl p-4 border border-gray-400">
            <Text className="text-base font-semibold text-gray-200 mb-1">
              {item.title}
            </Text>
            <Text className="text-gray-500 text-sm mb-3" numberOfLines={5}>
              {item.content}
            </Text>
            <View className="flex-row items-center justify-between">
              <Text className="text-xs text-gray-400">
                by {item.user?.name ?? "Unknown"}
              </Text>
              {user && item.user_id === user.id && (
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    className="bg-indigo-600 px-3 py-1 rounded-lg"
                    onPress={() =>
                      router.push({
                        pathname: "/post-form",
                        params: {
                          id: item.id,
                          title: item.title,
                          content: item.content,
                        },
                      })
                    }
                  >
                    <Text className="text-indigo-50 text-xs font-medium">
                      Edit
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="bg-red-500 px-3 py-1 rounded-lg"
                    onPress={() => {
                      void deletePost(item.id);
                    }}
                  >
                    <Text className="text-red-50 text-xs font-medium">
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        )}
      />
      {user && (
        <TouchableOpacity
          className="absolute bottom-6 right-6 bg-indigo-500 w-14 h-14 rounded-full items-center justify-center"
          onPress={() => router.push("/post-form")}
        >
          <Text className="text-white text-3xl font-light">+</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}
