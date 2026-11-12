"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  GraduationCap,
  Search,
} from "lucide-react";

import { LearnCourseCard } from "@/components/learn/LearnCourseCard";
import LearnPageSkeleton from "@/components/LearnPageSkelton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import useProgress from "@/hooks/useProgress";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function LearnHomePage() {
  const { user, loading: authLoading } = useAuth();
  const { courses, course, loading, error, fetchCourseById, fetchAllCourses } =
    useCourses();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();
  const {
    continueCourseId,
    progress,
    fetchProgress,
    fetchContinueCourse,
  } = useProgress();

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

  useEffect(() => {
    if (authLoading || user?.role !== Role.STUDENT) return;
    getStudentCourses();
    fetchContinueCourse();
  }, [authLoading, user, getStudentCourses, fetchContinueCourse]);

  useEffect(() => {
    if (!user || !continueCourseId) return;
    fetchCourseById(continueCourseId);
    fetchProgress(continueCourseId);
  }, [user, continueCourseId, fetchCourseById, fetchProgress]);

  if (loading && courses.length === 0) {
    return <LearnPageSkeleton />;
  }

  const continueCourse =
    user && course?.id === continueCourseId ? course : null;
  const featuredCourses = courses.slice(0, 4);
  const firstName = user?.fullName?.trim().split(/\s+/)[0];

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 md:space-y-16 md:py-12">
      <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-muted/70 px-6 py-10 sm:px-10 md:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 text-sm text-muted-foreground">
            <GraduationCap className="size-4 text-primary" />
            Learn from people who do the work
          </div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            {firstName ? (
              <>
                Welcome back, <span className="text-primary">{firstName}.</span>
              </>
            ) : (
              <>
                Make room for{" "}
                <span className="text-primary">what&apos;s next.</span>
              </>
            )}
          </h1>
          <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Practical courses, thoughtful instructors, and a learning space
            that helps you turn curiosity into real skills.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/learn/catalog">
                <Search className="mr-2 size-4" />
                Explore courses
              </Link>
            </Button>
            {!user && (
              <Button asChild size="lg" variant="outline">
                <Link href="/register">
                  Teach on Cohort
                  <ArrowUpRight className="ml-2 size-4" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {user?.role === Role.STUDENT && continueCourse && (
        <section className="space-y-5">
          <div>
            <p className="text-sm font-medium text-primary">Your learning</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Pick up where you left off
            </h2>
          </div>
          <Card className="overflow-hidden">
            <div className="grid md:grid-cols-[1.2fr_0.8fr]">
              <CardContent className="flex flex-col justify-center gap-5 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="size-4 text-primary" />
                  Continue learning
                </div>
                <h3 className="text-2xl font-semibold">
                  {continueCourse.title}
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {Math.round(progress?.percentage ?? 0)}%
                    </span>
                  </div>
                  <Progress value={progress?.percentage ?? 0} />
                </div>
                <div>
                  <Button asChild>
                    <Link
                      href={`/learn/courses/${continueCourse.slug}/lessons`}
                    >
                      Resume course
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
              <div className="relative hidden min-h-64 bg-muted md:block">
                <Image
                  src={
                    continueCourse.thumbnailUrl ||
                    "/images/thumbnail_placeholder.jpeg"
                  }
                  alt=""
                  fill
                  sizes="40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Card>
        </section>
      )}

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Find your next skill</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Explore courses
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Discover courses and learn at your own pace.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/learn/catalog">
              Browse all
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        {error ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="font-medium">Courses couldn&apos;t be loaded.</p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
              <Button className="mt-4" variant="outline" onClick={fetchAllCourses}>
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : featuredCourses.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((item) => (
              <LearnCourseCard
                key={item.id}
                course={item}
                enrolled={enrolledCourseIds.includes(item.id)}
              />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <Compass className="size-9 text-muted-foreground" />
              <h3 className="font-semibold">No published courses yet</h3>
              <p className="max-w-md text-sm text-muted-foreground">
                Check back soon to explore new courses from Cohort instructors.
              </p>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
