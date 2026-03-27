"use client";

import { useEffect, useState, useMemo } from "react";
import { ChevronLeft, LayoutList } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import useLessons from "@/hooks/useLessons";
import useCourses from "@/hooks/useCourses";
import useProgress from "@/hooks/useProgress";

export default function CoursePlayerPage() {
  const { course, fetchCourseBySlug } = useCourses();
  const { lessons, loading, fetchLessonsByCourseId } = useLessons();
  const { progress, fetchProgress, completeLesson } = useProgress();

  const params = useParams();
  const slug = String(params?.slug);
  const router = useRouter();

  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);

  const sortedLessons = useMemo(() => {
    return [...lessons].sort((a, b) => a.order - b.order);
  }, [lessons]);

  useEffect(() => {
    const loadData = async () => {
      if (!slug) return;

      const fetchedCourse = await fetchCourseBySlug(slug);

      if (fetchedCourse?.id) {
        const [fetchedLessons, fetchedProgress] = await Promise.all([
          fetchLessonsByCourseId(fetchedCourse.id),
          fetchProgress(fetchedCourse.id),
        ]);

        if (fetchedLessons && fetchedLessons.length > 0) {
          const sorted = [...fetchedLessons].sort((a, b) => a.order - b.order);
          const initialId = fetchedProgress?.currentLessonId ?? sorted[0].id;
          setCurrentLessonId(initialId);
        }
      }
    };

    loadData();
  }, [slug, fetchCourseBySlug, fetchLessonsByCourseId, fetchProgress]);

  const currentIndex = sortedLessons.findIndex((l) => l.id === currentLessonId);
  const currentLesson = sortedLessons[currentIndex];
  const nextLesson = sortedLessons[currentIndex + 1];

  const allLessonsCompleted =
    progress &&
    progress.totalLessons > 0 &&
    progress.completedLessons === progress.totalLessons;

  const handleCompleteLesson = async () => {
    if (!currentLessonId || !course?.id) return;

    await completeLesson(currentLessonId, course.id);
    await fetchProgress(course.id);
    if (nextLesson) {
      setCurrentLessonId(nextLesson.id);
    }
  };

  if (loading || !currentLesson) {
    return <CoursePlayerSkeleton />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="h-14 border-b flex items-center justify-between px-4 bg-card">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.replace(`/learn/courses/${course?.slug}`)}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <Separator orientation="vertical" className="h-6 mx-4" />
          <h2 className="hidden lg:block text-sm font-semibold">
            {course?.title}
          </h2>
        </div>

        {allLessonsCompleted && (
          <Button
            className="bg-green-600 hover:bg-green-700 animate-in fade-in zoom-in duration-300"
            onClick={() =>
              router.push(`/learn/courses/${course?.slug}/lessons/quiz`)
            }
          >
            Take Quiz
          </Button>
        )}
      </header>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-0 md:p-4 space-y-6">
            {/* Video Player */}
            <div className="aspect-video rounded-xl overflow-hidden bg-black shadow-lg">
              <iframe
                src={currentLesson.videoUrl}
                className="w-full h-full"
                allowFullScreen
                title={currentLesson.title}
              />
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">{currentLesson.title}</h1>
                <p className="text-muted-foreground mt-1">
                  {currentLesson.description ?? "No description available."}
                </p>
              </div>

              <Button
                onClick={handleCompleteLesson}
                size="lg"
                className="shrink-0"
              >
                {nextLesson ? "Complete & Next Lesson" : "Finish Course"}
              </Button>
            </div>

            {/* Top Progress Update Section */}
            <div className="p-4 border rounded-xl bg-card/50">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">Total Progress</span>
                <span className="text-primary font-bold">
                  {Math.round(progress?.percentage ?? 0)}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2.5">
                <div
                  className="bg-primary h-2.5 rounded-full transition-all duration-700 ease-in-out"
                  style={{ width: `${progress?.percentage ?? 0}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {progress?.completedLessons ?? 0} /{" "}
                {progress?.totalLessons ?? 0} lessons completed
              </p>
            </div>
          </div>
        </main>

        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l bg-card flex flex-col">
          <div className="p-4 border-b flex items-center gap-2">
            <LayoutList className="h-4 w-4" />
            <h3 className="font-semibold">Course Content</h3>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {sortedLessons.map((lesson, index) => {
                const isActive = lesson.id === currentLessonId;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => setCurrentLessonId(lesson.id)}
                    className={`w-full text-left p-3 rounded-lg transition-all
                    ${isActive ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-muted"}`}
                  >
                    <p className="text-sm font-medium">
                      {index + 1}. {lesson.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}

export function CoursePlayerSkeleton() {
  return (
    <div className="flex flex-col min-h-screen animate-pulse">
      {/* Header */}
      <div className="h-14 border-b flex items-center px-4">
        <div className="h-8 w-32 bg-muted rounded" />
      </div>

      <div className="flex flex-col lg:flex-row flex-1">
        {/* Main */}
        <div className="flex-1 p-4 space-y-6">
          {/* Video */}
          <div className="aspect-video bg-muted rounded-xl" />

          {/* Title */}
          <div className="space-y-2">
            <div className="h-6 w-2/3 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
          </div>

          {/* Button */}
          <div className="h-12 w-48 bg-muted rounded" />

          {/* Progress */}
          <div className="space-y-2">
            <div className="h-4 w-40 bg-muted rounded" />
            <div className="h-2 w-full bg-muted rounded" />
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 border-l p-4 space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 w-full bg-muted rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
