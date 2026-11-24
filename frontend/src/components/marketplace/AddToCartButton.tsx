"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import useCart from "@/hooks/useCart";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

interface AddToCartButtonProps {
  courseId: string;
  price: number;
  className?: string;
  size?: "default" | "sm" | "lg";
  variant?: "default" | "outline" | "secondary";
}

export function AddToCartButton({
  courseId,
  price,
  className,
  size = "lg",
  variant = "default",
}: AddToCartButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { addToCart, isInCart, loading } = useCart();
  const [added, setAdded] = useState(false);

  const inCart = isInCart(courseId);

  if (inCart || added) {
    return (
      <Button asChild size={size} variant="outline" className={className}>
        <Link href="/learn/cart">
          <Check className="size-4" />
          In your bag
        </Link>
      </Button>
    );
  }

  const handleClick = async () => {
    if (!user) {
      toast.info("Sign in to add courses to your bag.");
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role !== Role.STUDENT) {
      toast.info("Learner accounts can add courses to a bag.");
      return;
    }

    if (price <= 0) {
      toast.info("This course is free. Join it from the course page.");
      return;
    }

    const result = await addToCart(courseId);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    setAdded(true);
    toast.success("Course added to your bag.");
  };

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className}
      onClick={handleClick}
      disabled={loading}
    >
      <ShoppingBag className="size-4" />
      Add to bag
    </Button>
  );
}
