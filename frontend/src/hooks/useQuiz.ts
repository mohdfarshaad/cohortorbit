"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import type { ApiResponse } from "@/lib/http";
import { QuizAPI } from "@/lib/api/quiz.api";
import { Quiz, QuizAttempt } from "@/lib/types/quiz.types";
import { CreateQuizDTO, UpdateQuizDTO } from "@/lib/schemas/quiz.schema";

function useQuiz() {
  const { run, loading, error } = useRequest();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [courseQuiz, setCourseQuiz] = useState<Quiz[]>([]);
  const [quizResult, setQuizResult] = useState<QuizAttempt | null>(null);
  const [canAttempt, setCanAttempt] = useState<boolean>(false);

  const clearQuizResult = useCallback(() => {
    setQuizResult(null);
    setCanAttempt(false);
    setCourseQuiz([]);
  }, []);

  const getQuizByCourse = useCallback(
    async (courseId: string, moduleId?: string, allModules = false) => {
      const res = await run<ApiResponse<Quiz[]>>(() =>
        QuizAPI.getQuizByCourse(courseId, moduleId, allModules),
      );
      if (!res) return null;
      setCourseQuiz(res.data);
      return res.data;
    },
    [run],
  );

  const resetQuiz = useCallback(
    async (courseId: string, moduleId?: string) => {
      const res = await run<ApiResponse<boolean>>(() =>
        QuizAPI.resetQuiz(courseId, moduleId),
      );
      if (!res) return false;
      setQuizResult(null);
      return true;
    },
    [run],
  );

  const createQuiz = useCallback(
    async (data: CreateQuizDTO) => {
      const res = await run<ApiResponse<Quiz>>(() => QuizAPI.createQuiz(data));
      if (!res) return null;
      setQuiz(res.data);
      return res.data;
    },
    [run],
  );

  const updateQuiz = useCallback(
    async (quizId: string, data: UpdateQuizDTO) => {
      const res = await run<ApiResponse<Quiz>>(() =>
        QuizAPI.updateQuiz(quizId, data),
      );
      if (!res) return null;
      setQuiz(res.data);
      return res.data;
    },
    [run],
  );

  const deleteQuiz = useCallback(
    async (quizId: string) => {
      const res = await run<ApiResponse<Quiz>>(() =>
        QuizAPI.deleteQuiz(quizId),
      );
      if (!res) return false;
      setQuiz(null);
      return true;
    },
    [run],
  );

  const submitQuizAttempt = useCallback(
    async (data: {
      courseId: string;
      moduleId?: string;
      answers: { questionId: string; answer: string }[];
    }) => {
      const res = await run<ApiResponse<QuizAttempt>>(() =>
        QuizAPI.submitQuizAttempt(data),
      );
      if (!res) return null;

      setQuizResult(res.data);
      return res.data;
    },
    [run],
  );

  const getQuizResult = useCallback(
    async (courseId: string, moduleId?: string) => {
      const res = await run<ApiResponse<QuizAttempt>>(() =>
        QuizAPI.getQuizResult(courseId, moduleId),
      );
      if (!res) return null;

      setQuizResult(res.data);
      return res.data;
    },
    [run],
  );

  const checkCanAttemptQuiz = useCallback(
    async (courseId: string, moduleId?: string) => {
      const res = await run<ApiResponse<{ canAttempt: boolean }>>(() =>
        QuizAPI.canAttemptQuiz(courseId, moduleId),
      );
      if (!res) return null;

      setCanAttempt(res.data.canAttempt);
      return res.data.canAttempt;
    },
    [run],
  );

  return {
    quiz,
    resetQuiz,
    courseQuiz,
    quizResult,
    canAttempt,
    clearQuizResult,
    loading,
    error,

    getQuizByCourse,
    createQuiz,
    updateQuiz,
    deleteQuiz,

    submitQuizAttempt,
    getQuizResult,
    checkCanAttemptQuiz,
  };
}

export default useQuiz;
