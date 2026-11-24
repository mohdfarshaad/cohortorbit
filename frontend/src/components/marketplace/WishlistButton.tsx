"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import useWishlist from "@/hooks/useWishlist";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

interface WishlistButtonProps {
  courseId: string;
  variant?: "icon" | "button";
  className?: string;
}

export function WishlistButton({
  courseId,
  variant = "icon",
  className,
}: WishlistButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { isWishlisted, toggleWishlist, loading } = useWishlist();
  const [busy, setBusy] = useState(false);

  const saved = isWishlisted(courseId);
  const busyState = busy || loading;

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      toast.info("Sign in to save courses to your wishlist.");
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role !== Role.STUDENT) {
      toast.info("Learner accounts can save courses to a wishlist.");
      return;
    }

    if (busyState) return;

    setBusy(true);
    const result = await toggleWishlist(courseId);
    setBusy(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(
      result.data?.saved
        ? "Saved to your wishlist."
        : "Removed from your wishlist.",
    );
  };

  const label = saved ? "Remove from wishlist" : "Save to wishlist";

  if (variant === "button") {
    return (
      <Button
        type="button"
        variant={saved ? "default" : "outline"}
        onClick={handleClick}
        disabled={busyState}
        aria-pressed={saved}
        aria-label={label}
        className={className}
      >
        <Heart className={`size-4 ${saved ? "fill-current" : ""}`} />
        {saved ? "Saved" : "Save"}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-sm"
      onClick={handleClick}
      disabled={busyState}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`rounded-full bg-background/90 shadow-sm backdrop-blur hover:bg-background ${className ?? ""}`}
    >
      <Heart className={`size-4 ${saved ? "fill-destructive text-destructive" : ""}`} />
    </Button>
  );
}
