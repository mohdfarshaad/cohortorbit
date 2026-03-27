"use client";

import { Separator } from "@/components/ui/separator";
import { Clock } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import useCourses from "@/hooks/useCourses";
import useLessons from "@/hooks/useLessons";
import useEnrollment from "@/hooks/useEnrollment";
import { LessonItem } from "@/components/lesson/LessonItem";
import { Button } from "@/components/ui/button";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CompactProgressCard } from "@/components/progress/CompactProgressCard";
import useProgress from "@/hooks/useProgress";
import { Course } from "@/lib/types/course.types";
import { CourseProgress } from "@/lib/types/progress.types";
import CourseViewSkeleton from "@/components/CourseViewSkelton";

export default function CourseDetailPage() {
  const params = useParams();
  const slug = String(params.slug);
  const router = useRouter();

  const { course, fetchCourseBySlug } = useCourses();
  const { lessons, fetchLessonsByCourseId } = useLessons();
  const { isCourseEnrolled, getStudentCourses } = useEnrollment();
  const { progress, fetchProgress } = useProgress();

  useEffect(() => {
    fetchCourseBySlug(slug);
    getStudentCourses();
  }, [slug, fetchCourseBySlug, getStudentCourses]);

  useEffect(() => {
    if (course?.id) {
      fetchLessonsByCourseId(course.id);
      isCourseEnrolled(course.id);
      fetchProgress(course.id);
    }
  }, [course?.id, fetchLessonsByCourseId, isCourseEnrolled, fetchProgress]);

  if (!course) return <CourseViewSkeleton />;
  const sortedLessons = [...lessons].sort((a, b) => a.order - b.order);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6 md:py-10">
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

          {/* MOBILE COURSE CARD */}
          <div className="block lg:hidden">
            <CourseCard course={course} router={router} progress={progress!} />
          </div>

          {/* Lessons */}
          <div className="space-y-4">
            <h2 className="text-lg md:text-xl font-semibold">
              Course Curriculum
            </h2>

            <Separator />

            <div className="space-y-3">
              {sortedLessons?.map((lesson) => (
                <LessonItem
                  key={lesson.id}
                  id={lesson.id}
                  title={lesson.title}
                  description={lesson.description}
                  order={lesson.order}
                  videoUrl={lesson.videoUrl}
                />
              ))}
            </div>
          </div>
        </div>

        {/* DESKTOP COURSE CARD */}
        <div className="hidden lg:block">
          <CourseCard course={course} router={router} progress={progress!} />
        </div>
      </div>
    </div>
  );
}

interface CourseCardProps {
  course: Course;
  router: AppRouterInstance;
  progress: CourseProgress;
}

export function CourseCard({ course, router, progress }: CourseCardProps) {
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

        <CompactProgressCard course={course} progressData={progress} />

        <Button
          size="lg"
          className="w-full"
          onClick={() => router.push(`/learn/courses/${course.slug}/lessons/`)}
        >
          View Course
        </Button>
      </CardContent>
    </Card>
  );
}
