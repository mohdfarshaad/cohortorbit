"use client";

import LearnPageSkeleton from "@/components/LearnPageSkelton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import useProgress from "@/hooks/useProgress";
import { Course } from "@/lib/types/course.types";
import { useAuth } from "@/providers/AuthProvider";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export default function Page() {
  const { loading, courses, course, fetchCourseById, fetchAllCourses } =
    useCourses();
  const { isCourseEnrolled, getStudentCourses } = useEnrollment();
  const { user } = useAuth();
  const { continueCourseId, progress, fetchProgress, fetchContinueCourse } =
    useProgress();

  useEffect(() => {
    fetchAllCourses();
    getStudentCourses();
    fetchContinueCourse();
  }, [fetchAllCourses, getStudentCourses, fetchContinueCourse]);

  useEffect(() => {
    if (continueCourseId) {
      fetchCourseById(continueCourseId);
      fetchProgress(continueCourseId);
    }
  }, [continueCourseId, fetchProgress, fetchCourseById, fetchContinueCourse]);

  if (!courses || loading) {
    return <LearnPageSkeleton />;
  }

  const continueCourse = course;

  const unEnrolledCourses = courses.filter(
    (course) => !isCourseEnrolled(course.id),
  );

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-8 md:space-y-10">
      {/* Banner */}
      <header className="relative overflow-hidden rounded-2xl border bg-linear-to-br from-primary/10 via-background to-background p-5 md:p-8 flex flex-col gap-3 shadow-sm">
        {/* Subtle background accent */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(var(--primary),0.15),transparent_60%)] pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 flex flex-col gap-2">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight leading-tight">
            Welcome back,{" "}
            <span className="text-primary">
              {user?.fullName
                ? user.fullName.split(" ").slice(0, 2).join(" ")
                : "Learner"}
            </span>
          </h1>

          <p className="text-muted-foreground text-sm md:text-base max-w-2xl">
            Continue building your expertise. Pick up where you left off or
            discover new courses to stay ahead.
          </p>
        </div>
      </header>

      {/* Continue Learning */}
      {continueCourse && (
        <section>
          <Card className="overflow-hidden border-2 border-primary/10 bg-linear-to-br from-primary/5 to-transparent">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 p-4 md:p-6 space-y-4 md:space-y-6">
                <div className="space-y-2">
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary border-none"
                  >
                    CONTINUE LEARNING
                  </Badge>

                  <h2 className="text-xl md:text-2xl font-bold">
                    {continueCourse.title}
                  </h2>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Course Progress</span>
                    <span>{progress?.completedLessons}%</span>
                  </div>

                  <Progress value={progress?.percentage} className="h-2" />
                </div>

                <Button asChild size="default" className="rounded-full px-8">
                  <Link href={`/learn/courses/${continueCourse.slug}/lessons`}>
                    Resume Learning
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="hidden md:block relative min-h-40">
                <Image
                  src={
                    continueCourse.thumbnailUrl ||
                    "/images/thumbnail_placeholder.jpeg"
                  }
                  alt={continueCourse.title}
                  fill
                  className="object-cover opacity-90"
                />
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* All Courses */}
      <section className="space-y-4">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <h2 className="text-xl md:text-2xl font-semibold">Courses</h2>
              <span className="inline-flex items-center justify-center px-2 py-1 text-sm font-medium rounded-full">
                {courses.length}
              </span>
            </div>

            <Link href="/learn/catalog">
              <Button variant="outline" size="sm">
                See All
              </Button>
            </Link>
          </div>

          <div className="relative w-full">
            <CourseCarousel courses={unEnrolledCourses} />
          </div>
        </div>
      </section>
    </div>
  );
}

export function CourseCarousel({ courses }: { courses: Course[] }) {
  return (
    <div className="space-y-4 ">
      <div className="block lg:hidden">
        <ScrollArea className="h-125 w-full">
          <div className="flex flex-col gap-4">
            {courses.map((course) => (
              <div key={course.id} className="w-full">
                <Card className="flex flex-col overflow-hidden hover:shadow-md transition">
                  <div className="relative aspect-video w-full">
                    <Image
                      src={
                        course.thumbnailUrl ||
                        "/images/thumbnail_placeholder.jpeg"
                      }
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <CardContent className="p-3 space-y-2">
                    <h3 className="text-sm font-semibold line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {course.description}
                    </p>
                  </CardContent>

                  <CardFooter className="mt-auto p-3 pt-0">
                    <Link
                      href={`/learn/catalog/${course.slug}`}
                      className="w-full"
                    >
                      <Button className="w-full text-sm" size="sm">
                        Enroll Now
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </div>
            ))}
          </div>
          <ScrollBar orientation="vertical" />
        </ScrollArea>
      </div>

      <div className="hidden lg:block w-full overflow-x-auto">
        <div className="flex gap-6 pb-4 min-w-min">
          {courses.map((course) => (
            <div
              key={course.id}
              className="flex-none w-70 md:w-75 lg:w-[320px]"
            >
              <Card className="h-full flex flex-col overflow-hidden hover:shadow-md transition">
                <div className="relative aspect-video w-full">
                  <Image
                    src={
                      course.thumbnailUrl ||
                      "/images/thumbnail_placeholder.jpeg"
                    }
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                </div>

                <CardContent className="p-4 space-y-2">
                  <h3 className="text-base font-semibold line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                </CardContent>

                <CardFooter className="mt-auto p-4 pt-0">
                  <Link
                    href={`/learn/catalog/${course.slug}`}
                    className="w-full"
                  >
                    <Button className="w-full">Enroll Now</Button>
                  </Link>
                </CardFooter>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
