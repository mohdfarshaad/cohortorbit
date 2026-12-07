"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  MessageCircle,
  PlayCircle,
  Users,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { LessonItem } from "@/components/lesson/LessonItem";
import CourseViewSkeleton from "@/components/common/CourseViewSkelton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import useLessons from "@/hooks/useLessons";
import useProgress from "@/hooks/useProgress";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function EnrolledCoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    course,
    loading: courseLoading,
    error: courseError,
    fetchCourseBySlug,
  } = useCourses();
  const {
    loading: enrollmentLoading,
    error: enrollmentError,
    getStudentCourses,
  } = useEnrollment();
  const {
    lessons,
    loading: lessonsLoading,
    error: lessonsError,
    fetchLessonsByCourseId,
  } = useLessons();
  const { progress, loading: progressLoading, fetchProgress } = useProgress();
  const [checkedSlug, setCheckedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (user?.role !== Role.STUDENT) {
      router.replace("/learn");
      return;
    }

    let active = true;

    async function loadEnrolledCourse() {
      const studentCourses = await getStudentCourses();
      if (!active) return;

      const enrolledCourse = studentCourses?.find((item) => item.slug === slug);
      if (!enrolledCourse) {
        router.replace(`/learn/catalog/${slug}`);
        return;
      }

      const selectedCourse = await fetchCourseBySlug(slug);
      if (!active) return;
      if (!selectedCourse) {
        setCheckedSlug(slug);
        return;
      }

      await Promise.all([
        fetchLessonsByCourseId(selectedCourse.id),
        fetchProgress(selectedCourse.id),
      ]);
      if (active) setCheckedSlug(slug);
    }

    void loadEnrolledCourse();
    return () => {
      active = false;
    };
  }, [
    authLoading,
    user,
    slug,
    router,
    getStudentCourses,
    fetchCourseBySlug,
    fetchLessonsByCourseId,
    fetchProgress,
  ]);

  const lessonNumber = useMemo(() => {
    const map = new Map<string, number>();
    lessons.forEach((lesson, index) => {
      map.set(lesson.id, index + 1);
    });
    return map;
  }, [lessons]);

  const sortedLessons = useMemo(
    () => [...lessons].sort((first, second) => first.order - second.order),
    [lessons],
  );

  const lessonGroups = useMemo(() => {
    const courseModules = course?.modules ?? [];

    if (courseModules.length === 0) {
      return [
        { id: "all", title: null as string | null, lessons: sortedLessons },
      ];
    }

    const groups = courseModules
      .map((module) => ({
        id: module.id,
        title: module.title as string | null,
        lessons: sortedLessons.filter(
          (lesson) => lesson.moduleId === module.id,
        ),
      }))
      .filter((group) => group.lessons.length > 0);

    const ungrouped = sortedLessons.filter(
      (lesson) =>
        !lesson.moduleId ||
        !courseModules.some((module) => module.id === lesson.moduleId),
    );

    if (ungrouped.length > 0) {
      groups.push({
        id: "ungrouped",
        title: "More lessons",
        lessons: ungrouped,
      });
    }

    return groups;
  }, [course?.modules, sortedLessons]);
  const isLoading =
    authLoading ||
    enrollmentLoading ||
    courseLoading ||
    lessonsLoading ||
    progressLoading ||
    checkedSlug !== slug;
  const error = enrollmentError || courseError || lessonsError;

  if (isLoading) {
    return <CourseViewSkeleton />;
  }

  if (!course || error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 py-12">
            <h1 className="text-xl font-semibold">
              Course details unavailable
            </h1>
            <p className="text-sm text-muted-foreground">
              {error || "This course could not be loaded."}
            </p>
            <Button asChild variant="outline">
              <Link href="/learn/courses">
                <ArrowLeft className="mr-2 size-4" />
                Back to my learning
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const percentage = Math.round(progress?.percentage ?? 0);

  return (
    <article className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/learn/courses">
          <ArrowLeft className="mr-2 size-4" />
          My learning
        </Link>
      </Button>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div className="space-y-8">
          <header className="space-y-4">
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <BookOpen className="size-4" />
              In your learning library
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {course.title}
            </h1>
            {course.description && (
              <p className="max-w-3xl whitespace-pre-line leading-7 text-muted-foreground">
                {course.description}
              </p>
            )}
          </header>

          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Course content</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
                </p>
              </div>
              {sortedLessons[0] && (
                <Button asChild size="sm" variant="outline">
                  <Link href={`/learn/courses/${slug}/lessons`}>
                    Start learning
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              )}
            </div>
            <Separator />
            {sortedLessons.length > 0 ? (
              <div className="space-y-6">
                {lessonGroups.map((group) => (
                  <div key={group.id} className="space-y-3">
                    {group.title && (
                      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                        {group.title}
                      </h3>
                    )}
                    <div className="divide-y overflow-hidden rounded-xl border">
                      {group.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex items-center gap-3 bg-card p-4"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
                            {lessonNumber.get(lesson.id)}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                              {lesson.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span className="capitalize">
                                {lesson.type?.toLowerCase() || "lesson"}
                              </span>
                              {lesson.duration && (
                                <span className="flex items-center gap-1">
                                  <Clock3 className="size-3" />
                                  {lesson.duration}
                                </span>
                              )}
                            </div>
                          </div>

                          <PlayCircle className="size-5 shrink-0 text-primary" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                There are no lessons in this course yet.
              </p>
            )}
          </section>
        </div>

        <aside>
          <Card className="overflow-hidden lg:sticky lg:top-24">
            <div className="relative aspect-video bg-muted">
              <Image
                src={
                  course.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"
                }
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 340px"
                className="object-cover"
              />
            </div>
            <CardContent className="space-y-5 p-6">
              <div>
                <p className="text-sm text-muted-foreground">Your progress</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-3xl font-semibold">{percentage}%</span>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock3 className="size-4" />
                    {progress?.completedLessons ?? 0} /{" "}
                    {progress?.totalLessons ?? lessons.length} lessons
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-[width]"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
              <Button asChild size="lg" className="w-full">
                <Link href={`/learn/courses/${slug}/lessons`}>
                  Continue course
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>

              <div className="grid gap-2">
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/learn/courses/${slug}/community`}>
                    <MessageCircle className="mr-2 size-4" />
                    Course community
                  </Link>
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/learn/cohorts">
                      <Users className="mr-2 size-4" />
                      Cohorts
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/learn/sessions">
                      <CalendarDays className="mr-2 size-4" />
                      Sessions
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </article>
  );
}
