"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getFriendlyErrorMessage } from "@/lib/utils";
import { cartService } from "@/services/cart.service";
import type { Cart, CartItem } from "@/types/cart.types";
import { useAuthContext } from "./auth-provider";
import { useToastContext } from "./toast-provider";

interface CartContextValue {
  cart: Cart | null;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  refreshCart: () => Promise<void>;
  addItem: (foodId: string, quantity?: number) => Promise<boolean>;
  updateQuantity: (foodId: string, quantity: number) => Promise<void>;
  removeItem: (foodId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role } = useAuthContext();
  const toast = useToastContext();
  const [rawCart, setRawCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isCustomer = isAuthenticated && role === "customer";

  const refreshCart = useCallback(async () => {
    if (!isCustomer) {
      setRawCart(null);
      return;
    }
    setIsLoading(true);
    try {
      const data = await cartService.getMyCart();
      setRawCart(data);
    } catch {
      setRawCart(null);
    } finally {
      setIsLoading(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    if (!isCustomer) return;
    let active = true;
    cartService
      .getMyCart()
      .then((data) => {
        if (active) setRawCart(data);
      })
      .catch(() => {
        if (active) setRawCart(null);
      });
    return () => {
      active = false;
    };
  }, [isCustomer]);

  const cart = isCustomer ? rawCart : null;

  const addItem = useCallback(
    async (foodId: string, quantity = 1) => {
      if (!isCustomer) {
        toast.info(
          "Please sign in",
          "Log in with a customer account to add items to your cart.",
        );
        return false;
      }
      try {
        const updated = await cartService.addToCart({ foodId, quantity });
        setRawCart(updated);
        toast.success("Added to your cart", "You can review or adjust items in your cart.");
        return true;
      } catch (err) {
        toast.error(
          "Couldn't add item to cart",
          getFriendlyErrorMessage(err, "Please try adding this item again."),
        );
        return false;
      }
    },
    [isCustomer, toast],
  );

  const updateQuantity = useCallback(
    async (foodId: string, quantity: number) => {
      try {
        if (quantity <= 0) {
          const updated = await cartService.removeItem(foodId);
          setRawCart(updated);
          toast.info("Item removed", "The item was removed from your cart.");
          return;
        }
        const updated = await cartService.updateItemQuantity(foodId, {
          quantity,
        });
        setRawCart(updated);
      } catch (err) {
        toast.error(
          "Couldn't update quantity",
          getFriendlyErrorMessage(err, "Please try updating the quantity again."),
        );
      }
    },
    [toast],
  );

  const removeItem = useCallback(
    async (foodId: string) => {
      try {
        const updated = await cartService.removeItem(foodId);
        setRawCart(updated);
        toast.info("Item removed", "That item has been removed from your cart.");
      } catch (err) {
        toast.error(
          "Couldn't remove item",
          getFriendlyErrorMessage(err, "Please try removing the item again."),
        );
      }
    },
    [toast],
  );

  const clearCart = useCallback(async () => {
    try {
      await cartService.clearCart();
      setRawCart({ items: [], subtotal: 0, totalAmount: 0, totalItems: 0 });
      toast.info("Cart cleared", "All items have been removed from your cart.");
    } catch (err) {
      toast.error(
        "Couldn't clear cart",
        getFriendlyErrorMessage(err, "Please try clearing your cart again."),
      );
    }
  }, [toast]);

  const items = useMemo(() => cart?.items ?? [], [cart]);

  const itemCount = useMemo(
    () =>
      cart?.totalItems ??
      items.reduce((sum, item) => sum + (item.quantity || 0), 0),
    [cart?.totalItems, items],
  );

  const subtotal = useMemo(() => {
    if (typeof cart?.subtotal === "number") return cart.subtotal;
    if (typeof cart?.totalAmount === "number") return cart.totalAmount;
    return items.reduce((sum, item) => {
      const unit =
        item.unitPrice ??
        item.price ??
        item.food?.discountPrice ??
        item.food?.price ??
        0;
      return sum + Number(unit) * (item.quantity || 0);
    }, 0);
  }, [cart?.subtotal, cart?.totalAmount, items]);

  return (
    <CartContext.Provider
      value={{
        cart,
        items,
        itemCount,
        subtotal,
        isLoading,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCartContext must be used within CartProvider");
  }
  return ctx;
}
