"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  LockKeyhole,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { RatingStars } from "@/components/reviews/RatingStars";
import BillingModal from "@/components/settings/BillingModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useBilling from "@/hooks/useBilling";
import useCart from "@/hooks/useCart";
import useEnrollment from "@/hooks/useEnrollment";
import useOrder from "@/hooks/useOrders";
import useRazorpay, { RazorpayResponse } from "@/hooks/useRazorpay";
import useUser from "@/hooks/useUser";
import { CreateBillingDTO } from "@/lib/schemas/order.schema";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function CartPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    cart,
    loading: cartLoading,
    fetchCart,
    removeFromCart,
    clearCart,
  } = useCart();
  const { profile, fetchProfile } = useUser();
  const {
    billingAddress,
    loading: billingLoading,
    getBillingAddress,
    createBillingAddress,
    updateBillingAddress,
  } = useBilling();
  const { checkoutCart, verifyOrder } = useOrder();
  const { getStudentCourses } = useEnrollment();
  const { openCheckout } = useRazorpay();

  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [removingCourseId, setRemovingCourseId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login?next=%2Flearn%2Fcart");
      return;
    }

    if (user.role !== Role.STUDENT) {
      router.replace("/learn");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || user?.role !== Role.STUDENT) return;

    void fetchCart();
    void fetchProfile();
    void getBillingAddress();
  }, [
    authLoading,
    user,
    fetchCart,
    fetchProfile,
    getBillingAddress,
  ]);

  const handleRemove = async (courseId: string) => {
    setRemovingCourseId(courseId);
    const result = await removeFromCart(courseId);
    setRemovingCourseId(null);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Course removed from your bag.");
  };

  const handleClear = async () => {
    setClearing(true);
    const result = await clearCart();
    setClearing(false);
    setClearDialogOpen(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Your bag is empty now.");
  };

  const handleCreateBilling = async (data: CreateBillingDTO) => {
    const res = await createBillingAddress({
      ...data,
      email: profile?.email || data.email,
      phone: profile?.phone || data.phone,
    });

    if (!res) {
      toast.error("Failed to save billing details.");
      return;
    }

    toast.success("Billing details saved.");
    setBillingModalOpen(false);
  };

  const handleEditBilling = async (data: CreateBillingDTO) => {
    if (!billingAddress?.id) return;

    const res = await updateBillingAddress(billingAddress.id, {
      ...data,
      email: profile?.email || data.email,
      phone: profile?.phone || data.phone,
    });

    if (!res) {
      toast.error("Failed to update billing details.");
      return;
    }

    toast.success("Billing details updated.");
    setBillingModalOpen(false);
  };

  const handleCheckout = async () => {
    if (!cart.items.length || checkingOut) return;

    if (!billingAddress) {
      toast.error("Add your billing details before checking out.");
      setBillingModalOpen(true);
      return;
    }

    if (!profile) {
      toast.error("Your profile is still loading. Please try again.");
      return;
    }

    setCheckingOut(true);
    setSubmitting(true);

    const result = await checkoutCart({
      billingAddressId: billingAddress.id,
      notes: `Cart checkout for ${cart.count} ${
        cart.count === 1 ? "course" : "courses"
      }`,
    });

    if (!result) {
      toast.error("We couldn't start checkout. Please try again.");
      setCheckingOut(false);
      setSubmitting(false);
      return;
    }

    if (!result.requiresPayment) {
      await Promise.all([fetchCart(), getStudentCourses()]);
      toast.success("You're enrolled in the free courses in your bag.");
      setCheckingOut(false);
      setSubmitting(false);
      router.push("/learn/courses");
      return;
    }

    if (!result.razorpayOrder) {
      toast.error("Payment could not be initialized. Please try again.");
      setCheckingOut(false);
      setSubmitting(false);
      return;
    }

    try {
      await openCheckout({
        orderId: result.razorpayOrder.id,
        amount: result.razorpayOrder.amount,
        currency: result.razorpayOrder.currency,
        name: "Cohort Orbit",
        description: `${cart.count} ${
          cart.count === 1 ? "course" : "courses"
        } from your bag`,
        prefill: {
          name: profile.fullName,
          email: profile.email,
          contact: profile.phone || "",
        },
        notes: {
          address: billingAddress.address,
        },
        onSuccess: async (response: RazorpayResponse) => {
          const verified = await verifyOrder({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });

          if (!verified) {
            toast.error(
              "Payment verification failed. Please contact support with your receipt.",
            );
            setCheckingOut(false);
            setSubmitting(false);
            return;
          }

          await Promise.all([fetchCart(), getStudentCourses()]);
          toast.success("Payment successful. Your courses are ready.");
          router.push("/learn/courses");
        },
        onClose: () => {
          setCheckingOut(false);
          setSubmitting(false);
          toast.info("Payment cancelled.");
        },
      });
    } catch {
      toast.error("Payment gateway could not be loaded. Please try again.");
      setCheckingOut(false);
      setSubmitting(false);
    }
  };

  if (authLoading || (cartLoading && cart.items.length === 0)) {
    return <CartSkeleton />;
  }

  if (!cart.items.length) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16">
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
              <ShoppingBag className="size-7 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold">Your bag is empty</h1>
              <p className="max-w-md text-sm text-muted-foreground">
                Add a course to your bag, or save one to your wishlist and come
                back when you&apos;re ready.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/learn/catalog">
                  Browse courses
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/learn/wishlist">View wishlist</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <header className="space-y-2">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/learn/catalog">
            <ArrowLeft className="mr-2 size-4" />
            Keep browsing
          </Link>
        </Button>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Your bag</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
              {cart.count} {cart.count === 1 ? "course" : "courses"} ready to
              learn
            </h1>
            <p className="mt-2 text-muted-foreground">
              Review your courses, then check out securely.
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={() => setClearDialogOpen(true)}
          >
            <Trash2 className="size-4" />
            Clear bag
          </Button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-4">
          {cart.items.map((item) => {
            const course = item.course;
            const reviewCount = course.reviewCount ?? 0;
            const averageRating = course.averageRating ?? 0;

            return (
              <Card key={item.id}>
                <CardContent className="flex gap-4 p-4 sm:p-5">
                  <Link
                    href={`/learn/catalog/${course.slug}`}
                    className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-28 sm:w-40"
                  >
                    <Image
                      src={
                        course.thumbnailUrl ||
                        "/images/thumbnail_placeholder.jpeg"
                      }
                      alt=""
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div className="space-y-1">
                      <Link
                        href={`/learn/catalog/${course.slug}`}
                        className="line-clamp-2 font-semibold leading-6 hover:underline"
                      >
                        {course.title}
                      </Link>
                      {course.instructor?.fullName && (
                        <p className="text-sm text-muted-foreground">
                          By {course.instructor.fullName}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {reviewCount > 0 && (
                          <span className="inline-flex items-center gap-1.5">
                            <RatingStars rating={averageRating} size="sm" />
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
                    </div>

                    <p className="text-sm font-medium text-muted-foreground">
                      Lifetime access
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end justify-between gap-2">
                    <span className="text-lg font-semibold">
                      {course.price > 0
                        ? `₹${course.price.toLocaleString("en-IN")}`
                        : "Free"}
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${course.title} from your bag`}
                      disabled={removingCourseId === course.id}
                      onClick={() => void handleRemove(course.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader>
              <CardTitle>Order summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Subtotal ({cart.count}{" "}
                    {cart.count === 1 ? "course" : "courses"})
                  </span>
                  <span>₹{cart.total.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Platform fee</span>
                  <span>₹0</span>
                </div>
                <div className="flex items-center justify-between border-t pt-3 text-base font-semibold">
                  <span>Total</span>
                  <span>₹{cart.total.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                className="w-full"
                onClick={handleCheckout}
                disabled={submitting || cartLoading}
              >
                {submitting ? "Starting checkout..." : "Proceed to checkout"}
                {!submitting && <ArrowRight className="ml-2 size-4" />}
              </Button>

              <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <LockKeyhole className="size-3.5" />
                Secure checkout through Razorpay
              </p>

              {cart.items.every((item) => item.course.price === 0) && (
                <p className="rounded-md bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
                  All courses in your bag are free. Checking out will enroll
                  you instantly.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="size-4" />
                Billing details
              </CardTitle>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setBillingModalOpen(true)}
              >
                {billingAddress ? "Edit" : "Add"}
              </Button>
            </CardHeader>

            {billingAddress ? (
              <CardContent className="space-y-1 text-sm">
                <p className="font-medium">
                  {billingAddress.name || "Name not set"}
                </p>
                {billingAddress.email && (
                  <p className="text-muted-foreground">{billingAddress.email}</p>
                )}
                {billingAddress.phone && (
                  <p className="text-muted-foreground">{billingAddress.phone}</p>
                )}
                {billingAddress.address && (
                  <p className="text-muted-foreground">
                    {billingAddress.address}
                  </p>
                )}
                {(billingAddress.city || billingAddress.state) && (
                  <p className="text-muted-foreground">
                    {[billingAddress.city, billingAddress.state]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
                {(billingAddress.country || billingAddress.zip) && (
                  <p className="text-muted-foreground">
                    {[billingAddress.country, billingAddress.zip]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                )}
              </CardContent>
            ) : (
              <CardContent className="text-sm text-muted-foreground">
                Add billing details to complete your purchase.
              </CardContent>
            )}
          </Card>

          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" />
            Payments are encrypted and processed securely.
          </p>
        </aside>
      </div>

      {profile && (
        <BillingModal
          open={billingModalOpen}
          mode={billingAddress ? "edit" : "create"}
          billingAddress={billingAddress}
          profile={profile}
          onSubmit={
            billingAddress ? handleEditBilling : handleCreateBilling
          }
          onOpenChange={setBillingModalOpen}
          loading={billingLoading}
        />
      )}

      <DeleteConfirmDialog
        open={clearDialogOpen}
        onOpenChange={setClearDialogOpen}
        onConfirm={handleClear}
        title="Clear your bag?"
        description="This removes every course from your bag. Your wishlist is not affected."
        isLoading={clearing}
      />
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <div className="space-y-2">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-9 w-72 rounded bg-muted" />
        <div className="h-4 w-96 max-w-full rounded bg-muted" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="flex gap-4 p-5">
                <div className="h-28 w-40 rounded-lg bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-2/3 rounded bg-muted" />
                  <div className="h-4 w-32 rounded bg-muted" />
                  <div className="h-4 w-24 rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="space-y-3 p-6">
            <div className="h-5 w-32 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-10 w-full rounded bg-muted" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
