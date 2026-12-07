"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  ListVideo,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import useLessons from "@/hooks/useLessons";
import useProgress from "@/hooks/useProgress";
import { Lesson } from "@/lib/types/lesson.types";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

function isDirectVideo(url?: string | null) {
  return Boolean(url && /\.(mp4|webm|ogg)(\?|#|$)/i.test(url));
}

function getYouTubeEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return `https://www.youtube.com/embed/${parsed.pathname.split("/").filter(Boolean)[0]}`;
    }

    const videoId = parsed.searchParams.get("v");
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;

    if (parsed.pathname.startsWith("/embed/")) return url;

    if (parsed.pathname.startsWith("/shorts/") || parsed.pathname.startsWith("/live/")) {
      const id = parsed.pathname.split("/").filter(Boolean)[1];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    return url;
  } catch {
    return url;
  }
}

function getTwitchEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    const parent =
      typeof window !== "undefined" ? window.location.hostname : "";

    if (parsed.pathname.includes("/videos/")) {
      const id = parsed.pathname.split("/videos/")[1]?.split("/")[0];
      if (id) {
        return `https://player.twitch.tv/?video=${id}&parent=${parent}&autoplay=false`;
      }
    }

    const channel = parsed.pathname.split("/").filter(Boolean)[0];
    if (channel) {
      return `https://player.twitch.tv/?channel=${channel}&parent=${parent}&autoplay=false`;
    }

    return url;
  } catch {
    return url;
  }
}

