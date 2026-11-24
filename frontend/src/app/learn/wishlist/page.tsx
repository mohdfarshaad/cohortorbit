"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Heart,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { RatingStars } from "@/components/reviews/RatingStars";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import useCart from "@/hooks/useCart";
import useEnrollment from "@/hooks/useEnrollment";
import useWishlist from "@/hooks/useWishlist";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function WishlistPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    wishlist,
    loading: wishlistLoading,
    fetchWishlist,
    removeFromWishlist,
  } = useWishlist();
  const { addToCart, isInCart, loading: cartLoading } = useCart();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();

  const [removingId, setRemovingId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login?next=%2Flearn%2Fwishlist");
      return;
    }

    if (user.role !== Role.STUDENT) {
      router.replace("/learn");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || user?.role !== Role.STUDENT) return;

    void fetchWishlist();
    void getStudentCourses();
  }, [authLoading, user, fetchWishlist, getStudentCourses]);

  const handleRemove = async (courseId: string) => {
    setRemovingId(courseId);
    const result = await removeFromWishlist(courseId);
    setRemovingId(null);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Removed from your wishlist.");
  };

  const handleAddToCart = async (courseId: string) => {
    setAddingId(courseId);
    const result = await addToCart(courseId);
    setAddingId(null);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Course added to your bag.");
  };

  if (authLoading || (wishlistLoading && wishlist.length === 0)) {
    return <WishlistSkeleton />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <Heart className="size-4" />
            Saved for later
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            Your wishlist
          </h1>
          <p className="mt-2 text-muted-foreground">
            {wishlist.length > 0
              ? `${wishlist.length} ${
                  wishlist.length === 1 ? "course" : "courses"
                } saved. Add them to your bag when you're ready.`
              : "Save courses you want to come back to."}
          </p>
        </div>

        <Button asChild variant="outline">
          <Link href="/learn/catalog">
            Browse courses
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </header>

      {wishlist.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
              <Heart className="size-7 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-semibold">Nothing saved yet</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Tap the heart on any course to keep it here while you decide.
              </p>
            </div>
            <Button asChild>
              <Link href="/learn/catalog">
                Explore courses
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.map((item) => {
            const course = item.course;
            const enrolled = enrolledCourseIds.includes(course.id);
            const inCart = isInCart(course.id);
            const reviewCount = course.reviewCount ?? 0;
            const averageRating = course.averageRating ?? 0;
            const courseHref = enrolled
              ? `/learn/courses/${course.slug}`
              : `/learn/catalog/${course.slug}`;

            return (
              <Card
                key={item.id}
                className="group flex h-full flex-col overflow-hidden"
              >
                <div className="relative">
                  <Link
                    href={courseHref}
                    className="relative block aspect-[16/10] overflow-hidden bg-muted"
                    aria-label={`View ${course.title}`}
                  >
                    <Image
                      src={
                        course.thumbnailUrl ||
                        "/images/thumbnail_placeholder.jpeg"
                      }
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>

                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    className="absolute right-3 top-3 rounded-full bg-background/90 shadow-sm backdrop-blur hover:bg-background"
                    aria-label={`Remove ${course.title} from wishlist`}
                    disabled={removingId === course.id}
                    onClick={() => void handleRemove(course.id)}
                  >
                    <Heart className="size-4 fill-destructive text-destructive" />
                  </Button>
                </div>

                <CardContent className="flex flex-1 flex-col gap-3 p-4">
                  <div className="space-y-1">
                    <Link
                      href={courseHref}
                      className="line-clamp-2 font-semibold leading-6 hover:underline"
                    >
                      {course.title}
                    </Link>
                    {course.instructor?.fullName && (
                      <p className="text-sm text-muted-foreground">
                        {course.instructor.fullName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    {reviewCount > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <RatingStars rating={averageRating} size="sm" />
                        <span className="font-medium text-foreground">
                          {averageRating.toFixed(1)}
                        </span>
                        <span>({reviewCount})</span>
                      </span>
                    )}
                    {typeof course.lessonCount === "number" &&
                      course.lessonCount > 0 && (
                        <span>
                          {course.lessonCount}{" "}
                          {course.lessonCount === 1 ? "lesson" : "lessons"}
                        </span>
                      )}
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      {course.price > 0
                        ? `₹${course.price.toLocaleString("en-IN")}`
                        : "Free"}
                    </span>

                    {enrolled ? (
                      <Button asChild size="sm">
                        <Link href={`/learn/courses/${course.slug}`}>
                          <BookOpen className="mr-2 size-4" />
                          Continue
                        </Link>
                      </Button>
                    ) : course.price === 0 ? (
                      <Button asChild size="sm">
                        <Link href={`/learn/catalog/${course.slug}`}>
                          Join free
                        </Link>
                      </Button>
                    ) : inCart ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href="/learn/cart">
                          <ShoppingBag className="mr-2 size-4" />
                          In bag
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={addingId === course.id || cartLoading}
                        onClick={() => void handleAddToCart(course.id)}
                      >
                        <ShoppingBag className="mr-2 size-4" />
                        {addingId === course.id ? "Adding..." : "Add to bag"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {wishlist.length > 0 && (
        <div className="flex justify-center">
          <Button
            asChild
            variant="ghost"
            className="text-muted-foreground"
          >
            <Link href="/learn/catalog">
              <Trash2 className="mr-2 size-4" />
              Looking for something else? Keep browsing
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}

function WishlistSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <div className="space-y-2">
        <div className="h-4 w-28 rounded bg-muted" />
        <div className="h-9 w-56 rounded bg-muted" />
        <div className="h-4 w-80 max-w-full rounded bg-muted" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="overflow-hidden">
            <div className="aspect-[16/10] bg-muted" />
            <CardContent className="space-y-3 p-4">
              <div className="h-5 w-3/4 rounded bg-muted" />
              <div className="h-4 w-1/2 rounded bg-muted" />
              <div className="h-8 w-full rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
