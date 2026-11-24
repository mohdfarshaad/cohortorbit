"use client";

import { useMarketplace } from "@/providers/MarketplaceProvider";

function useWishlist() {
  const {
    wishlist,
    wishlistCount,
    wishlistLoading,
    error,
    fetchWishlist,
    toggleWishlist,
    removeFromWishlist,
    isWishlisted,
    clearError,
  } = useMarketplace();

  return {
    wishlist,
    wishlistCount,
    loading: wishlistLoading,
    error,
    fetchWishlist,
    toggleWishlist,
    removeFromWishlist,
    isWishlisted,
    clearError,
  };
}

export default useWishlist;
