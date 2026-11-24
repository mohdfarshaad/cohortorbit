"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { ReviewAPI } from "@/lib/api/review.api";
import type { ApiResponse } from "@/lib/http";
import {
  CreateReviewDTO,
  UpdateReviewDTO,
} from "@/lib/schemas/review.schema";
import { Review } from "@/lib/types/review.types";

function useReviews() {
  const { run, loading, error } = useRequest();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [instructorReviews, setInstructorReviews] = useState<Review[]>([]);

  const fetchCourseReviews = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<{
        reviews: Review[];
        averageRating: number;
        reviewCount: number;
      }>>(() => ReviewAPI.getCourseReviews(courseId));

      if (!res) return null;

      setReviews(res.data.reviews);
      setAverageRating(res.data.averageRating);
      setReviewCount(res.data.reviewCount);

      return res.data;
    },
    [run],
  );

  const fetchInstructorReviews = useCallback(async () => {
    const res = await run<ApiResponse<Review[]>>(() =>
      ReviewAPI.getInstructorReviews(),
    );

    if (!res) return null;

    setInstructorReviews(res.data);
    return res.data;
  }, [run]);

  const createReview = useCallback(
    async (courseId: string, data: CreateReviewDTO) => {
      const res = await run<ApiResponse<Review>>(() =>
        ReviewAPI.createReview(courseId, data),
      );

      if (!res) return null;

      await fetchCourseReviews(courseId);
      return res.data;
    },
    [run, fetchCourseReviews],
  );

  const updateReview = useCallback(
    async (reviewId: string, courseId: string, data: UpdateReviewDTO) => {
      const res = await run<ApiResponse<Review>>(() =>
        ReviewAPI.updateReview(reviewId, data),
      );

      if (!res) return null;

      await fetchCourseReviews(courseId);
      return res.data;
    },
    [run, fetchCourseReviews],
  );

  const deleteReview = useCallback(
    async (reviewId: string, courseId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        ReviewAPI.deleteReview(reviewId),
      );

      if (!res) return false;

      await fetchCourseReviews(courseId);
      return true;
    },
    [run, fetchCourseReviews],
  );

  return {
    reviews,
    averageRating,
    reviewCount,
    instructorReviews,
    loading,
    error,
    fetchCourseReviews,
    fetchInstructorReviews,
    createReview,
    updateReview,
    deleteReview,
  };
}

export default useReviews;
