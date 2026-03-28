"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import useEnrollment from "@/hooks/useEnrollment";
import useCourses from "@/hooks/useCourses";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard } from "lucide-react";
import useBilling from "@/hooks/useBilling";
import BillingModal from "@/components/settings/BillingModal";
import { toast } from "sonner";
import useUser from "@/hooks/useUser";
import useOrder from "@/hooks/useOrders";
import { PaymentStatus } from "@/lib/types/order.types";
import { CreateBillingDTO } from "@/lib/schemas/order.schema";

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function OrdersPage() {
  const params = useParams();
  const { profile, fetchProfile } = useUser();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const { course, fetchCourseBySlug } = useCourses();
  const {
    loading: billingLoading,
    billingAddress,
    getBillingAddress,
    createBillingAddress,
    updateBillingAddress,
  } = useBilling();

  const { createOrder, verifyOrder } = useOrder();

  const [isBillingModalOpen, setBillingModalOpen] = useState<boolean>(false);

  const slug = String(params.slug);

  useEffect(() => {
    if (slug) {
      fetchCourseBySlug(slug);
      fetchProfile();
      getBillingAddress();
    }
  }, [fetchCourseBySlug, slug, fetchProfile, getBillingAddress]);

  if (!course || !profile) {
    return <OrderSkeleton />;
  }

  const handleCreateOrder = async () => {
    if (!billingAddress) {
      toast.error("Please add billing details first");
      return;
    }
    if (!course || !profile) return;

    setSubmitting(true);

    // 1. Create local + Razorpay order
    const result = await createOrder({
      courseId: course.id,
      billingAddressId: billingAddress.id,
      notes: `Enrollment for ${course.title}`,
    });

    if (!result) {
      toast.error("Failed to create order. Please try again.");
      setSubmitting(false);
      return;
    }

    const { razorpayOrder, order } = result;

    // 2. Ensure Razorpay script is loaded
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error("Payment gateway could not be loaded. Please try again.");
      setSubmitting(false);
      return;
    }

    // 3. Configure Razorpay checkout
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: razorpayOrder.amount, // already in paise
      currency: razorpayOrder.currency,
      name: "Your Company Name",
      description: `Enrollment for ${course.title}`,
      order_id: razorpayOrder.id,
      handler: async (response: any) => {
        const verified = await verifyOrder({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });

        if (verified) {
          toast.success("Enrollment successful!");
          router.push("/learn/courses");
        } else {
          toast.error("Payment verification failed. Please contact support.");
        }
        setSubmitting(false);
      },
      prefill: {
        name: profile.fullName,
        email: profile.email,
        contact: profile.phone || "",
      },
      notes: {
        address: billingAddress.address,
      },
      theme: {
        color: "#10b981",
      },
      modal: {
        ondismiss: () => {
          setSubmitting(false);
          toast.info("Payment cancelled.");
        },
      },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  const handleCreateBilling = async (data: CreateBillingDTO) => {
    const res = await createBillingAddress(data);

    if (res) {
      toast.success("Billing address created successfully");
      setBillingModalOpen(false);
    } else {
      toast.error("Failed to create billing address");
    }
  };

  const handleEditBilling = async (data: CreateBillingDTO) => {
    if (!billingAddress?.id) return;

    const res = await updateBillingAddress(billingAddress.id, data);

    if (res) {
      toast.success("Billing address updated successfully");
      setBillingModalOpen(false);
    } else {
      toast.error("Failed to update billing address");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-0 md:p-6 grid md:grid-cols-2 gap-6 md:gap-10">
      {/* LEFT SECTION */}
      <div className="space-y-8">
        <h1 className="text-3xl font-bold">Confirm & Pay</h1>

        <div className="space-y-4">
          <h2 className="font-semibold">Basic Details</h2>

          <input
            value={profile?.fullName}
            readOnly
            className="border p-3 rounded w-full"
          />

          <input
            value={profile?.email}
            readOnly
            className="border p-3 rounded w-full"
          />

          <input
            value={profile?.phone}
            readOnly
            className="border p-3 rounded w-full"
          />
        </div>

        <div className="space-y-4">
          <h2 className="font-semibold">Payment Compliance</h2>

          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <CreditCard size={18} />
                Billing Details
              </CardTitle>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setBillingModalOpen(true)}
              >
                {billingAddress ? "Edit" : "Add"}
              </Button>
            </CardHeader>

            {billingAddress ? (
              <CardContent className="text-sm space-y-2">
                <p className="font-semibold">
                  {billingAddress.name || "Billing Name Not Set"}
                </p>

                {billingAddress.email && (
                  <p className="text-muted-foreground">
                    {billingAddress.email}
                  </p>
                )}

                {billingAddress.phone && (
                  <p className="text-muted-foreground">
                    {billingAddress.phone}
                  </p>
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
                Add your billing address
              </CardContent>
            )}
          </Card>

          <div className="border rounded-lg p-4 text-sm">
            <p className="font-medium">Payment</p>
            <p className="text-muted-foreground">
              Secured checkout • SSL Encrypted
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="border rounded-xl p-6 space-y-6 h-fit">
        <h2 className="text-xl font-semibold">Payment Details</h2>

        <div className="flex gap-4">
          <div className="relative w-16 h-16">
            <Image
              src={course?.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"}
              alt={course?.title || ""}
              fill
              className="object-cover rounded"
            />
          </div>

          <div>
            <p className="font-medium">{course?.title || ""}</p>
            <p className="text-sm text-muted-foreground">
              Course Access • Lifetime
            </p>
          </div>
        </div>

        <div className="border-t pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Item Total</span>
            <span>₹{course?.price}</span>
          </div>

          <div className="flex justify-between">
            <span>Sub total</span>
            <span>₹{course?.price}</span>
          </div>

          <div className="flex justify-between text-lg font-semibold pt-2">
            <span>Total</span>
            <span>₹{course?.price}</span>
          </div>
        </div>

        <Button
          disabled={submitting}
          onClick={handleCreateOrder}
          size="lg"
          className="w-full bg-emerald-500 hover:bg-emerald-600"
        >
          {submitting ? "Processing" : "Enroll Now"}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Secured Connection
        </p>
      </div>

      <BillingModal
        open={isBillingModalOpen}
        mode={billingAddress ? "edit" : "create"}
        billingAddress={billingAddress}
        profile={profile!}
        onSubmit={billingAddress ? handleEditBilling : handleCreateBilling}
        onOpenChange={setBillingModalOpen}
        loading={billingLoading}
      />
    </div>
  );
}

export function OrderSkeleton() {
  return (
    <div className="max-w-6xl mx-auto p-0 md:p-6 grid md:grid-cols-2 gap-6 md:gap-10 animate-pulse">
      {/* LEFT */}
      <div className="space-y-8">
        <div className="h-8 w-48 bg-muted rounded" />

        {/* Inputs */}
        <div className="space-y-3">
          <div className="h-5 w-32 bg-muted rounded" />
          <div className="h-12 w-full bg-muted rounded" />
          <div className="h-12 w-full bg-muted rounded" />
          <div className="h-12 w-full bg-muted rounded" />
        </div>

        {/* Billing */}
        <Card>
          <CardHeader className="flex justify-between">
            <div className="h-5 w-40 bg-muted rounded" />
            <div className="h-8 w-16 bg-muted rounded" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="h-4 w-48 bg-muted rounded" />
            <div className="h-4 w-40 bg-muted rounded" />
          </CardContent>
        </Card>
      </div>

      {/* RIGHT */}
      <div className="border rounded-xl p-6 space-y-6">
        <div className="h-6 w-40 bg-muted rounded" />

        <div className="flex gap-4">
          <div className="w-16 h-16 bg-muted rounded" />
          <div className="space-y-2">
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="h-4 w-40 bg-muted rounded" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-5 w-full bg-muted rounded" />
        </div>

        <div className="h-12 w-full bg-muted rounded" />
      </div>
    </div>
  );
}
