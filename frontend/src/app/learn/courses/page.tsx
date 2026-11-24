"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, CheckCircle2, Compass, Flame, LogIn, Sparkles, Users } from "lucide-react";

import { LearnCourseCard } from "@/components/learn/LearnCourseCard";
import { CoursesSkeleton } from "@/components/common/CoursesSkelton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import useEnrollment from "@/hooks/useEnrollment";
import useProgress from "@/hooks/useProgress";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function MyCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const { enrolledCourses, loading, error, getStudentCourses } =
    useEnrollment();
  const {
    overview,
    loading: progressLoading,
    fetchOverview,
  } = useProgress();

  useEffect(() => {
    if (authLoading || user?.role !== Role.STUDENT) return;
    void getStudentCourses();
    void fetchOverview();
  }, [authLoading, user, getStudentCourses, fetchOverview]);

  const progressByCourseId = useMemo(
    () =>
      new Map(overview.map((item) => [item.courseId, item])),
    [overview],
  );

  const completedCourses = overview.filter(
    (item) => item.status === "COMPLETED",
  ).length;
  const inProgressCourses = overview.filter(
    (item) => item.status === "IN_PROGRESS",
  ).length;

  if (
    authLoading ||
    ((loading || progressLoading) && enrolledCourses.length === 0)
  ) {
    return <CoursesSkeleton />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Card>
          <CardContent className="space-y-5 p-8 text-center sm:p-12">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BookOpen className="size-6" />
            </span>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight">
                Your learning, in one place
              </h1>
              <p className="mx-auto max-w-md text-muted-foreground">
                Sign in to pick up your courses, track progress, and keep your
                cohort sessions together.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/login?next=%2Flearn%2Fcourses">
                  <LogIn className="mr-2 size-4" />
                  Sign in
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/learn/catalog">
                  <Compass className="mr-2 size-4" />
                  Browse courses
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user.role !== Role.STUDENT) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <Sparkles className="mx-auto size-9 text-muted-foreground" />
            <h1 className="text-2xl font-semibold">
              Your courses are managed in your workspace
            </h1>
            <p className="text-sm text-muted-foreground">
              Student learning lives in the marketplace. Instructor and admin
              dashboards live in their own workspaces.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link
                  href={
                    user.role === Role.INSTRUCTOR ? "/studio/courses" : "/admin"
                  }
                >
                  <Users className="mr-2 size-4" />
                  Open workspace
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/learn/catalog">Browse marketplace</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const emptyEnrollmentMessage = error
    ?.toLowerCase()
    .includes("not enrolled in any courses");

  if (error && !emptyEnrollmentMessage) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <h1 className="text-xl font-semibold">
              Your courses couldn&apos;t load
            </h1>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={getStudentCourses}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Your library</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            My learning
          </h1>
          <p className="mt-2 text-muted-foreground">
            Pick up a course and keep moving forward.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/learn/catalog">
            <Compass className="mr-2 size-4" />
            Find a course
          </Link>
        </Button>
      </header>

      {enrolledCourses.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          <SummaryCard
            icon={<BookOpen className="size-4 text-primary" />}
            label="Enrolled courses"
            value={enrolledCourses.length}
          />
          <SummaryCard
            icon={<Flame className="size-4 text-orange-500" />}
            label="In progress"
            value={inProgressCourses}
          />
          <SummaryCard
            icon={<CheckCircle2 className="size-4 text-emerald-600" />}
            label="Completed"
            value={completedCourses}
          />
        </div>
      )}

      {enrolledCourses.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {enrolledCourses.map((course) => (
            <LearnCourseCard
              key={course.id}
              course={course}
              enrolled
              progress={progressByCourseId.get(course.id)?.percentage ?? null}
            />
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <Image
              src="/empty.svg"
              alt=""
              width={160}
              height={160}
              className="opacity-80"
            />
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">
                Your learning starts here
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                You haven&apos;t enrolled in a course yet. Browse the catalog to
                find something you&apos;re excited to learn.
              </p>
            </div>
            <Button asChild>
              <Link href="/learn/catalog">
                <BookOpen className="mr-2 size-4" />
                Browse courses
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-muted">
          {icon}
        </span>
        <div>
          <p className="text-2xl font-semibold leading-none">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
