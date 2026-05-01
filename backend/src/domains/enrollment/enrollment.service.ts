import { ApiError } from "../../utils/ApiError.js";
import { prisma } from "../../prisma.js";

class EnrollmentService {
  async getEnrollmentStatus(courseId: string, userId: string) {
    if (!courseId || !userId) {
      throw ApiError.badRequest("Course Id & User Id are required");
    }

    const enrollment = await prisma.enrollment.findFirst({
      where: {
        courseId,
        userId,
      },
      select: {
        id: true,
        status: true,
      },
    });

    return {
      enrolled: enrollment?.status === "ACTIVE",
      status: enrollment?.status ?? null,
    };
  }
  async toggleEnrollment(courseId: string, userId: string) {
    if (!courseId || !userId) {
      throw ApiError.badRequest("Course Id & User Id are required");
    }

    const existing = await prisma.enrollment.findFirst({
      where: { courseId, userId },
    });

    if (existing) {
      await prisma.enrollment.delete({
        where: { id: existing.id },
      });
      return { removed: true };
    }

    await prisma.enrollment.create({
      data: { courseId, userId },
    });

    return { enrolled: true };
  }

  async getTotalEnrollments(instructorId: string) {
    if (!instructorId) {
      throw ApiError.unauthorized("Instructor not found");
    }

    // 1. Fetch enrollments
    const enrollments = await prisma.enrollment.findMany({
      where: {
        course: {
          instructorId,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            quizAttempts: true,
          },
        },
        course: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!enrollments.length) {
      throw ApiError.notFound("No students enrolled in your courses");
    }

    const enriched = await Promise.all(
      enrollments.map(async (e) => {
        const attempt = e.user.quizAttempts.find(
          (q) => q.courseId === e.courseId,
        );
        const attemptsCount = await prisma.quizAttempt.count({
          where: {
            userId: e.userId,
            courseId: e.courseId,
          },
        });

        return {
          ...e,
          quiz: attempt
            ? {
                score: attempt.score,
                passed: attempt.passed,
                attempts: attemptsCount,
              }
            : null,
        };
      }),
    );

    return enriched;
  }

  async getEnrolledStudents(courseId: string) {
    if (!courseId) {
      throw ApiError.badRequest("Course Id is required");
    }

    const students = await prisma.enrollment.findMany({
      where: { courseId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!students) {
      throw ApiError.notFound("Not found enrolled students");
    }

    return students;
  }

  async getStudentEnrolledCourses(studentId: string) {
    if (!studentId) {
      throw ApiError.badRequest("Student Id is required");
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { userId: studentId },
      include: {
        course: {
          include: {
            instructor: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!enrollments || enrollments.length === 0) {
      throw ApiError.notFound("Student is not enrolled in any courses");
    }

    const courses = enrollments
      .map((e) => e.course)
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    const uniqueCourses = Array.from(
      new Map(courses.map((c) => [c.id, c])).values(),
    );

    return uniqueCourses;
  }
}

export default EnrollmentService;
