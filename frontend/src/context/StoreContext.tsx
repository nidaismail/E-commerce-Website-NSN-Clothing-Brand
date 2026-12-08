"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  apiFetch,
  clearAuthTokens,
  getAccessToken,
  setAuthTokens,
} from "@/lib/api";
import type { AuthResponse, Cart, CartItem, User, WishlistItem } from "@/lib/types";
import { DEMO_PRODUCTS } from "@/lib/demoCatalog";

const DEMO_CART_STORAGE_KEY = "nsn_demo_cart_items";

function buildLocalCart(items: CartItem[]): Cart {
  const subtotal = items.reduce((sum, it) => sum + Number(it.line_total), 0);
  const threshold = 5000;
  const shippingFee = subtotal === 0 || subtotal >= threshold ? 0 : 250;
  return {
    id: "local-demo-cart",
    session_token: "local-demo",
    items,
    item_count: items.reduce((sum, it) => sum + it.quantity, 0),
    subtotal,
    shipping_fee: shippingFee,
    free_shipping_threshold: threshold,
    total: subtotal + shippingFee,
    currency: "PKR",
  };
}

function loadLocalCartItems(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DEMO_CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function saveLocalCartItems(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(DEMO_CART_STORAGE_KEY, JSON.stringify(items));
}

function findDemoVariant(variantId: string) {
  for (const p of DEMO_PRODUCTS) {
    const v = p.variants.find((vr) => vr.id === variantId);
    if (v) return { product: p, variant: v };
  }
  return null;
}

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error";
}

