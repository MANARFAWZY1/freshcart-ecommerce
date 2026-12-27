"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  addToWishlist as addRequest,
  getWishlist,
  removeFromWishlist as removeRequest,
} from "@/services/api";
import type { Product } from "@/types";
import { useAuth } from "./AuthContext";

interface WishlistContextValue {
  products: Product[];
  ids: string[];
  loading: boolean;
  refresh: () => Promise<void>;
  toggle: (productId: string) => Promise<boolean>;
  remove: (productId: string) => Promise<void>;
  has: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const response = await getWishlist();
      const list = (response.data ?? []).filter((item): item is Product => typeof item !== "string");
      setProducts(list);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toggle = useCallback(
    async (productId: string) => {
      const exists = products.some((product) => product._id === productId);
      if (exists) {
        await removeRequest(productId);
      } else {
        await addRequest(productId);
      }
      await refresh();
      return !exists;
    },
    [products, refresh],
  );

  const remove = useCallback(
    async (productId: string) => {
      await removeRequest(productId);
      await refresh();
    },
    [refresh],
  );

  const ids = products.map((product) => product._id);
  const has = useCallback((productId: string) => ids.includes(productId), [ids]);

  const value = useMemo(
    () => ({ products, ids, loading, refresh, toggle, remove, has }),
    [products, ids, loading, refresh, toggle, remove, has],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside WishlistProvider");
  return context;
}
