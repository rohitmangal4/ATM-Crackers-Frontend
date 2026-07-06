"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      login: (user, token) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("access_token", token);
          document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax; Secure`;
          document.cookie = `role=${user.role}; path=/; max-age=86400; SameSite=Lax; Secure`;
        }
        set({ user, accessToken: token, isAuthenticated: true });
      },
      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token");
          document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        }
        set({ user: null, accessToken: null, isAuthenticated: false });
      },
      updateUser: (data) =>
        set((state) => {
          const newUser = state.user ? { ...state.user, ...data } : null;
          if (newUser && typeof window !== "undefined") {
            document.cookie = `role=${newUser.role}; path=/; max-age=86400; SameSite=Lax; Secure`;
          }
          return { user: newUser };
        }),
    }),
    {
      name: "atm-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
