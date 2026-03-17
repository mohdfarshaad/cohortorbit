"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { EnrollmentAPI } from "@/lib/api/enrollment.api";
import type { ApiResponse } from "@/lib/http";
import { Course } from "@/lib/types/course.types";
import { Enrollment } from "@/lib/types/enrollment.types";

function useEnrollment() {
  const { run, loading, error } = useRequest();
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);

  const [studentEnrollments, setStudentEnrollments] = useState<Enrollment[]>(
    [],
  );
  const [instructorEnrollments, setInstructorEnrollments] = useState<
    Enrollment[]
  >([]);
  const [courseEnrollments, setCourseEnrollments] = useState<Enrollment[]>([]);

  const toggleEnrollment = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<Enrollment>>(() =>
        EnrollmentAPI.enroll(courseId),
      );

      if (!res) return null;

      setEnrollment(res.data);
      setEnrolledCourseIds((prev) => [...prev, courseId]);

      return res.data;
    },
    [run],
  );

  const getStudentCourses = useCallback(async () => {
    const res = await run<ApiResponse<Course[]>>(() =>
      EnrollmentAPI.getStudentCourses(),
    );

    if (!res) return null;

    setEnrolledCourses(res.data);
    setEnrolledCourseIds(res.data.map((c) => c.id));

    return res.data;
  }, [run]);

  const getEnrolledStudents = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<Enrollment[]>>(() =>
        EnrollmentAPI.getCourseStudents(courseId),
      );

      if (!res) return null;

      setCourseEnrollments(res.data);

      return res.data;
    },
    [run],
  );

  const getTotalEnrollments = useCallback(async () => {
    const res = await run<ApiResponse<Enrollment[]>>(() =>
      EnrollmentAPI.getInstructorEnrollments(),
    );

    if (!res) return null;

    setInstructorEnrollments(res.data);
    setStudentEnrollments(res.data);

    return res.data;
  }, [run]);

  const isCourseEnrolled = (courseId: string) =>
    enrolledCourseIds.includes(courseId);

  return {
    enrollment,
    enrolledCourses,
    enrolledCourseIds,
    toggleEnrollment,
    getStudentCourses,
    isCourseEnrolled,
    studentEnrollments,
    instructorEnrollments,
    courseEnrollments,
    getEnrolledStudents,
    getTotalEnrollments,
    loading,
    error,
  };
}

export default useEnrollment;
