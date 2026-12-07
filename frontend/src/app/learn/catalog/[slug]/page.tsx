"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  LockKeyhole,
  MessageCircle,
  PlayCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import CourseViewSkeleton from "@/components/common/CourseViewSkelton";
import { AddToCartButton } from "@/components/marketplace/AddToCartButton";
import { WishlistButton } from "@/components/marketplace/WishlistButton";
import { CourseReviews } from "@/components/reviews/CourseReviews";
import { RatingStars } from "@/components/reviews/RatingStars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function CatalogCoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { course, loading, error, fetchCourseBySlug } = useCourses();
  const {
    enrolledCourseIds,
    getStudentCourses,
    toggleEnrollment,
    error: enrollmentError,
  } = useEnrollment();
  const { user, loading: authLoading } = useAuth();
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentLoaded, setEnrollmentLoaded] = useState(false);

  useEffect(() => {
    if (!slug) return;
    void fetchCourseBySlug(slug);
  }, [slug, fetchCourseBySlug]);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    async function checkEnrollment() {
      if (user?.role === Role.STUDENT) {
        await getStudentCourses();
      }
      if (active) setEnrollmentLoaded(true);
    }

    void checkEnrollment();
    return () => {
      active = false;
    };
  }, [authLoading, user, getStudentCourses]);

  const selectedCourse = course?.slug === slug ? course : null;
  const isEnrolled = selectedCourse
    ? enrolledCourseIds.includes(selectedCourse.id)
    : false;
  const enrollmentCheckFailed =
    user?.role === Role.STUDENT &&
    Boolean(enrollmentError) &&
    !enrollmentError?.toLowerCase().includes("not enrolled in any courses");
  const purchaseHref = `/learn/catalog/${slug}/order`;
  const learningHref = `/learn/courses/${slug}`;
  const signInHref = `/login?next=${encodeURIComponent(`/learn/catalog/${slug}`)}`;

  const lessons = useMemo(
    () =>
      [...(selectedCourse?.lessons ?? [])].sort(
        (first, second) => first.order - second.order,
      ),
    [selectedCourse?.lessons],
  );

  const lessonNumber = useMemo(() => {
    const map = new Map<string, number>();
    lessons.forEach((lesson, index) => {
      map.set(lesson.id, index + 1);
    });
    return map;
  }, [lessons]);

  const lessonGroups = useMemo(() => {
    const courseModules = selectedCourse?.modules ?? [];

    if (courseModules.length === 0) {
      return [{ id: "all", title: null as string | null, lessons }];
    }

    const groups = courseModules
      .map((module) => ({
        id: module.id,
        title: module.title as string | null,
        lessons: lessons.filter((lesson) => lesson.moduleId === module.id),
      }))
      .filter((group) => group.lessons.length > 0);

    const ungrouped = lessons.filter(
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
  }, [selectedCourse?.modules, lessons]);

  const handleFreeEnrollment = async () => {
    if (!selectedCourse || enrolling) return;
    if (user?.role !== Role.STUDENT) {
      router.push(signInHref);
      return;
    }

    setEnrolling(true);
    const result = await toggleEnrollment(selectedCourse.id);
    setEnrolling(false);

    if (!result) {
      toast.error(enrollmentError || "Could not enroll in this course.");
      return;
    }

    toast.success("You're enrolled. Let's start learning.");
    router.push(learningHref);
  };

  if (loading && !selectedCourse) {
    return <CourseViewSkeleton />;
  }

  if (!selectedCourse) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Card>
          <CardContent className="space-y-4 py-12">
            <h1 className="text-2xl font-semibold">
              {error ? "Course details are unavailable" : "Course not found"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {error ||
                "This course may have been unpublished or the link may be incorrect."}
            </p>
            <Button asChild variant="outline">
              <Link href="/learn/catalog">
                <ArrowLeft className="mr-2 size-4" />
                Back to courses
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const reviewCount = selectedCourse.reviewCount ?? 0;
  const averageRating = selectedCourse.averageRating ?? 0;

  return (
    <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/learn/catalog">
            <ArrowLeft className="mr-2 size-4" />
            All courses
          </Link>
        </Button>

        <WishlistButton courseId={selectedCourse.id} variant="button" />
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
        <div className="space-y-10">
          <header className="space-y-5">
            <p className="text-sm font-medium text-primary">Course overview</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
              {selectedCourse.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {selectedCourse.instructor?.fullName && (
                <span className="flex items-center gap-2">
                  <Avatar size="sm">
                    <AvatarImage
                      src={selectedCourse.instructor.avatarUrl || undefined}
                    />
                    <AvatarFallback>
                      {selectedCourse.instructor.fullName
                        .split(/\s+/)
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span>
                    Created by{" "}
                    <span className="font-medium text-foreground">
                      {selectedCourse.instructor.fullName}
                    </span>
                  </span>
                </span>
              )}

              {reviewCount > 0 ? (
                <span className="flex items-center gap-2">
                  <RatingStars rating={averageRating} size="sm" />
                  <span className="font-medium text-foreground">
                    {averageRating.toFixed(1)}
                  </span>
                  <span>
                    ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </span>
              ) : (
                <span>New course</span>
              )}

              {lessons.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <BookOpen className="size-4" />
                  {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
                </span>
              )}
            </div>

            {selectedCourse.description && (
              <p className="max-w-3xl whitespace-pre-line text-base leading-7 text-muted-foreground">
                {selectedCourse.description}
              </p>
            )}
          </header>

          <section className="space-y-4 border-t pt-8">
            <div>
              <h2 className="text-xl font-semibold">Course content</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {lessons.length > 0
                  ? `${lessons.length} ${
                      lessons.length === 1 ? "lesson" : "lessons"
                    } in this course`
                  : "The instructor is still building this course."}
              </p>
            </div>

            {lessons.length > 0 ? (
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

                          {isEnrolled ? (
                            <PlayCircle className="size-5 shrink-0 text-primary" />
                          ) : (
                            <LockKeyhole className="size-4 shrink-0 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                Lessons will appear here once the instructor publishes them.
              </p>
            )}

            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">Learn with a community</p>
                <p className="text-sm text-muted-foreground">
                  {isEnrolled
                    ? "Ask questions in the course community and join live sessions with your cohort."
                    : "Enrolling gives you access to the course community, cohorts, and live sessions."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {isEnrolled ? (
                  <>
                    <Button asChild size="sm" variant="outline">
                      <Link
                        href={`/learn/courses/${selectedCourse.slug}/community`}
                      >
                        <MessageCircle className="mr-2 size-4" />
                        Community
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link href="/learn/cohorts">
                        <Users className="mr-2 size-4" />
                        Cohorts
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    {selectedCourse.instructor?.id && (
                      <Button asChild size="sm" variant="outline">
                        <Link
                          href={`/creator/${selectedCourse.instructor.id}`}
                        >
                          <Users className="mr-2 size-4" />
                          Meet the creator
                        </Link>
                      </Button>
                    )}
                    <Button asChild size="sm" variant="ghost">
                      <Link href="/learn/creators">Browse creators</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </section>

          <CourseReviews
            courseId={selectedCourse.id}
            courseTitle={selectedCourse.title}
            canReview={isEnrolled}
          />
        </div>

        <aside>
          <Card className="overflow-hidden lg:sticky lg:top-24">
            <div className="relative aspect-video bg-muted">
              <Image
                src={
                  selectedCourse.thumbnailUrl ||
                  "/images/thumbnail_placeholder.jpeg"
                }
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 360px"
                className="object-cover"
                priority
              />
            </div>
            <CardContent className="space-y-5 p-6">
              <div className="space-y-1">
                <p className="text-3xl font-semibold">
                  {selectedCourse.price > 0
                    ? `₹${selectedCourse.price.toLocaleString("en-IN")}`
                    : "Free"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedCourse.price > 0
                    ? "One-time payment • Lifetime access"
                    : "Free access • Lifetime learning"}
                </p>
              </div>

              {enrollmentCheckFailed ? (
                <div className="space-y-2">
                  <p className="text-center text-sm text-destructive">
                    We couldn&apos;t verify your enrollment.
                  </p>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => getStudentCourses()}
                  >
                    Retry
                  </Button>
                </div>
              ) : user?.role === Role.INSTRUCTOR ? (
                <p className="rounded-md bg-muted px-3 py-2 text-center text-sm text-muted-foreground">
                  Learner accounts can enroll in courses.
                </p>
              ) : !enrollmentLoaded ? (
                <Button size="lg" className="w-full" disabled>
                  Checking access...
                </Button>
              ) : isEnrolled ? (
                <Button asChild size="lg" className="w-full">
                  <Link href={learningHref}>
                    Go to course
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              ) : selectedCourse.price === 0 ? (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleFreeEnrollment}
                  disabled={enrolling || authLoading || !enrollmentLoaded}
                >
                  {enrolling
                    ? "Joining..."
                    : user?.role === Role.STUDENT
                      ? "Join free course"
                      : "Sign in to enroll"}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              ) : (
                <div className="space-y-2">
                  <AddToCartButton
                    courseId={selectedCourse.id}
                    price={selectedCourse.price}
                    className="w-full"
                  />
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="w-full"
                  >
                    <Link href={purchaseHref}>
                      Buy now
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                </div>
              )}

              <div className="space-y-2 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary" />
                  Secure checkout through Cohort
                </p>
                <p className="flex items-center gap-2">
                  <BookOpen className="size-4 text-primary" />
                  Learn at your own pace
                </p>
              </div>

              {isEnrolled && (
                <Badge
                  variant="secondary"
                  className="w-full justify-center py-1.5"
                >
                  You already have access to this course
                </Badge>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </article>
  );
}
