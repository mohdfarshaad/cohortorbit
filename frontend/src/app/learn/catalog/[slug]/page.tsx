"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, LockKeyhole } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import CourseViewSkeleton from "@/components/CourseViewSkelton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function CatalogCoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { courses, loading, error, fetchAllCourses } = useCourses();
  const { enrolledCourseIds, getStudentCourses, toggleEnrollment, error: enrollmentError } =
    useEnrollment();
  const { user, loading: authLoading } = useAuth();
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentLoaded, setEnrollmentLoaded] = useState(false);

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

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

  const course = courses.find((item) => item.slug === slug);
  const isEnrolled = course
    ? enrolledCourseIds.includes(course.id)
    : false;
  const enrollmentCheckFailed =
    user?.role === Role.STUDENT &&
    Boolean(enrollmentError) &&
    !enrollmentError?.toLowerCase().includes("not enrolled in any courses");
  const purchaseHref = `/learn/catalog/${slug}/order`;
  const learningHref = `/learn/courses/${slug}`;
  const signInHref = `/login?next=${encodeURIComponent(`/learn/catalog/${slug}`)}`;

  const handleFreeEnrollment = async () => {
    if (!course || enrolling) return;
    if (user?.role !== Role.STUDENT) {
      router.push(signInHref);
      return;
    }

    setEnrolling(true);
    const result = await toggleEnrollment(course.id);
    setEnrolling(false);

    if (!result) {
      toast.error(enrollmentError || "Could not enroll in this course.");
      return;
    }

    toast.success("You’re enrolled. Let’s start learning.");
    router.push(learningHref);
  };

  if (loading && courses.length === 0) {
    return <CourseViewSkeleton />;
  }

  if (!course) {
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

  return (
    <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
      <div className="mb-8">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/learn/catalog">
            <ArrowLeft className="mr-2 size-4" />
            All courses
          </Link>
        </Button>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
        <div className="space-y-8">
          <header className="space-y-5">
            <p className="text-sm font-medium text-primary">Course overview</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
              {course.title}
            </h1>
            {course.instructor?.fullName && (
              <p className="text-sm text-muted-foreground">
                Created by{" "}
                <span className="font-medium text-foreground">
                  {course.instructor.fullName}
                </span>
              </p>
            )}
            {course.description && (
              <p className="max-w-3xl whitespace-pre-line text-base leading-7 text-muted-foreground">
                {course.description}
              </p>
            )}
          </header>

          <section className="space-y-3 border-t pt-7">
            <div className="flex items-center gap-2">
              <BookOpen className="size-5 text-primary" />
              <h2 className="text-xl font-semibold">Course content</h2>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              The lesson outline is not included in the public course data yet.
              Enrolled learners can access course lessons from their learning
              space.
            </p>
          </section>
        </div>

        <aside>
          <Card className="overflow-hidden lg:sticky lg:top-24">
            <div className="relative aspect-video bg-muted">
              <Image
                src={course.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"}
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
                  {course.price > 0
                    ? `₹${course.price.toLocaleString("en-IN")}`
                    : "Free"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Course access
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
              ) : course.price === 0 ? (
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
                <Button asChild size="lg" className="w-full">
                  <Link href={purchaseHref}>
                    Enroll now
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              )}
              <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <LockKeyhole className="size-3.5" />
                Secure checkout through Cohort
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </article>
  );
}
