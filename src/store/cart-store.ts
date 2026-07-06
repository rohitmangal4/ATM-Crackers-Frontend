"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "./auth-store";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

async function apiCall(url: string, method: string, body?: any) {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("access_token");
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE_URL}${url}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return null;
  }
}

export interface CartProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: CartProduct, quantity?: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getSubtotal: () => number;
  getItemCount: () => number;
  loadCart: () => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: async (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.product.id === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product.id === product.id
                  ? {
                      ...i,
                      quantity: Math.min(
                        i.quantity + quantity,
                        i.product.stockQuantity,
                      ),
                    }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { product, quantity: Math.min(quantity, product.stockQuantity) },
            ],
          };
        });

        // Sync with API if logged in
        if (useAuthStore.getState().isAuthenticated) {
          await apiCall("/orders/cart/add", "POST", {
            productId: product.id,
            quantity,
          });
        }
      },

      removeItem: async (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
        }));

        // Sync with API if logged in
        if (useAuthStore.getState().isAuthenticated) {
          await apiCall(`/orders/cart/remove/${productId}`, "DELETE");
        }
      },

      updateQuantity: async (productId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => i.product.id !== productId),
            };
          }
          return {
            items: state.items.map((i) =>
              i.product.id === productId
                ? {
                    ...i,
                    quantity: Math.min(quantity, i.product.stockQuantity),
                  }
                : i,
            ),
          };
        });

        // Sync with API if logged in
        if (useAuthStore.getState().isAuthenticated) {
          await apiCall("/orders/cart/update", "PUT", { productId, quantity });
        }
      },

      clearCart: async () => {
        set({ items: [] });

        // Sync with API if logged in
        if (useAuthStore.getState().isAuthenticated) {
          await apiCall("/orders/cart/clear", "DELETE");
        }
      },

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0,
        );
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      loadCart: async () => {
        if (!useAuthStore.getState().isAuthenticated) return;
        const cartData = await apiCall("/orders/cart/me", "GET");
        if (cartData && cartData.items) {
          const items = cartData.items.map((item: any) => ({
            product: {
              id: item.product.id,
              name: item.product.name,
              slug: item.product.slug,
              price: Number(item.product.price),
              stockQuantity: item.product.stockQuantity,
              imageUrl:
                item.product.images?.find((img: any) => img.isPrimary)?.url ||
                item.product.images?.[0]?.url,
            },
            quantity: item.quantity,
          }));
          set({ items });
        }
      },
    }),
    {
      name: "atm-cart",
    },
  ),
);

