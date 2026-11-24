"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock,
  CreditCard,
  DollarSign,
  MessageCircle,
  Plus,
  Radio,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DashboardSkeleton from "@/components/creator/DashboardSkelton";
import { LiveSessionCard } from "@/components/live/LiveSessionCard";
import { OnboardingChecklist } from "@/components/onboarding/OnboardingChecklist";
import useCohorts from "@/hooks/useCohorts";
import useCommunity from "@/hooks/useCommunity";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import useLiveSessions from "@/hooks/useLiveSessions";
import useOrder from "@/hooks/useOrders";
import type { OnboardingStep } from "@/lib/types/onboarding.types";
import type { Order } from "@/lib/types/order.types";

interface StatCardProps {
  label: string;
  value: string;
  description: string;
  Icon: React.ElementType;
  onClick?: () => void;
}

type EnrollmentRecord = {
  id?: string;
  courseId?: string;
  createdAt?: string | Date;
  course?: {
    id?: string;
    title?: string;
  };
};

function StatCard({ label, value, description, Icon, onClick }: StatCardProps) {
  return (
    <Card
      onClick={onClick}
      className={
        onClick ? "cursor-pointer transition-shadow hover:shadow-md" : ""
      }
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <p className="mt-4 break-words text-2xl font-bold tracking-tight">
          {value}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function formatPrice(price: number, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(price);
  } catch {
    return `${currency} ${price.toLocaleString("en-IN")}`;
  }
}

function formatDate(date?: string | Date | null) {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusBadge(status: string) {
  const normalized = status.toUpperCase();

  if (["PAID", "SUCCESS", "COMPLETED"].includes(normalized)) {
    return (
      <Badge
        variant="outline"
        className="border-green-200 bg-green-50 text-green-700"
      >
        {status.replaceAll("_", " ")}
      </Badge>
    );
  }

  if (["PENDING", "PROCESSING"].includes(normalized)) {
    return (
      <Badge
        variant="outline"
        className="border-amber-200 bg-amber-50 text-amber-700"
      >
        {status.replaceAll("_", " ")}
      </Badge>
    );
  }

  if (["FAILED", "CANCELLED"].includes(normalized)) {
    return <Badge variant="destructive">{status.replaceAll("_", " ")}</Badge>;
  }

  return <Badge variant="secondary">{status.replaceAll("_", " ")}</Badge>;
}

export default function InstructorPage() {
  const router = useRouter();

  const {
    courses,
    fetchInstructorCourses,
    loading: coursesLoading,
  } = useCourses();

  const {
    getTotalEnrollments,
    instructorEnrollments,
    loading: studentsLoading,
  } = useEnrollment();

  const { orders, getAllOrders, loading: ordersLoading } = useOrder();
  const { sessions, fetchInstructorSessions } = useLiveSessions();
  const { feed, fetchFeed } = useCommunity();
  const { cohorts: instructorCohorts, fetchInstructorCohorts } = useCohorts();

  useEffect(() => {
    fetchInstructorCourses();
    getTotalEnrollments();
    getAllOrders();
    fetchInstructorSessions();
    fetchFeed();
    fetchInstructorCohorts();
  }, [
    fetchInstructorCourses,
    getTotalEnrollments,
    getAllOrders,
    fetchInstructorSessions,
    fetchFeed,
    fetchInstructorCohorts,
  ]);

  const allCourses = courses ?? [];
  const enrollments = (instructorEnrollments ?? []) as EnrollmentRecord[];
  const allOrders = (orders ?? []) as Order[];

  const totalCourses = allCourses.length;

  const publishedCourses = useMemo(
    () => allCourses.filter((course) => course.isPublished).length,
    [allCourses],
  );

  const draftCourses = totalCourses - publishedCourses;

  // Count unique students when enrollment records expose a user identifier.
  // Replace with a distinct-user count from your API if available.
  const totalStudents = enrollments.length;
  const totalEnrollments = enrollments.length;

  const paidOrders = useMemo(
    () => allOrders.filter((order) => order.status.toUpperCase() === "PAID"),
    [allOrders],
  );

  const pendingOrders = useMemo(
    () =>
      allOrders.filter((order) =>
        ["PENDING", "PROCESSING"].includes(order.status.toUpperCase()),
      ),
    [allOrders],
  );

  const revenue = useMemo(
    () =>
      paidOrders
        .filter((order) => !order.refunded)
        .reduce((sum, order) => sum + Number(order.price || 0), 0),
    [paidOrders],
  );

  const recentCourses = useMemo(
    () =>
      [...allCourses]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [allCourses],
  );

  const recentOrders = useMemo(
    () =>
      [...allOrders]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [allOrders],
  );

  const upcomingSessions = useMemo(
    () =>
      sessions
        .filter((session) => new Date(session.startsAt).getTime() >= Date.now())
        .sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        )
        .slice(0, 3),
    [sessions],
  );

  const recentCommunityPosts = useMemo(() => feed.slice(0, 4), [feed]);

  const onboardingSteps: OnboardingStep[] = [
    {
      id: "create-course",
      title: "Create your first course",
      description: "Add a title, outline the outcomes, and start building lessons.",
      href: "/studio/courses/new",
      actionLabel: "Create",
      completed: totalCourses > 0,
      icon: BookOpen,
    },
    {
      id: "publish-course",
      title: "Publish a course",
      description: "Make it visible in the marketplace so students can enrol.",
      href: "/studio/courses",
      actionLabel: "Review",
      completed: publishedCourses > 0,
      icon: Sparkles,
    },
    {
      id: "create-cohort",
      title: "Create a cohort",
      description: "Add a schedule, live sessions, and a group of learners.",
      href: "/studio/cohorts",
      actionLabel: "Create",
      completed: instructorCohorts.length > 0,
      icon: CalendarDays,
    },
    {
      id: "schedule-session",
      title: "Schedule a live session",
      description: "Give students a date and time to show up and ask questions.",
      href: "/studio/sessions",
      actionLabel: "Schedule",
      completed: sessions.length > 0,
      icon: Radio,
    },
  ];

  // Rank courses by their enrollment counts.
  const enrollmentDistribution = useMemo(() => {
    return [...allCourses]
      .map((course) => ({
        name:
          course.title.length > 22
            ? `${course.title.slice(0, 22)}…`
            : course.title,
        fullName: course.title,
        enrollments: course.enrollments?.length ?? 0,
      }))
      .sort((a, b) => b.enrollments - a.enrollments)
      .slice(0, 7);
  }, [allCourses]);

  // Build a rolling six-month enrollment trend from actual enrollment dates.
  const monthlyEnrollments = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);

      return {
        year: date.getFullYear(),
        month: date.getMonth(),
        monthLabel: date.toLocaleDateString("en-IN", {
          month: "short",
        }),
        enrollments: 0,
      };
    });

    for (const enrollment of enrollments) {
      if (!enrollment.createdAt) continue;

      const date = new Date(enrollment.createdAt);
      if (Number.isNaN(date.getTime())) continue;

      const month = months.find(
        (item) =>
          item.year === date.getFullYear() && item.month === date.getMonth(),
      );

      if (month) month.enrollments += 1;
    }

    return months.map(({ monthLabel, enrollments: count }) => ({
      month: monthLabel,
      enrollments: count,
    }));
  }, [enrollments]);

  if (coursesLoading || studentsLoading || ordersLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/10 via-background to-background p-6 sm:p-8">
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <Badge variant="outline" className="mb-3">
              Instructor dashboard
            </Badge>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back 👋
            </h1>

            <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
              Track course performance, student enrollments, and payments from
              one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={() => router.push("/studio/courses/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Create Course
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/studio/enrollments")}
            >
              View Enrollments
            </Button>
          </div>
        </div>
      </section>

      <OnboardingChecklist
        title="Launch your teaching practice"
        description="Four steps from a blank studio to a cohort with students in it."
        steps={onboardingSteps}
        storageKey="cohort-instructor-onboarding"
      />

      {/* Course and enrollment statistics */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Learning Overview</h2>
          <p className="text-sm text-muted-foreground">
            A snapshot of your courses and learners.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Courses"
            value={String(totalCourses)}
            description={`${publishedCourses} published · ${draftCourses} drafts`}
            Icon={BookOpen}
            onClick={() => router.push("/studio/courses")}
          />

          <StatCard
            label="Total Enrollments"
            value={String(totalEnrollments)}
            description="Enrollment records across your courses"
            Icon={Users}
            onClick={() => router.push("/studio/enrollment")}
          />

          <StatCard
            label="Total Orders"
            value={String(allOrders.length)}
            description={`${paidOrders.length} paid orders`}
            Icon={ShoppingBag}
            onClick={() => router.push("/studio/orders")}
          />

          <StatCard
            label="Pending Payments"
            value={String(pendingOrders.length)}
            description="Orders awaiting payment completion"
            Icon={Clock}
            onClick={() => router.push("/studio/orders")}
          />
        </div>
      </section>

      {/* Revenue overview */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                Net Paid Order Value
              </p>
              <p className="mt-2 text-2xl font-bold">
                {formatPrice(
                  revenue,
                  paidOrders.find((order) => !order.refunded)?.currency ??
                    "INR",
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Paid orders excluding refunded orders
              </p>
            </div>

            <div className="rounded-xl bg-green-500/10 p-3 text-green-600">
              <DollarSign className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                Successful Payments
              </p>
              <p className="mt-2 text-2xl font-bold">{paidOrders.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Orders with paid status
              </p>
            </div>

            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <CreditCard className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Live sessions and community activity */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="h-5 w-5 text-primary" />
                Upcoming live sessions
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Sessions your students can join next.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/studio/sessions")}
            >
              Manage
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingSessions.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No live sessions scheduled yet.
                </p>
                <Button
                  className="mt-3"
                  size="sm"
                  variant="outline"
                  onClick={() => router.push("/studio/sessions")}
                >
                  Schedule a session
                </Button>
              </div>
            ) : (
              upcomingSessions.map((session) => (
                <LiveSessionCard key={session.id} session={session} compact />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="h-5 w-5 text-primary" />
                Community activity
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                The latest conversations across your courses.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/studio/community")}
            >
              Open
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentCommunityPosts.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No community posts yet. Start a conversation with your
                  students.
                </p>
                <Button
                  className="mt-3"
                  size="sm"
                  variant="outline"
                  onClick={() => router.push("/studio/community")}
                >
                  Post an update
                </Button>
              </div>
            ) : (
              recentCommunityPosts.map((post) => (
                <div key={post.id} className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {post.author.fullName}
                    </span>
                    {post.course && (
                      <>
                        <span>·</span>
                        <span className="truncate">{post.course.title}</span>
                      </>
                    )}
                    <span className="ml-auto">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 whitespace-pre-line text-sm">
                    {post.content}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {post.likeCount} likes · {post.commentCount} comments
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      {/* Analytics charts */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Analytics</h2>
          <p className="text-sm text-muted-foreground">
            Understand course popularity and enrollment activity.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          {/* Improved enrollment distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-5 w-5 text-primary" />
                Enrollment Distribution
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Your top seven courses ranked by enrolled students.
              </p>
            </CardHeader>

            <CardContent>
              {enrollmentDistribution.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
                  Create a course to see enrollment distribution.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={enrollmentDistribution}
                      layout="vertical"
                      margin={{
                        top: 4,
                        right: 16,
                        left: 8,
                        bottom: 4,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={125}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        cursor={{ fill: "hsl(var(--muted))", opacity: 0.45 }}
                        formatter={(value) => [
                          `${value} enrollments`,
                          "Students",
                        ]}
                        labelFormatter={(label, payload) =>
                          payload?.[0]?.payload?.fullName ?? label
                        }
                      />
                      <Bar
                        dataKey="enrollments"
                        name="Enrollments"
                        fill="hsl(var(--primary))"
                        radius={[0, 5, 5, 0]}
                        barSize={20}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Enrollment trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="h-5 w-5 text-primary" />
                Enrollment Trend
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Monthly enrollments over the last six months.
              </p>
            </CardHeader>

            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlyEnrollments}
                    margin={{
                      top: 8,
                      right: 12,
                      left: -16,
                      bottom: 4,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(value) => [
                        `${value} enrollments`,
                        "Enrollments",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="enrollments"
                      name="Enrollments"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{
                        r: 4,
                        fill: "hsl(var(--primary))",
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Recent orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              The latest purchases and payment statuses.
            </p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/studio/orders")}
          >
            View All
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No orders found yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {order.course?.title ?? "Course purchase"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {order.billingName ||
                        order.user?.fullName ||
                        "Unknown customer"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="whitespace-nowrap text-sm font-semibold">
                      {formatPrice(order.price, order.currency)}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent courses */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Recent Courses</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Your latest course updates.
            </p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/studio/courses")}
          >
            View All
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent>
          {recentCourses.length === 0 ? (
            <div className="py-8 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">
                No courses created yet.
              </p>
              <Button
                className="mt-4"
                onClick={() => router.push("/studio/courses/new")}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create your first course
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentCourses.map((course) => {
                const count = course.enrollments?.length ?? 0;

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => router.push(`/studio/courses/${course.id}`)}
                    className="flex w-full items-center justify-between gap-4 rounded-lg border p-4 text-left transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {course.title}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {count} enrollments · Created{" "}
                        {formatDate(course.createdAt)}
                      </p>
                    </div>

                    <Badge
                      variant={course.isPublished ? "default" : "secondary"}
                    >
                      {course.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
