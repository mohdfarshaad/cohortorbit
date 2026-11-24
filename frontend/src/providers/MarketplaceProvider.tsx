"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import { CartAPI } from "@/lib/api/cart.api";
import { WishlistAPI } from "@/lib/api/wishlist.api";
import {
  Cart,
  WishlistItem,
  WishlistToggleResponse,
} from "@/lib/types/cart.types";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

type ActionResult<T> = {
  data: T | null;
  error: string | null;
};

type MarketplaceContextType = {
  cart: Cart;
  wishlist: WishlistItem[];
  cartCount: number;
  cartTotal: number;
  wishlistCount: number;
  cartLoading: boolean;
  wishlistLoading: boolean;
  error: string | null;
  fetchCart: () => Promise<Cart | null>;
  addToCart: (courseId: string) => Promise<ActionResult<Cart>>;
  removeFromCart: (courseId: string) => Promise<ActionResult<Cart>>;
  clearCart: () => Promise<ActionResult<Cart>>;
  fetchWishlist: () => Promise<WishlistItem[] | null>;
  toggleWishlist: (
    courseId: string,
  ) => Promise<ActionResult<WishlistToggleResponse>>;
  removeFromWishlist: (
    courseId: string,
  ) => Promise<ActionResult<WishlistItem[]>>;
  isInCart: (courseId: string) => boolean;
  isWishlisted: (courseId: string) => boolean;
  clearError: () => void;
};

const emptyCart: Cart = { items: [], total: 0, count: 0 };

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(
  undefined,
);

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const [cart, setCart] = useState<Cart>(emptyCart);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canUseMarketplace = user?.role === Role.STUDENT;

  const fetchCart = useCallback(async () => {
    if (!canUseMarketplace) {
      setCart(emptyCart);
      return null;
    }

    try {
      setCartLoading(true);
      setError(null);
      const res = await CartAPI.getCart();
      setCart(res.data);
      return res.data;
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setCartLoading(false);
    }
  }, [canUseMarketplace]);

  const fetchWishlist = useCallback(async () => {
    if (!canUseMarketplace) {
      setWishlist([]);
      return null;
    }

    try {
      setWishlistLoading(true);
      setError(null);
      const res = await WishlistAPI.getWishlist();
      setWishlist(res.data);
      return res.data;
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setWishlistLoading(false);
    }
  }, [canUseMarketplace]);

  useEffect(() => {
    if (authLoading) return;

    if (canUseMarketplace) {
      void fetchCart();
      void fetchWishlist();
      return;
    }

    setCart(emptyCart);
    setWishlist([]);
    setError(null);
  }, [authLoading, canUseMarketplace, fetchCart, fetchWishlist]);

  const addToCart = useCallback(
    async (courseId: string): Promise<ActionResult<Cart>> => {
      if (!canUseMarketplace) {
        return {
          data: null,
          error: "Sign in with a learner account to add courses to your bag.",
        };
      }

      try {
        setCartLoading(true);
        setError(null);
        const res = await CartAPI.addItem(courseId);
        setCart(res.data);
        return { data: res.data, error: null };
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        return { data: null, error: message };
      } finally {
        setCartLoading(false);
      }
    },
    [canUseMarketplace],
  );

  const removeFromCart = useCallback(
    async (courseId: string): Promise<ActionResult<Cart>> => {
      if (!canUseMarketplace) {
        return { data: null, error: "Sign in to manage your bag." };
      }

      try {
        setCartLoading(true);
        setError(null);
        const res = await CartAPI.removeItem(courseId);
        setCart(res.data);
        return { data: res.data, error: null };
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        return { data: null, error: message };
      } finally {
        setCartLoading(false);
      }
    },
    [canUseMarketplace],
  );

  const clearCart = useCallback(async (): Promise<ActionResult<Cart>> => {
    if (!canUseMarketplace) {
      return { data: null, error: "Sign in to manage your bag." };
    }

    try {
      setCartLoading(true);
      setError(null);
      const res = await CartAPI.clear();
      setCart(res.data);
      return { data: res.data, error: null };
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      return { data: null, error: message };
    } finally {
      setCartLoading(false);
    }
  }, [canUseMarketplace]);

  const toggleWishlist = useCallback(
    async (courseId: string): Promise<ActionResult<WishlistToggleResponse>> => {
      if (!canUseMarketplace) {
        return {
          data: null,
          error: "Sign in with a learner account to save courses.",
        };
      }

      try {
        setWishlistLoading(true);
        setError(null);
        const res = await WishlistAPI.toggle(courseId);
        setWishlist(res.data.items);
        return { data: res.data, error: null };
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        return { data: null, error: message };
      } finally {
        setWishlistLoading(false);
      }
    },
    [canUseMarketplace],
  );

  const removeFromWishlist = useCallback(
    async (courseId: string): Promise<ActionResult<WishlistItem[]>> => {
      if (!canUseMarketplace) {
        return { data: null, error: "Sign in to manage your wishlist." };
      }

      try {
        setWishlistLoading(true);
        setError(null);
        const res = await WishlistAPI.remove(courseId);
        setWishlist(res.data);
        return { data: res.data, error: null };
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        return { data: null, error: message };
      } finally {
        setWishlistLoading(false);
      }
    },
    [canUseMarketplace],
  );

  const cartCourseIds = useMemo(
    () => new Set(cart.items.map((item) => item.courseId)),
    [cart.items],
  );

  const wishlistCourseIds = useMemo(
    () => new Set(wishlist.map((item) => item.courseId)),
    [wishlist],
  );

  const value = useMemo<MarketplaceContextType>(
    () => ({
      cart,
      wishlist,
      cartCount: cart.count,
      cartTotal: cart.total,
      wishlistCount: wishlist.length,
      cartLoading,
      wishlistLoading,
      error,
      fetchCart,
      addToCart,
      removeFromCart,
      clearCart,
      fetchWishlist,
      toggleWishlist,
      removeFromWishlist,
      isInCart: (courseId: string) => cartCourseIds.has(courseId),
      isWishlisted: (courseId: string) => wishlistCourseIds.has(courseId),
      clearError: () => setError(null),
    }),
    [
      cart,
      wishlist,
      cartLoading,
      wishlistLoading,
      error,
      fetchCart,
      addToCart,
      removeFromCart,
      clearCart,
      fetchWishlist,
      toggleWishlist,
      removeFromWishlist,
      cartCourseIds,
      wishlistCourseIds,
    ],
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return context;
}
