"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LogOut,
  Radio,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { LiveSessionCard } from "@/components/live/LiveSessionCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import useCohorts from "@/hooks/useCohorts";
import useEnrollment from "@/hooks/useEnrollment";
import {
  COHORT_CAPACITY,
  formatCohortDateRange,
  formatPrice,
  getCohortProductStats,
} from "@/lib/cohort";
import type {
  CohortPreviewSession,
  CohortProduct,
} from "@/lib/types/cohort.types";
import type { LiveSession } from "@/lib/types/liveSession.types";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function isLiveSession(
  session: LiveSession | CohortPreviewSession,
): session is LiveSession {
  return "joinUrl" in session;
}

function PreviewSessionItem({ session }: { session: CohortPreviewSession }) {
  const start = new Date(session.startsAt);

  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 p-4">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium">{session.title}</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" />
            {start.toLocaleDateString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}{" "}
            ·{" "}
            {start.toLocaleTimeString(undefined, {
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>

        <Badge variant="outline" className="shrink-0">
          {session.platform.replaceAll("_", " ")}
        </Badge>
      </CardContent>
    </Card>
  );
}

export default function StudentCohortDetailPage() {
  const { cohortId } = useParams<{ cohortId: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();
  const {
    cohort,
    loading,
    error,
    fetchCohort,
    fetchCohortPreview,
    joinCohort,
    leaveCohort,
  } = useCohorts();
  const [working, setWorking] = useState(false);

  const isStudent = user?.role === Role.STUDENT;

  useEffect(() => {
    if (!cohortId || authLoading) return;

    if (user) {
      void fetchCohort(cohortId);
    } else {
      void fetchCohortPreview(cohortId);
    }
  }, [cohortId, authLoading, user, fetchCohort, fetchCohortPreview]);

  useEffect(() => {
    if (!isStudent) return;
    void getStudentCourses();
  }, [isStudent, getStudentCourses]);

  const product: CohortProduct | null = cohort;
  const members = product?.members ?? [];
  const cohortSessions: Array<LiveSession | CohortPreviewSession> =
    product?.liveSessions ?? [];

  const isMember = Boolean(
    user && members.some((member) => member.userId === user.id),
  );
  const isEnrolled = Boolean(
    product && enrolledCourseIds.includes(product.courseId),
  );

  const handleJoin = async () => {
    if (!cohortId || !product) return;

    if (!user) {
      router.push(
        `/login?next=${encodeURIComponent(`/learn/cohorts/${cohortId}`)}`,
      );
      return;
    }

    if (!isEnrolled) {
      router.push(`/learn/catalog/${product.course.slug}`);
      return;
    }

    setWorking(true);
    const joined = await joinCohort(cohortId);
    setWorking(false);

    if (joined) {
      toast.success("You joined the cohort");
      await fetchCohort(cohortId);
    } else {
      toast.error(
        "Could not join this cohort. Make sure you are enrolled in the course.",
      );
    }
  };

  const handleLeave = async () => {
    if (!cohortId) return;

    setWorking(true);
    const left = await leaveCohort(cohortId);
    setWorking(false);

    if (left) {
      toast.success("You left the cohort");
      await fetchCohort(cohortId);
    } else {
      toast.error("Could not leave the cohort");
    }
  };

  if (authLoading || (loading && !product)) {
    return (
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-10 sm:px-6">
        <Skeleton className="h-64 rounded-3xl" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Card>
          <CardContent className="space-y-4 py-12">
            <h1 className="text-2xl font-semibold">Cohort not found</h1>
            <p className="text-sm text-muted-foreground">
              {error || "This cohort is unavailable."}
            </p>
            <Button asChild variant="outline">
              <Link href="/learn/cohorts">
                <ArrowLeft className="mr-2 size-4" />
                Browse cohorts
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = getCohortProductStats(product);
  const price = product.course.price ?? 0;
  const lessonCount = product.course._count?.lessons;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/learn/cohorts">
          <ArrowLeft className="mr-2 size-4" />
          {user ? "My cohorts" : "All cohorts"}
        </Link>
      </Button>

      <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-muted/60 p-6 sm:p-8">
        {product.imageUrl && (
          <>
            <Image
              src={product.imageUrl}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-background/75" />
          </>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="size-3" />
                Cohort
              </Badge>
              {stats.isUpcoming && <Badge variant="outline">Starting soon</Badge>}
              {stats.isActive && <Badge variant="outline">In progress</Badge>}
              {stats.isFinished && <Badge variant="outline">Finished</Badge>}
              {isMember && (
                <Badge className="gap-1">
                  <CheckCircle2 className="size-3" />
                  You&apos;re in
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {product.name}
              </h1>
              <Link
                href={`/learn/catalog/${product.course.slug}`}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Includes the full course: {product.course.title}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {product.description && (
              <p className="max-w-2xl whitespace-pre-line text-muted-foreground">
                {product.description}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1.5">
                <CalendarDays className="size-3.5" />
                {formatCohortDateRange(product)}
              </Badge>
              <Badge variant="outline" className="gap-1.5">
                <Clock3 className="size-3.5" />
                {stats.durationWeeks} weeks
              </Badge>
              <Badge variant="outline" className="gap-1.5">
                <Users className="size-3.5" />
                {product._count.members} learners
              </Badge>
              {typeof product._count.liveSessions === "number" && (
                <Badge variant="outline" className="gap-1.5">
                  <Radio className="size-3.5" />
                  {product._count.liveSessions} live sessions
                </Badge>
              )}
            </div>
          </div>

          <Card className="h-fit border-primary/20 shadow-sm">
            <CardContent className="space-y-5 p-5 sm:p-6">
              <div>
                <p className="text-3xl font-semibold tracking-tight">
                  {price > 0 ? formatPrice(price) : "Free"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {price > 0
                    ? "Includes the full course and every live session"
                    : "No payment required"}
                </p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Starts</span>
                  <span className="font-medium">
                    {new Date(product.startDate).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Ends</span>
                  <span className="font-medium">
                    {new Date(product.endDate).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Seats</span>
                  <span className="font-medium">
                    {stats.seatsRemaining <= 5
                      ? `Only ${stats.seatsRemaining} left`
                      : `${stats.seatsRemaining} available`}
                  </span>
                </div>
              </div>

              {!user ? (
                <div className="space-y-2">
                  <Button asChild className="w-full">
                    <Link
                      href={`/login?next=${encodeURIComponent(
                        `/learn/cohorts/${product.id}`,
                      )}`}
                    >
                      Sign in to join
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link
                      href={`/register?next=${encodeURIComponent(
                        `/learn/cohorts/${product.id}`,
                      )}`}
                    >
                      Create an account
                    </Link>
                  </Button>
                </div>
              ) : isStudent ? (
                isMember ? (
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={working}
                      onClick={() => void handleLeave()}
                    >
                      <LogOut className="mr-2 size-4" />
                      Leave cohort
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      Your seat is saved. Rejoin any time before the cohort ends.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      disabled={working}
                      onClick={() => void handleJoin()}
                    >
                      {isEnrolled ? (
                        <>
                          <UserPlus className="mr-2 size-4" />
                          Join cohort
                        </>
                      ) : (
                        <>
                          Enrol in course
                          <ArrowRight className="ml-2 size-4" />
                        </>
                      )}
                    </Button>
                    {!isEnrolled && (
                      <p className="text-center text-xs text-muted-foreground">
                        Enrolment in {product.course.title} is required before
                        joining.
                      </p>
                    )}
                  </div>
                )
              ) : (
                <Button asChild variant="outline" className="w-full">
                  <Link href={user.role === Role.INSTRUCTOR ? "/studio/cohorts" : "/admin"}>
                    {user.role === Role.INSTRUCTOR
                      ? "Manage in studio"
                      : "Open admin console"}
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-8">
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Live schedule</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Show up, ask questions, and work through the hard parts with the
                group.
              </p>
            </div>

            {cohortSessions.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                  <CalendarDays className="size-8 text-muted-foreground" />
                  <p className="font-medium">No live sessions scheduled yet</p>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Sessions will appear here once the instructor publishes the
                    cohort calendar.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {cohortSessions.map((session) =>
                  isLiveSession(session) ? (
                    <LiveSessionCard
                      key={session.id}
                      session={session}
                      showContext={false}
                    />
                  ) : (
                    <PreviewSessionItem key={session.id} session={session} />
                  ),
                )}
              </div>
            )}

            {!isMember && cohortSessions.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Join links unlock after you join the cohort.
              </p>
            )}
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">What&apos;s included</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Everything in the course, plus the structure of a group.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <IncludedItem
                icon={<BookOpen className="size-4" />}
                title="Full course access"
                description={
                  typeof lessonCount === "number"
                    ? `${lessonCount} lessons, self-paced`
                    : "Every lesson, self-paced"
                }
              />
              <IncludedItem
                icon={<Users className="size-4" />}
                title="Small group"
                description={`${product._count.members} of ${COHORT_CAPACITY} seats filled`}
              />
              <IncludedItem
                icon={<Radio className="size-4" />}
                title="Live sessions"
                description={
                  typeof product._count.liveSessions === "number"
                    ? `${product._count.liveSessions} scheduled sessions`
                    : "Scheduled sessions"
                }
              />
              <IncludedItem
                icon={<Sparkles className="size-4" />}
                title="Instructor feedback"
                description="Direct feedback from the person teaching the course"
              />
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="size-4" />
                Your instructor
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarImage src={product.instructor.avatarUrl || undefined} />
                <AvatarFallback className="text-xs">
                  {initials(product.instructor.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {product.instructor.fullName}
                </p>
                <Link
                  href={`/creator/${product.instructor.id}`}
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  View creator profile
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="size-4" />
                Students
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!isMember ? (
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    {product._count.members === 0
                      ? "No students have joined yet. Be the first."
                      : `${product._count.members} ${
                          product._count.members === 1 ? "student has" : "students have"
                        } joined this cohort.`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Names appear once you join.
                  </p>
                </div>
              ) : members.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No students have joined yet. Be the first.
                </p>
              ) : (
                members.map((member) => (
                  <div key={member.id} className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarImage src={member.user.avatarUrl || undefined} />
                      <AvatarFallback className="text-xs">
                        {initials(member.user.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {member.user.fullName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        Joined{" "}
                        {new Date(member.joinedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function IncludedItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </span>
      <p className="mt-3 text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
