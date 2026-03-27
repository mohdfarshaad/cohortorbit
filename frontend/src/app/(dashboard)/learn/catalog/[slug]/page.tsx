"use client";

import { Separator } from "@/components/ui/separator";
import { Clock } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import useCourses from "@/hooks/useCourses";
import useLessons from "@/hooks/useLessons";
import { CourseSyllabus } from "@/components/course/CourseSylabus";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { Course } from "@/lib/types/course.types";
import CourseViewSkeleton from "@/components/CourseViewSkelton";

export default function CatalogDetailPage() {
  const params = useParams();
  const slug = String(params.slug);
  const router = useRouter();

  const { course, fetchCourseBySlug } = useCourses();
  const { lessons, fetchLessonsByCourseId } = useLessons();

  useEffect(() => {
    fetchCourseBySlug(slug);
  }, [slug, fetchCourseBySlug]);

  useEffect(() => {
    if (course?.id) {
      fetchLessonsByCourseId(course.id);
    }
  }, [course?.id, fetchLessonsByCourseId]);

  if (!course) return <CourseViewSkeleton />;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-3 md:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT CONTENT */}
        <div className="lg:col-span-2 space-y-8">
          {/* Course Metadata */}
          <div className="space-y-4">
            <h1 className="text-2xl md:text-3xl font-bold">{course.title}</h1>

            <p className="text-muted-foreground text-base md:text-lg">
              {course.description}
            </p>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {lessons?.length} lessons
            </div>
          </div>
          <div className="block lg:hidden">
            <CourseCard course={course} router={router} />
          </div>
          <div className="space-y-4">
            <h2 className="text-lg md:text-xl font-semibold">
              Course Curriculum
            </h2>

            <Separator />

            <div className="space-y-3">
              {lessons?.map((lesson) => (
                <CourseSyllabus
                  key={lesson.id}
                  id={lesson.id}
                  title={lesson.title}
                  description={lesson.description}
                  order={lesson.order}
                />
              ))}
            </div>
          </div>
        </div>

        {/* DESKTOP COURSE CARD */}
        <div className="hidden lg:block">
          <CourseCard course={course} router={router} />
        </div>
      </div>
    </div>
  );
}

interface CourseCardProps {
  course: Course;
  router: AppRouterInstance;
}

export function CourseCard({ course, router }: CourseCardProps) {
  return (
    <Card className="lg:sticky lg:top-24">
      <CardContent className="p-6 space-y-5">
        <div className="relative aspect-video w-full rounded-md overflow-hidden">
          <Image
            src={course.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"}
            alt={course.title}
            fill
            className="object-cover"
          />
        </div>

        <h3 className="text-base font-semibold line-clamp-2">{course.title}</h3>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {course.description}
        </p>

        <div className="text-2xl md:text-3xl font-bold">₹{course.price}</div>

        <Button
          size="lg"
          className="w-full"
          onClick={() => router.push(`/learn/catalog/${course.slug}/order`)}
        >
          Enroll
        </Button>
      </CardContent>
    </Card>
  );
}
