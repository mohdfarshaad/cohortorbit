"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { ProgressAPI } from "@/lib/api/progress.api";
import type { ApiResponse } from "@/lib/http";
import { CourseProgress, UserProgress } from "@/lib/types/progress.types";

function useProgress() {
  const { run, loading, error } = useRequest();

  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [continueCourseId, setContinueCourseId] = useState<string>("");

  const fetchProgress = useCallback(
    async (courseId: string) => {
      if (!courseId) return null;

      const res = await run<ApiResponse<CourseProgress>>(() =>
        ProgressAPI.getCourseProgress(courseId),
      );

      if (!res) return null;

      setProgress(res.data);
      setContinueCourseId(res.data.courseId);
      return res.data;
    },
    [run],
  );

  const fetchContinueCourse = useCallback(async () => {
    const res = await run<ApiResponse<{ userId: string; courseId: string }>>(
      () => ProgressAPI.getLatestProgress(),
    );
    if (res?.data) {
      setContinueCourseId(res.data.courseId);
    }
  }, [run]);

  const completeLesson = useCallback(
    async (lessonId: string, courseId: string) => {
      if (!lessonId) return null;

      const res = await run<ApiResponse<UserProgress>>(() =>
        ProgressAPI.markLessonComplete(lessonId),
      );

      if (!res) return null;

      await fetchProgress(courseId);

      return res.data;
    },
    [run, fetchProgress],
  );

  return {
    progress,
    fetchContinueCourse,
    continueCourseId,
    loading,
    error,
    fetchProgress,
    completeLesson,
  };
}

export default useProgress;
