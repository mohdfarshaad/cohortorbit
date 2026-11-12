"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Compass } from "lucide-react";

import { LearnCourseCard } from "@/components/learn/LearnCourseCard";
import { CoursesSkeleton } from "@/components/CoursesSkelton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import useEnrollment from "@/hooks/useEnrollment";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function MyCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const {
    enrolledCourses,
    loading,
    error,
    getStudentCourses,
  } = useEnrollment();

  useEffect(() => {
    if (authLoading || user?.role !== Role.STUDENT) return;
    getStudentCourses();
  }, [authLoading, user, getStudentCourses]);

  if (authLoading || (loading && enrolledCourses.length === 0)) {
    return <CoursesSkeleton />;
  }

  const emptyEnrollmentMessage = error
    ?.toLowerCase()
    .includes("not enrolled in any courses");

  if (error && !emptyEnrollmentMessage) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <h1 className="text-xl font-semibold">Your courses couldn&apos;t load</h1>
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

      {enrolledCourses.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {enrolledCourses.map((course) => (
            <LearnCourseCard key={course.id} course={course} enrolled />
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
              <h2 className="text-xl font-semibold">Your learning starts here</h2>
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
