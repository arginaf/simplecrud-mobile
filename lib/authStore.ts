import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { api } from "./api";

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  isLoading: true,

  loadSession: async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      const userRaw = await AsyncStorage.getItem("user");

      if (token && userRaw) {
        set({ token, user: JSON.parse(userRaw) as User, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    const res = await api.post<{ access_token: string; user: User }>(
      "/auth/login",
      { email, password },
    );
    await AsyncStorage.setItem("access_token", res.access_token);
    await AsyncStorage.setItem("user", JSON.stringify(res.user));
    set({ token: res.access_token, user: res.user });
  },

  logout: async () => {
    await AsyncStorage.removeItem("access_token");
    await AsyncStorage.removeItem("user");
    set({ token: null, user: null });
  },
}));
