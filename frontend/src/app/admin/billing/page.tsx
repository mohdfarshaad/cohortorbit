"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  IndianRupee,
  ReceiptText,
  Sparkles,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import useAdmin from "@/hooks/useAdmin";

interface Plan {
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: readonly string[];
  highlighted?: boolean;
  badge?: string;
}

const plans: readonly Plan[] = [
  {
    name: "Starter",
    price: "Free",
    cadence: "forever",
    description: "For a first course and a first cohort.",
    features: [
      "1 published course",
      "1 active cohort",
      "Community and live sessions",
    ],
  },
  {
    name: "Growth",
    price: "₹1,999",
    cadence: "per month",
    description: "For instructors running a steady teaching practice.",
    features: [
      "Unlimited courses",
      "Unlimited cohorts",
      "Priority platform support",
    ],
    highlighted: true,
    badge: "Most popular",
  },
  {
    name: "Scale",
    price: "Custom",
    cadence: "annual",
    description: "For teams and multi-instructor academies.",
    features: [
      "Multiple instructor seats",
      "Custom payout terms",
      "Dedicated onboarding",
    ],
  },
];

function currency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function AdminBillingPage() {
  const { analytics, loading, error, fetchAnalytics } = useAdmin();

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading && !analytics) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <Card>
        <CardContent className="space-y-3 p-8 text-center">
          <p className="font-medium">Billing data could not be loaded</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => void fetchAnalytics()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const averageOrder =
    analytics.paidOrderCount > 0
      ? analytics.revenue / analytics.paidOrderCount
      : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Platform admin</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Billing &amp; plans</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Track platform revenue and give instructors a plan that matches the
            size of their teaching practice.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/users">
            <Users className="mr-2 size-4" />
            Instructor accounts
          </Link>
        </Button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <BillingStat
          label="Gross revenue"
          value={currency(analytics.revenue)}
          description={`${analytics.paidOrderCount} paid orders`}
          Icon={IndianRupee}
        />
        <BillingStat
          label="Average order"
          value={currency(averageOrder)}
          description="Across successful payments"
          Icon={ReceiptText}
        />
        <BillingStat
          label="Instructor accounts"
          value={String(analytics.creatorCount)}
          description="Eligible for a platform plan"
          Icon={Users}
        />
        <BillingStat
          label="Paid orders"
          value={String(analytics.paidOrderCount)}
          description="Platform-wide payment volume"
          Icon={CreditCard}
        />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Subscription plans
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Present these plans to instructors when they outgrow the starter
              tier.
            </p>
          </div>
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="size-3" />
            Plan catalogue
          </Badge>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={
                plan.highlighted
                  ? "relative border-primary/40 shadow-sm"
                  : "relative"
              }
            >
              {plan.badge && (
                <Badge className="absolute right-4 top-4" variant="secondary">
                  {plan.badge}
                </Badge>
              )}
              <CardHeader>
                <CardTitle className="text-base">{plan.name}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {plan.description}
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <p className="text-3xl font-semibold tracking-tight">
                    {plan.price}
                  </p>
                  <p className="text-xs text-muted-foreground">{plan.cadence}</p>
                </div>

                <ul className="space-y-2 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={plan.highlighted ? "default" : "outline"}
                  className="w-full"
                  asChild
                >
                  <Link href="/admin/users">
                    Assign to instructor
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Platform economics</CardTitle>
            <p className="text-sm text-muted-foreground">
              A quick read on how billing is performing.
            </p>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Gross revenue" value={currency(analytics.revenue)} />
            <Row
              label="Revenue per instructor"
              value={currency(
                analytics.creatorCount > 0
                  ? analytics.revenue / analytics.creatorCount
                  : 0,
              )}
            />
            <Row
              label="Paid conversion"
              value={`${analytics.paidOrderCount} / ${analytics.enrollmentCount} enrollments`}
            />
            <Row
              label="Upcoming live sessions"
              value={String(analytics.upcomingSessionCount)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Operating model</CardTitle>
            <p className="text-sm text-muted-foreground">
              Keep billing decisions at the platform level.
            </p>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Admins own plans, invoices, refunds, and platform revenue.
              Instructors own their course pricing and student relationships.
            </p>
            <p>
              When an instructor upgrades a plan, it changes their platform
              entitlements — not the content or students inside their Studio.
            </p>
            <p className="rounded-lg border bg-muted/40 p-3 text-xs">
              Payment-provider credentials and payout terms live in platform
              settings. This page summarises platform billing without exposing
              instructor student records.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function BillingStat({
  label,
  value,
  description,
  Icon,
}: {
  label: string;
  value: string;
  description: string;
  Icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className="rounded-lg bg-primary/10 p-2.5 text-primary">
            <Icon className="size-5" />
          </span>
        </div>
        <p className="mt-4 text-2xl font-bold tracking-tight">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b pb-2 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
