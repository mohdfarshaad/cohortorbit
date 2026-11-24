"use client";

import { useMarketplace } from "@/providers/MarketplaceProvider";

function useCart() {
  const {
    cart,
    cartCount,
    cartTotal,
    cartLoading,
    error,
    fetchCart,
    addToCart,
    removeFromCart,
    clearCart,
    isInCart,
    clearError,
  } = useMarketplace();

  return {
    cart,
    cartCount,
    cartTotal,
    loading: cartLoading,
    error,
    fetchCart,
    addToCart,
    removeFromCart,
    clearCart,
    isInCart,
    clearError,
  };
}

export default useCart;