interface StoreContextValue {
  user: User | null;
  authLoading: boolean;
  cart: Cart | null;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistIds: Set<string>;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (variantId: string, quantity?: number) => Promise<void>;
  updateCartItem: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  loginWithResponse: (res: AuthResponse) => Promise<void>;
  logout: () => Promise<void>;
  notify: (text: string, type?: "success" | "error") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, type: "success" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const data = await apiFetch<Cart>("/cart");
      setCart(data);
    } catch {
      setCart(buildLocalCart(loadLocalCartItems()));
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!getAccessToken()) {
      setWishlistIds(new Set());
      return;
    }
    try {
      const items = await apiFetch<WishlistItem[]>("/wishlist");
      setWishlistIds(new Set(items.map((w) => w.product.id)));
    } catch {
      setWishlistIds(new Set());
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      const token = getAccessToken();
      if (token) {
        try {
          const me = await apiFetch<User>("/auth/me");
          if (active) setUser(me);
        } catch {
          clearAuthTokens();
          if (active) setUser(null);
        }
      }
      if (active) setAuthLoading(false);
      await refreshCart();
      if (getAccessToken()) {
        await refreshWishlist();
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [refreshCart, refreshWishlist]);

  const loginWithResponse = useCallback(
    async (res: AuthResponse) => {
      setAuthTokens(res.access_token, res.refresh_token);
      setUser(res.user);
      await Promise.all([refreshCart(), refreshWishlist()]);
    },
    [refreshCart, refreshWishlist]
  );

  const logout = useCallback(async () => {
    clearAuthTokens();
    setUser(null);
    setWishlistIds(new Set());
    await refreshCart();
    notify("Signed out successfully");
  }, [refreshCart, notify]);

  const addToCart = useCallback(
    async (variantId: string, quantity = 1) => {
      const isDemoVariant = variantId.startsWith("var-");
      if (!isDemoVariant) {
        try {
          const updated = await apiFetch<Cart>("/cart/items", {
            method: "POST",
            body: JSON.stringify({ variant_id: variantId, quantity }),
          });
          setCart(updated);
          setCartOpen(true);
          notify("Added to your bag");
          return;
        } catch (err) {
          if (!(err instanceof TypeError)) {
            notify(err instanceof Error ? err.message : "Could not add item", "error");
            return;
          }
        }
      }

      // Local fallback cart when viewing demo catalog or when FastAPI backend is offline
      const match = findDemoVariant(variantId);
      if (!match) {
        notify("Please start the FastAPI backend (port 8000) to add live DB items", "error");
        return;
      }
      const { product, variant } = match;
      const unitPrice = Number(variant.price_override ?? product.base_price);
      const existingItems = loadLocalCartItems();
      const idx = existingItems.findIndex((i) => i.variant_id === variant.id);
      if (idx >= 0) {
        const nextQty = Math.min(existingItems[idx].quantity + quantity, variant.stock_qty);
        existingItems[idx] = {
          ...existingItems[idx],
          quantity: nextQty,
          line_total: unitPrice * nextQty,
        };
      } else {
        const qty = Math.min(quantity, variant.stock_qty);
        existingItems.push({
          id: `local-${variant.id}`,
          variant_id: variant.id,
          product_id: product.id,
          product_name: product.name,
          product_slug: product.slug,
          product_image: product.primary_image,
          sku: variant.sku,
          size: variant.size,
          color_name: variant.color_name,
          color_hex: variant.color_hex,
          unit_price: unitPrice,
          quantity: qty,
          line_total: unitPrice * qty,
          stock_qty: variant.stock_qty,
        });
      }
      saveLocalCartItems(existingItems);
      setCart(buildLocalCart(existingItems));
      setCartOpen(true);
      notify("Added to your bag");
    },
    [notify]
  );

  const updateCartItem = useCallback(
    async (itemId: string, quantity: number) => {
      if (itemId.startsWith("local-")) {
        const items = loadLocalCartItems();
        const next =
          quantity <= 0
            ? items.filter((i) => i.id !== itemId)
            : items.map((i) =>
                i.id === itemId
                  ? { ...i, quantity, line_total: Number(i.unit_price) * quantity }
                  : i
              );
        saveLocalCartItems(next);
        setCart(buildLocalCart(next));
        return;
      }
      try {
        const updated = await apiFetch<Cart>(`/cart/items/${itemId}`, {
          method: "PATCH",
          body: JSON.stringify({ quantity }),
        });
        setCart(updated);
      } catch (err) {
        notify(err instanceof Error ? err.message : "Could not update quantity", "error");
      }
    },
    [notify]
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      if (itemId.startsWith("local-")) {
        const next = loadLocalCartItems().filter((i) => i.id !== itemId);
        saveLocalCartItems(next);
        setCart(buildLocalCart(next));
        notify("Removed from bag");
        return;
      }
      try {
        const updated = await apiFetch<Cart>(`/cart/items/${itemId}`, {
          method: "DELETE",
        });
        setCart(updated);
        notify("Removed from bag");
      } catch (err) {
        notify(err instanceof Error ? err.message : "Could not remove item", "error");
      }
    },
    [notify]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        notify("Sign in to save items to your wishlist", "error");
        return;
      }
      const isSaved = wishlistIds.has(productId);
      try {
        if (isSaved) {
          await apiFetch(`/wishlist/${productId}`, { method: "DELETE" });
          setWishlistIds((prev) => {
            const next = new Set(prev);
            next.delete(productId);
            return next;
          });
          notify("Removed from wishlist");
        } else {
          await apiFetch(`/wishlist/${productId}`, { method: "POST" });
          setWishlistIds((prev) => new Set(prev).add(productId));
          notify("Saved to wishlist");
        }
      } catch (err) {
        notify(err instanceof Error ? err.message : "Wishlist update failed", "error");
      }
    },
    [user, wishlistIds, notify]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        cartOpen,
        setCartOpen,
        wishlistIds,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartItem,
        removeCartItem,
        toggleWishlist,
        loginWithResponse,
        logout,
        notify,
      }}
    >
      {children}
      {/* Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg px-4 py-3 text-sm font-medium shadow-lg transition-all ${
              t.type === "error"
                ? "bg-red-900 text-white"
                : "bg-ink text-ivory"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
