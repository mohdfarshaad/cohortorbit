"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  CreditCard,
  GraduationCap,
  IndianRupee,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import useAdmin from "@/hooks/useAdmin";

function StatCard({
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

export default function AdminOverviewPage() {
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
          <p className="font-medium">Platform analytics could not be loaded</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => void fetchAnalytics()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Platform admin</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Platform overview
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Keep instructor accounts healthy, watch platform billing, and track
            the overall health of Cohort. Courses and students stay with each
            instructor in Studio.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/users">
              <Users className="mr-2 size-4" />
              Instructor accounts
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/billing">
              <CreditCard className="mr-2 size-4" />
              Billing &amp; plans
            </Link>
          </Button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Instructor accounts"
          value={String(analytics.creatorCount)}
          description={`${analytics.studentCount} learners on the platform`}
          Icon={Users}
        />
        <StatCard
          label="Courses published"
          value={String(analytics.publishedCourseCount)}
          description={`${analytics.courseCount} courses in total`}
          Icon={BookOpen}
        />
        <StatCard
          label="Enrollments"
          value={String(analytics.enrollmentCount)}
          description="Across every instructor workspace"
          Icon={GraduationCap}
        />
        <StatCard
          label="Upcoming sessions"
          value={String(analytics.upcomingSessionCount)}
          description="Scheduled across cohorts and courses"
          Icon={CalendarDays}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm text-muted-foreground">Gross revenue</p>
              <p className="mt-2 text-2xl font-bold">
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                }).format(analytics.revenue)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                From {analytics.paidOrderCount} paid orders
              </p>
            </div>
            <span className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600 dark:text-emerald-400">
              <IndianRupee className="size-6" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm text-muted-foreground">Paid orders</p>
              <p className="mt-2 text-2xl font-bold">
                {analytics.paidOrderCount}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Successful payments across the platform
              </p>
            </div>
            <span className="rounded-xl bg-primary/10 p-3 text-primary">
              <CreditCard className="size-6" />
            </span>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent enrollments</CardTitle>
          <p className="text-sm text-muted-foreground">
            Platform-level activity. Student records remain owned by each
            instructor.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {analytics.recentEnrollments.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No enrollments yet.
            </p>
          ) : (
            analytics.recentEnrollments.map((enrollment, index) => (
              <div
                key={enrollment.id ?? index}
                className="flex flex-col gap-2 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {enrollment.user?.fullName || "Student"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {enrollment.course?.title || enrollment.courseId}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {enrollment.enrolledAt
                    ? new Date(enrollment.enrolledAt).toLocaleDateString()
                    : ""}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <section className="rounded-2xl border bg-muted/40 p-5 sm:p-6">
        <p className="flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="size-4 text-primary" />
          Separation of responsibilities
        </p>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Admins manage instructor accounts, plans, billing, and platform health.
          Instructors manage their own courses, cohorts, students, and live
          sessions in Studio.
        </p>
      </section>
    </div>
  );
}
