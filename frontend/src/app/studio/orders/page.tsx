"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, RefreshCw, ShoppingBag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/providers/AuthProvider";
import useOrder from "@/hooks/useOrders";
import { Order } from "@/lib/types/order.types";

const formatDate = (date?: string | Date | null) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatPrice = (price: number, currency: string) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 2,
  }).format(price);
};

function getStatusVariant(status: string) {
  switch (status.toUpperCase()) {
    case "PAID":
    case "SUCCESS":
    case "COMPLETED":
      return "success";

    case "FAILED":
    case "CANCELLED":
      return "destructive";

    case "PENDING":
    case "PROCESSING":
      return "warning";

    default:
      return "outline";
  }
}

function StatusBadge({ status }: { status: string }) {
  const variant = getStatusVariant(status);

  const className =
    variant === "success"
      ? "border-green-200 bg-green-100 text-green-800"
      : variant === "warning"
        ? "border-amber-200 bg-amber-100 text-amber-800"
        : "";

  return (
    <Badge
      variant={
        variant === "success" || variant === "warning" ? "outline" : variant
      }
      className={className}
    >
      {status.replaceAll("_", " ")}
    </Badge>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const router = useRouter();

  // Implement getAllOrders() in your admin order hook/API.
  const { orders, getAllOrders, loading: orderLoading } = useOrder();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }

    getAllOrders();
  }, [user, getAllOrders, router]);

  const allOrders = useMemo(() => (orders ?? []) as Order[], [orders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return allOrders.filter((order) => {
      const matchesSearch = [
        order.id,
        order.user?.fullName,
        order.user?.email,
        order.billingName,
        order.billingEmail,
        order.billingPhone,
        order.course?.title,
        order.razorpayOrderId,
        order.razorpayPaymentId,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      );

      const matchesStatus =
        statusFilter === "ALL" || order.status.toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [allOrders, search, statusFilter]);

  const stats = useMemo(() => {
    const paid = allOrders.filter(
      (order) => order.status.toUpperCase() === "PAID",
    );

    const pending = allOrders.filter(
      (order) => order.status.toUpperCase() === "PENDING",
    );

    const failed = allOrders.filter(
      (order) => order.status.toUpperCase() === "FAILED",
    );

    const revenue = paid
      .filter((order) => !order.refunded)
      .reduce((total, order) => total + order.price, 0);

    return {
      total: allOrders.length,
      paid: paid.length,
      pending: pending.length,
      failed: failed.length,
      revenue,
    };
  }, [allOrders]);

  if (orderLoading) {
    return (
      <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
        <Skeleton className="h-8 w-56" />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-xl" />
          ))}
        </div>

        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-xl border bg-muted p-3">
            <ShoppingBag className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Order Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage purchases, payments, and refunds across Cohort Orbit.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => getAllOrders()}
          disabled={orderLoading}
          className="inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh orders
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Total orders</p>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              All recorded purchases
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Successful payments</p>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Orders marked as paid
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Pending payments</p>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Awaiting payment completion
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">
              Net paid order value
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatPrice(
                stats.revenue,
                allOrders.find(
                  (order) =>
                    order.status.toUpperCase() === "PAID" && !order.refunded,
                )?.currency ?? "INR",
              )}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Paid orders excluding refunded orders
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="search"
            placeholder="Search order, customer, email, course, or payment ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          aria-label="Filter orders by payment status"
        >
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="FAILED">Failed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Orders table */}
      <div className="overflow-hidden rounded-xl border">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <h2 className="font-semibold">All orders</h2>
            <p className="text-sm text-muted-foreground">
              {filteredOrders.length} of {allOrders.length} orders
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Refund</TableHead>
                <TableHead>Payment ID</TableHead>
                <TableHead>Ordered at</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div className="font-mono text-xs font-medium">
                        {order.id}
                      </div>
                      {order.razorpayOrderId && (
                        <div className="mt-1 text-xs text-muted-foreground">
                          Razorpay: {order.razorpayOrderId}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="min-w-36">
                        <p className="font-medium">
                          {order.billingName ||
                            order.user?.fullName ||
                            "Unknown customer"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.billingEmail ||
                            order.user?.email ||
                            "No email"}
                        </p>
                        {order.billingPhone && (
                          <p className="text-xs text-muted-foreground">
                            {order.billingPhone}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="line-clamp-2 min-w-32 text-sm">
                        {order.course?.title || order.courseId}
                      </span>
                    </TableCell>

                    <TableCell className="whitespace-nowrap font-medium">
                      {formatPrice(order.price, order.currency)}
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={order.status} />
                      {order.paidAt && (
                        <p className="mt-1 whitespace-nowrap text-xs text-muted-foreground">
                          Paid {formatDate(order.paidAt)}
                        </p>
                      )}
                      {order.failureReason && (
                        <p
                          className="mt-1 max-w-48 text-xs text-destructive"
                          title={order.failureReason}
                        >
                          {order.failureReason}
                        </p>
                      )}
                    </TableCell>

                    <TableCell>
                      {order.refunded ? (
                        <div className="space-y-1">
                          <Badge
                            variant="outline"
                            className="border-blue-200 bg-blue-50 text-blue-800"
                          >
                            Refunded
                          </Badge>
                          {order.refundId && (
                            <p className="max-w-36 break-all text-xs text-muted-foreground">
                              {order.refundId}
                            </p>
                          )}
                          {order.refundedAt && (
                            <p className="whitespace-nowrap text-xs text-muted-foreground">
                              {formatDate(order.refundedAt)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <Badge variant="outline">—</Badge>
                      )}
                    </TableCell>

                    <TableCell>
                      {order.razorpayPaymentId ? (
                        <span
                          className="block max-w-40 truncate font-mono text-xs"
                          title={order.razorpayPaymentId}
                        >
                          {order.razorpayPaymentId}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
