"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { LessonAPI } from "@/lib/api/lesson.api";
import type { ApiResponse } from "@/lib/http";
import { Lesson } from "@/lib/types/lesson.types";
import { CreateLessonDTO, UpdateLessonDTO } from "@/lib/schemas/lesson.schema";

function useLessons() {
  const { run, loading, error } = useRequest();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  const fetchLessonsByCourseId = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<Lesson[]>>(() =>
        LessonAPI.getLessonsByCourse(courseId),
      );

      if (!res) return null;

      setLessons(res.data);
      return res.data;
    },
    [run],
  );

  const fetchLessonById = useCallback(
    async (lessonId: string) => {
      const res = await run<ApiResponse<Lesson>>(() =>
        LessonAPI.getLessonById(lessonId),
      );

      if (!res) return null;

      setLesson(res.data);
      return res.data;
    },
    [run],
  );

  const createLesson = useCallback(
    async (courseId: string, data: CreateLessonDTO) => {
      const res = await run<ApiResponse<Lesson>>(() =>
        LessonAPI.createLesson(courseId, data),
      );

      if (!res) return null;

      setLessons((prev) => [...prev, res.data]);
      setLesson(res.data);

      return res.data;
    },
    [run],
  );

  const updateLesson = useCallback(
    async (lessonId: string, data: UpdateLessonDTO) => {
      const res = await run<ApiResponse<Lesson>>(() =>
        LessonAPI.updateLesson(lessonId, data),
      );

      if (!res) return null;

      setLessons((prev) => prev.map((l) => (l.id === lessonId ? res.data : l)));

      setLesson((prev) => (prev?.id === lessonId ? res.data : prev));

      return res.data;
    },
    [run],
  );

  const deleteLesson = useCallback(
    async (lessonId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        LessonAPI.deleteLesson(lessonId),
      );

      if (!res) return null;

      setLessons((prev) => prev.filter((l) => l.id !== lessonId));

      if (lesson?.id === lessonId) {
        setLesson(null);
      }

      return true;
    },
    [run, lesson],
  );

  const uploadLessonVideo = useCallback(
    async (lessonId: string, form: FormData) => {
      const res = await run<ApiResponse<Lesson>>(() =>
        LessonAPI.uploadLessonVideo(lessonId, form),
      );

      if (!res) return null;

      setLessons((prev) => prev.map((l) => (l.id === lessonId ? res.data : l)));

      setLesson((prev) => (prev?.id === lessonId ? res.data : prev));

      return res.data;
    },
    [run],
  );

  return {
    lesson,
    lessons,
    loading,
    error,
    fetchLessonsByCourseId,
    fetchLessonById,
    createLesson,
    updateLesson,
    deleteLesson,
    uploadLessonVideo,
  };
}

export default useLessons;
