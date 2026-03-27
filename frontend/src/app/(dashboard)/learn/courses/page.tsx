"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import useEnrollment from "@/hooks/useEnrollment";
import { useAuth } from "@/providers/AuthProvider";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { CoursesSkeleton } from "@/components/CoursesSkelton";

export default function Page() {
  const { user } = useAuth();
  const studentId = user?.id;

  const { loading, enrolledCourses, getStudentCourses } = useEnrollment();

  useEffect(() => {
    if (studentId) {
      getStudentCourses();
    }
  }, [studentId, getStudentCourses]);

  const hasCourses = enrolledCourses && enrolledCourses.length > 0;

  if (!enrolledCourses || loading) {
    <CoursesSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {hasCourses ? (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {enrolledCourses.map((course) => (
            <Card
              key={course.id}
              className="overflow-hidden hover:shadow-md transition"
            >
              <div className="relative h-40 w-full">
                <Image
                  src={
                    course.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"
                  }
                  alt={course.title}
                  fill
                  className="object-cover"
                />
              </div>

              <CardContent className="p-4 space-y-3">
                <h2 className="text-sm font-semibold line-clamp-2">
                  {course.title}
                </h2>

                <p className="text-xs text-muted-foreground line-clamp-2">
                  {course.description}
                </p>

                <Link
                  href={`/learn/courses/${course.slug}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Continue Learning
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 space-y-6">
          <Image
            src="/empty.svg"
            alt="No courses"
            width={220}
            height={220}
            className="opacity-80"
          />

          <div className="space-y-2">
            <h2 className="text-xl font-semibold">No Enrolled Courses Yet</h2>

            <p className="text-muted-foreground text-sm max-w-md">
              You havent enrolled in any courses. Browse our catalog to start
              learning new skills.
            </p>
          </div>

          <Link href="/learn/catalog">
            <Button size="lg">Browse Course Catalog</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
