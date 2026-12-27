"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  addToCart as addRequest,
  clearCart as clearRequest,
  getCart,
  getProduct,
  removeCartItem as removeRequest,
  updateCartItem as updateRequest,
} from "@/services/api";
import type { Product } from "@/types";
import { useAuth } from "./AuthContext";

export interface CartItem {
  product: Product;
  count: number;
  price: number;
}

interface CartContextValue {
  items: CartItem[];
  cartId: string | null;
  total: number;
  count: number;
  loading: boolean;
  refresh: () => Promise<void>;
  add: (productId: string) => Promise<void>;
  update: (productId: string, count: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) {
      setItems([]);
      setCartId(null);
      setTotal(0);
      return;
    }
    setLoading(true);
    try {
      const response = await getCart();
      const lines = response.data?.products ?? [];
      const resolved = await Promise.all(
        lines.map(async (line) => {
          if (typeof line.product === "string") {
            const product = await getProduct(line.product);
            return { product, count: line.count, price: line.price };
          }
          return { product: line.product, count: line.count, price: line.price };
        }),
      );
      setItems(resolved);
      setCartId(response.data?._id ?? response.cartId ?? null);
      setTotal(response.data?.totalCartPrice ?? 0);
    } catch {
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const add = useCallback(
    async (productId: string) => {
      await addRequest(productId);
      await refresh();
    },
    [refresh],
  );

  const update = useCallback(
    async (productId: string, count: number) => {
      await updateRequest(productId, count);
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (productId: string) => {
      await removeRequest(productId);
      await refresh();
    },
    [refresh],
  );

  const clear = useCallback(async () => {
    await clearRequest();
    await refresh();
  }, [refresh]);

  const count = items.reduce((sum, item) => sum + item.count, 0);

  const value = useMemo(
    () => ({ items, cartId, total, count, loading, refresh, add, update, remove, clear }),
    [items, cartId, total, count, loading, refresh, add, update, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
