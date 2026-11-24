"use client";

import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";
import { Searchbar } from "@/components/common/Searchbar";
import useCourses from "@/hooks/useCourses";
import PublishBadge from "@/components/course/PublishBadge";
import { CoursesSkeleton } from "@/components/common/CoursesSkelton";

export default function InstructorCoursesPage() {
  const {
    courses,
    loading: courseLoading,
    fetchInstructorCourses,
  } = useCourses();

  const router = useRouter();

  useEffect(() => {
    fetchInstructorCourses();
  }, [fetchInstructorCourses]);

  if (courseLoading || !courses) {
    return <CoursesSkeleton />;
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl sm:text-2xl font-semibold">Your Courses</h1>

        <div className="w-full sm:max-w-md">
          <Searchbar />
        </div>

        <Link href="/studio/courses/new" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Create Course
          </Button>
        </Link>
      </div>

      {courses && courses.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="overflow-hidden hover:shadow-md transition"
            >
              {/* Thumbnail */}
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

              <CardContent className="p-4 space-y-4">
                <div>
                  <h2 className="text-lg font-semibold line-clamp-1">
                    {course.title}
                  </h2>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                </div>

                <div className="flex justify-between">
                  <PublishBadge
                    title={course.isPublished ? "Published" : "Unpublished"}
                    isPublish={course.isPublished}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      router.push(`/studio/courses/${course.slug}`)
                    }
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="min-h-[60vh] flex flex-col justify-center items-center gap-4 text-center">
          <h2 className="text-xl font-medium">No courses found</h2>
          <p className="text-muted-foreground">
            Create your first course to get started.
          </p>
          <Link href="/studio/courses/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Course
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
