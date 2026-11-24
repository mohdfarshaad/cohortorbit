import type { Course } from "./course.types";

export interface CartItem {
  id: string;
  userId: string;
  courseId: string;
  createdAt: string;
  course: Course;
}

export interface Cart {
  items: CartItem[];
  total: number;
  count: number;
}

export interface WishlistItem {
  id: string;
  userId: string;
  courseId: string;
  createdAt: string;
  course: Course;
}

export interface WishlistToggleResponse {
  saved: boolean;
  items: WishlistItem[];
}

export interface CartCheckoutResponse {
  enrolledFree: Course[];
  requiresPayment: boolean;
  paidTotal: number;
  orders?: Array<{ id: string; courseId: string; price: number }>;
  razorpayOrder?: {
    id: string;
    amount: number;
    currency: string;
  };
}
