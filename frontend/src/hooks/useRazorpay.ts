/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useRef } from "react";


export type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type OpenCheckoutParams = {
  orderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes?: {
    address?: string;
  };
  onSuccess: (res: RazorpayResponse) => Promise<void> | void;
  onClose?: () => void;
};

declare global {
  interface Window {
    Razorpay: new (options: any) => {
      open: () => void;
    };
  }
}

/* ---------- HOOK ---------- */

export default function useRazorpay() {
  const scriptLoadedRef = useRef(false);
  const loadingPromiseRef = useRef<Promise<boolean> | null>(null);

  const loadScript = async (): Promise<boolean> => {
    if (scriptLoadedRef.current) return true;
    if (loadingPromiseRef.current) return loadingPromiseRef.current;

    loadingPromiseRef.current = new Promise((resolve) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        scriptLoadedRef.current = true;
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => {
        scriptLoadedRef.current = true;
        resolve(true);
      };

      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });

    return loadingPromiseRef.current;
  };

  const openCheckout = async (params: OpenCheckoutParams) => {
    const loaded = await loadScript();

    if (!loaded) {
      throw new Error("Razorpay SDK failed to load");
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: params.amount,
      currency: params.currency,
      name: params.name,
      description: params.description,
      order_id: params.orderId,

      handler: params.onSuccess,

      prefill: params.prefill,

      notes: params.notes,

      theme: {
        color: "#10b981",
      },

      modal: {
        ondismiss: () => {
          params.onClose?.();
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return { openCheckout };
}