function LessonContent({ lesson }: { lesson: Lesson }) {
  const type = lesson.type ?? "VIDEO";

  if (type === "TEXT" || type === "ARTICLE") {
    return (
      <Card>
        <CardContent className="space-y-3 p-6">
          {type === "ARTICLE" && (
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <FileText className="size-4" />
              Article
            </p>
          )}
          <div className="whitespace-pre-line leading-7">
            {lesson.content || "This lesson does not have content yet."}
          </div>
          {lesson.resourceUrl && (
            <Button asChild variant="outline" size="sm">
              <a href={lesson.resourceUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="mr-2 size-4" />
                {lesson.resourceName || "Open resource"}
              </a>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (type === "PDF" || type === "FILE" || type === "RESOURCE") {
    const isPdf = type === "PDF";

    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            {isPdf ? (
              <FileText className="size-6" />
            ) : (
              <Download className="size-6" />
            )}
          </span>
          <div>
            <p className="font-semibold">
              {lesson.resourceName ||
                (isPdf ? "Lesson PDF" : "Lesson resource")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {lesson.content ||
                "Open this resource in a new tab to continue the lesson."}
            </p>
          </div>
          {lesson.resourceUrl && (
            <Button asChild>
              <a href={lesson.resourceUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="mr-2 size-4" />
                {isPdf ? "Open PDF" : "Open resource"}
              </a>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  const rawUrl = lesson.videoUrl || "";
  const isYouTube =
    type === "YOUTUBE" ||
    rawUrl.includes("youtube.com") ||
    rawUrl.includes("youtu.be");
  const src = isYouTube
    ? getYouTubeEmbedUrl(rawUrl)
    : type === "TWITCH"
      ? getTwitchEmbedUrl(rawUrl)
      : rawUrl;

  if (type === "VIDEO" && isDirectVideo(rawUrl)) {
    return (
      <div className="aspect-video overflow-hidden rounded-xl bg-black shadow-sm">
        <video src={rawUrl} controls className="size-full" />
      </div>
    );
  }

  if (!src) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-10 text-center text-sm text-muted-foreground">
          This lesson does not have a video or stream link yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="aspect-video overflow-hidden rounded-xl bg-black shadow-sm">
      <iframe
        src={src}
        className="size-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        title={lesson.title}
      />
    </div>
  );
}

export default function CoursePlayerPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { course, error: courseError, fetchCourseBySlug } = useCourses();
  const { getStudentCourses } = useEnrollment();
  const {
    lessons,
    loading: lessonsLoading,
    error: lessonsError,
    fetchLessonsByCourseId,
  } = useLessons();
  const {
    progress,
    error: progressError,
    fetchProgress,
    completeLesson,
  } = useProgress();
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [checkedSlug, setCheckedSlug] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  const sortedLessons = useMemo(
    () => [...lessons].sort((first, second) => first.order - second.order),
    [lessons],
  );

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

      if (!studentCourses?.some((item) => item.slug === slug)) {
        router.replace(`/learn/catalog/${slug}`);
        return;
      }

      const selectedCourse = await fetchCourseBySlug(slug);
      if (!active) return;
      if (!selectedCourse) {
        setCheckedSlug(slug);
        return;
      }

      const [fetchedLessons, fetchedProgress] = await Promise.all([
        fetchLessonsByCourseId(selectedCourse.id),
        fetchProgress(selectedCourse.id),
      ]);
      if (!active) return;

      const orderedLessons = [...(fetchedLessons ?? [])].sort(
        (first, second) => first.order - second.order,
      );
      const initialLesson =
        orderedLessons.find(
          (lesson) => lesson.id === fetchedProgress?.currentLessonId,
        ) ?? orderedLessons[0];
      setCurrentLessonId(initialLesson?.id ?? null);
      setCheckedSlug(slug);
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

  const currentIndex = sortedLessons.findIndex(
    (lesson) => lesson.id === currentLessonId,
  );
  const currentLesson = sortedLessons[currentIndex];
  const nextLesson = sortedLessons[currentIndex + 1];
  const legacyQuizCount =
    (course?._count?.quizzes ?? 0) -
    (course?.modules ?? []).reduce(
      (count, module) => count + (module._count?.quizzes ?? 0),
      0,
    );
  const hasLegacyQuiz = legacyQuizCount > 0;
  const moduleQuizzesComplete =
    progress?.moduleProgress.every(
      (module) => !module.hasQuiz || module.quizPassed,
    ) ?? false;
  const isComplete = progress
    ? progress.completedLessons === progress.totalLessons &&
      progress.totalLessons > 0
    : false;
  const error = courseError || lessonsError || progressError;

  const lessonNumber = useMemo(() => {
    const map = new Map<string, number>();
    sortedLessons.forEach((lesson, index) => {
      map.set(lesson.id, index + 1);
    });
    return map;
  }, [sortedLessons]);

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
      groups.push({ id: "ungrouped", title: "More lessons", lessons: ungrouped });
    }

    return groups;
  }, [course?.modules, sortedLessons]);

  const handleCompleteLesson = async () => {
    if (!currentLessonId || !course?.id || completing) return;
    setCompleting(true);
    const result = await completeLesson(currentLessonId, course.id);
    setCompleting(false);

    if (!result) {
      toast.error("We couldn’t save your progress. Please try again.");
      return;
    }

    const currentModule = course?.modules?.find(
      (module) => module.id === currentLesson?.moduleId,
    );
    const moduleLessons = currentModule
      ? sortedLessons.filter((lesson) => lesson.moduleId === currentModule.id)
      : [];
    const moduleHasQuiz = (currentModule?._count?.quizzes ?? 0) > 0;
    const moduleLessonsWillBeComplete =
      moduleLessons.length > 0 &&
      moduleLessons.every(
        (lesson) =>
          lesson.id === currentLessonId ||
          progress?.completedLessonIds?.includes(lesson.id),
      );
    if (moduleHasQuiz && moduleLessonsWillBeComplete && currentModule) {
      router.push(
        `/learn/courses/${course.slug}/lessons/quiz?moduleId=${encodeURIComponent(currentModule.id)}`,
      );
      return;
    }

    if (nextLesson) {
      setCurrentLessonId(nextLesson.id);
    } else {
      toast.success("Course completed");
    }
  };

  if (checkedSlug !== slug || authLoading || lessonsLoading) {
    return <CoursePlayerSkeleton />;
  }

  if (error || !course || !currentLesson) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-8">
        <Card className="mx-auto mt-12 max-w-lg">
          <CardContent className="space-y-4 p-6 text-center">
            <h1 className="text-xl font-semibold">Lesson unavailable</h1>
            <p className="text-sm text-muted-foreground">
              {error || "This course does not have any lessons yet."}
            </p>
            <Button asChild variant="outline">
              <Link href={`/learn/courses/${slug}`}>
                <ArrowLeft className="mr-2 size-4" />
                Back to course
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-background px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 shrink-0"
          >
            <Link href={`/learn/courses/${course.slug}`}>
              <ArrowLeft className="mr-1 size-4" />
              <span className="hidden sm:inline">Course overview</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </Button>
          <div className="hidden h-6 border-l sm:block" />
          <p className="truncate text-sm font-medium">{course.title}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/learn/courses/${course.slug}/community`}>
              <MessageCircle className="mr-2 size-4" />
              <span className="hidden sm:inline">Community</span>
            </Link>
          </Button>
          {hasLegacyQuiz &&
            progress?.completedLessons === progress?.totalLessons &&
            moduleQuizzesComplete && (
            <Button
              size="sm"
              onClick={() =>
                router.push(`/learn/courses/${course.slug}/lessons/quiz`)
              }
            >
              Take quiz
            </Button>
            )}
        </div>
      </header>

      <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_360px]">
        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl space-y-6">
            <LessonContent lesson={currentLesson} />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Lesson {currentIndex + 1} of {sortedLessons.length}
                  {currentLesson.type && currentLesson.type !== "VIDEO"
                    ? ` · ${currentLesson.type.toLowerCase()}`
                    : ""}
                </p>
                <h1 className="text-2xl font-semibold tracking-tight">
                  {currentLesson.title}
                </h1>
                {currentLesson.description && (
                  <p className="max-w-3xl leading-6 text-muted-foreground">
                    {currentLesson.description}
                  </p>
                )}
              </div>
              {isComplete && !nextLesson && !hasLegacyQuiz ? (
                <Button
                  onClick={() =>
                    router.push(`/learn/courses/${course.slug}/lessons/quiz`)
                  }
                  className="shrink-0"
                >
                  <CheckCircle2 className="mr-2 size-4" />
                  Course complete
                </Button>
              ) : (
                <Button
                  onClick={handleCompleteLesson}
                  disabled={completing}
                  className="shrink-0"
                >
                  {completing
                    ? "Saving..."
                    : nextLesson
                      ? "Complete & next"
                      : "Finish lesson"}
                  {!completing && <Check className="ml-2 size-4" />}
                </Button>
              )}
            </div>

            <Card>
              <CardContent className="space-y-2 p-4">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Course progress</span>
                  <span className="text-muted-foreground">
                    {Math.round(progress?.percentage ?? 0)}%
                  </span>
                </div>
                <Progress value={progress?.percentage ?? 0} />
                <p className="text-xs text-muted-foreground">
                  {progress?.completedLessons ?? 0} of{" "}
                  {progress?.totalLessons ?? sortedLessons.length} lessons
                  complete
                  {progress?.totalAssessments
                    ? ` · ${progress.completedAssessments} of ${progress.totalAssessments} quizzes passed`
                    : ""}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">Learn together</p>
                  <p className="text-sm text-muted-foreground">
                    Ask questions, share progress, and join live sessions with
                    your cohort.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/learn/courses/${course.slug}/community`}>
                      <MessageCircle className="mr-2 size-4" />
                      Community
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/learn/cohorts">My cohorts</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/learn/sessions">Live sessions</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>

        <aside className="border-t bg-card lg:border-l lg:border-t-0">
          <div className="flex items-center gap-2 border-b px-5 py-4">
            <ListVideo className="size-4 text-primary" />
            <h2 className="font-semibold">Course content</h2>
            <span className="ml-auto text-xs text-muted-foreground">
              {sortedLessons.length} lessons
            </span>
          </div>
          <ScrollArea className="max-h-[50vh] lg:h-[calc(100vh-65px)] lg:max-h-none">
            <nav aria-label="Course lessons" className="space-y-4 p-3">
              {lessonGroups.map((group) => (
                <div key={group.id} className="space-y-1">
                  {group.title && (
                    <p className="px-3 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {group.title}
                    </p>
                  )}
                  {group.lessons.map((lesson) => {
                    const isActive = lesson.id === currentLessonId;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        aria-current={isActive ? "step" : undefined}
                        onClick={() => setCurrentLessonId(lesson.id)}
                        className={`flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-muted"
                        }`}
                      >
                        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs">
                          {lessonNumber.get(lesson.id)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium">
                            {lesson.title}
                          </span>
                          <span
                            className={`mt-1 block text-xs ${
                              isActive
                                ? "text-primary-foreground/75"
                                : "text-muted-foreground"
                            }`}
                          >
                            {lesson.type && lesson.type !== "VIDEO"
                              ? lesson.type.toLowerCase()
                              : `Lesson ${lessonNumber.get(lesson.id)}`}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                      {group.id !== "all" &&
                        group.id !== "ungrouped" &&
                        (course?.modules?.find((module) => module.id === group.id)
                          ?._count?.quizzes ?? 0) > 0 && (
                          <div className="px-3 pt-2">
                            {(() => {
                              const moduleProgress = progress?.moduleProgress.find(
                              (item) => item.moduleId === group.id,
                              );
                              const lessonsComplete =
                                moduleProgress &&
                                moduleProgress.totalLessons > 0 &&
                                moduleProgress.completedLessons ===
                                  moduleProgress.totalLessons;
                              return moduleProgress?.quizPassed ? (
                              <Button asChild size="sm" variant="outline" className="w-full">
                                <Link
                                  href={`/learn/courses/${course.slug}/lessons/quiz?moduleId=${encodeURIComponent(group.id)}`}
                                >
                                  Review module quiz
                                </Link>
                              </Button>
                              ) : lessonsComplete ? (
                                <Button asChild size="sm" className="w-full">
                                  <Link
                                    href={`/learn/courses/${course.slug}/lessons/quiz?moduleId=${encodeURIComponent(group.id)}`}
                                  >
                                    Take module quiz
                                  </Link>
                                </Button>
                              ) : (
                                <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                                  Complete this module’s lessons to unlock its quiz.
                                </p>
                              );
                            })()}
                          </div>
                        )}
                </div>
              ))}
            </nav>
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}

export function CoursePlayerSkeleton() {
  return (
    <div className="min-h-screen animate-pulse bg-background">
      <div className="h-16 border-b bg-muted/40" />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="aspect-video rounded-xl bg-muted" />
          <div className="space-y-3">
            <div className="h-4 w-28 rounded bg-muted" />
            <div className="h-7 w-2/3 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
          </div>
        </div>
        <div className="space-y-3 border-l p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-16 rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
