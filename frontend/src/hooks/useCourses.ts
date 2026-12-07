import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { CourseAPI } from "@/lib/api/course.api";
import type { ApiResponse } from "@/lib/http";
import { Course } from "@/lib/types/course.types";
import { CreateCourseDTO, UpdateCourseDTO } from "@/lib/schemas/course.schema";

function useCourses() {
  const { run, loading, error } = useRequest();

  const [course, setCourse] = useState<Course | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);

  const fetchCourseById = useCallback(
    async (id: string) => {
      const res = await run<ApiResponse<Course>>(() =>
        CourseAPI.getCourseById(id),
      );

      if (!res) return null;

      setCourse(res.data);
      return res.data;
    },
    [run],
  );

  const fetchCourseBySlug = useCallback(
    async (slug: string) => {
      const res = await run<ApiResponse<Course>>(() =>
        CourseAPI.getCourseBySlug(slug),
      );
      if (!res) return null;

      setCourse(res.data);
      return res.data;
    },
    [run],
  );

  const fetchInstructorCourseBySlug = useCallback(
    async (slug: string) => {
      const res = await run<ApiResponse<Course>>(() =>
        CourseAPI.getInstructorCourseBySlug(slug),
      );
      if (!res) return null;

      setCourse(res.data);
      return res.data;
    },
    [run],
  );

  const fetchAllCourses = useCallback(async () => {
    const res = await run<ApiResponse<Course[]>>(() =>
      CourseAPI.getAllCourses(),
    );

    if (!res) return null;

    setCourses(res.data);
    return res.data;
  }, [run]);

  const fetchInstructorCourses = useCallback(async () => {
    const res = await run<ApiResponse<Course[]>>(() =>
      CourseAPI.getInstructorCourses(),
    );

    if (!res) return null;

    setCourses(res.data);
    return res.data;
  }, [run]);

  const createCourse = useCallback(
    async (data: CreateCourseDTO) => {
      const res = await run<ApiResponse<Course>>(() =>
        CourseAPI.createCourse(data),
      );

      if (!res) return null;

      setCourses((prev) => [...prev, res.data]);
      setCourse(res.data);

      return res.data;
    },
    [run],
  );

  const updateCourse = useCallback(
    async (id: string, data: UpdateCourseDTO) => {
      const res = await run<ApiResponse<Course>>(() =>
        CourseAPI.updateCourse(id, data),
      );

      if (!res) return null;

      setCourses((prev) => prev.map((c) => (c.id === id ? res.data : c)));

      setCourse(res.data);

      return res.data;
    },
    [run],
  );

  const deleteCourse = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        CourseAPI.deleteCourse(courseId),
      );

      if (!res) return null;

      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      if (course?.id === courseId) setCourse(null);

      return true;
    },
    [run, course],
  );

  const uploadCourseThumbnail = useCallback(
    async (courseId: string, form: FormData) => {
      const res = await run<ApiResponse<string>>(() =>
        CourseAPI.uploadThumbnail(courseId, form),
      );

      if (!res) return null;

      return res.data;
    },
    [run],
  );

  const publishCourse = useCallback(
    async (courseId: string, isPublished: boolean) => {
      const res = await run<ApiResponse<Course>>(() =>
        CourseAPI.publishCourse(courseId, isPublished),
      );      

      if (!res) return null;

      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId ? { ...c, isPublished: res.data.isPublished } : c,
        ),
      );

      setCourse((prev) =>
        prev?.id === courseId
          ? { ...prev, isPublished: res.data.isPublished }
          : prev,
      );

      return res.data;
    },
    [run],
  );

  return {
    course,
    courses,
    loading,
    error,
    fetchCourseById,
    fetchCourseBySlug,
    fetchInstructorCourseBySlug,
    fetchAllCourses,
    fetchInstructorCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    uploadCourseThumbnail,
    publishCourse,
  };
}

export default useCourses;
