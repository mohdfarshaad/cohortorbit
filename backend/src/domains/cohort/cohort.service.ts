import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { Role } from "../user/user.types.js";
import type { CreateCohortDTO, UpdateCohortDTO } from "./cohort.schema.js";
import type { UploadApiResponse } from "cloudinary";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";

const cohortSummaryInclude = {
  course: { select: { id: true, title: true, slug: true, thumbnailUrl: true } },
  instructor: { select: { id: true, fullName: true, avatarUrl: true } },
  _count: { select: { members: true, liveSessions: true } },
};

const cohortProductInclude = {
  course: {
    select: {
      id: true,
      title: true,
      slug: true,
      thumbnailUrl: true,
      price: true,
      description: true,
      instructor: { select: { id: true, fullName: true, avatarUrl: true } },
      _count: { select: { lessons: true, enrollments: true } },
    },
  },
  instructor: { select: { id: true, fullName: true, avatarUrl: true } },
  _count: { select: { members: true, liveSessions: true } },
};

class CohortService {
  async getDiscoverCohorts() {
    return prisma.cohort.findMany({
      where: { endDate: { gte: new Date() } },
      include: cohortProductInclude,
      orderBy: { startDate: "asc" },
    });
  }

  async getCohortPreview(cohortId: string) {
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        ...cohortProductInclude,
        liveSessions: {
          where: { startsAt: { gte: new Date() } },
          orderBy: { startsAt: "asc" },
          select: {
            id: true,
            title: true,
            platform: true,
            startsAt: true,
            endsAt: true,
          },
        },
      },
    });

    if (!cohort) throw ApiError.notFound("Cohort not found");
    return cohort;
  }

  async createCohort(instructorId: string, dto: CreateCohortDTO) {
    const course = await prisma.course.findUnique({
      where: { id: dto.courseId },
      select: { instructorId: true },
    });

    if (!course) throw ApiError.notFound("Course not found");
    if (course.instructorId !== instructorId) {
      throw ApiError.forbidden("You can only create cohorts for your courses");
    }

    return prisma.cohort.create({
      data: {
        courseId: dto.courseId,
        instructorId,
        name: dto.name,
        description: dto.description,
        startDate: dto.startDate,
        endDate: dto.endDate,
      },
      include: cohortSummaryInclude,
    });
  }

  async getCourseCohorts(courseId: string) {
    return prisma.cohort.findMany({
      where: { courseId },
      include: cohortSummaryInclude,
      orderBy: { startDate: "asc" },
    });
  }

  async getCohortById(cohortId: string, viewerId: string, viewerRole: Role) {
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        ...cohortSummaryInclude,
        members: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
          },
          orderBy: { joinedAt: "asc" },
        },
        liveSessions: { orderBy: { startsAt: "asc" } },
      },
    });

    if (!cohort) throw ApiError.notFound("Cohort not found");

    const isMember = cohort.members.some((member) => member.userId === viewerId);
    const canManage =
      cohort.instructorId === viewerId || viewerRole === Role.ADMIN;

    if (isMember || canManage) return cohort;

    // Learners who have not joined only see public-safe fields: no member
    // identities and no live-session join links.
    return {
      ...cohort,
      members: [],
      liveSessions: cohort.liveSessions.map((session) => ({
        id: session.id,
        title: session.title,
        description: session.description,
        platform: session.platform,
        startsAt: session.startsAt,
        endsAt: session.endsAt,
        courseId: session.courseId,
        cohortId: session.cohortId,
        instructorId: session.instructorId,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      })),
    };
  }

  async getMyCohorts(userId: string) {
    return prisma.cohortMember.findMany({
      where: { userId },
      include: {
        cohort: {
          include: {
            ...cohortSummaryInclude,
            liveSessions: {
              where: { startsAt: { gte: new Date() } },
              orderBy: { startsAt: "asc" },
              take: 5,
            },
          },
        },
      },
      orderBy: { joinedAt: "desc" },
    });
  }

  async getInstructorCohorts(instructorId: string) {
    return prisma.cohort.findMany({
      where: { instructorId },
      include: cohortSummaryInclude,
      orderBy: { startDate: "asc" },
    });
  }

  async updateCohort(
    instructorId: string,
    cohortId: string,
    dto: UpdateCohortDTO,
  ) {
    const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
    if (!cohort) throw ApiError.notFound("Cohort not found");
    if (cohort.instructorId !== instructorId) throw ApiError.accessDenied();

    return prisma.cohort.update({
      where: { id: cohortId },
      data: dto,
      include: cohortSummaryInclude,
    });
  }

  async uploadCohortImage(
    instructorId: string,
    cohortId: string,
    filePath: string,
  ) {
    if (!filePath) throw ApiError.badRequest("Cohort image file is required");

    const cohort = await prisma.cohort.findFirst({
      where: { id: cohortId, instructorId },
      select: { id: true },
    });
    if (!cohort) throw ApiError.notFound("Cohort not found");

    const upload = (await uploadOnCloudinary(
      filePath,
      "image",
    )) as UploadApiResponse;
    if (!upload) throw ApiError.internal("Cohort image upload failed");

    const updated = await prisma.cohort.update({
      where: { id: cohortId },
      data: { imageUrl: upload.secure_url },
      include: cohortSummaryInclude,
    });
    return updated;
  }

  async deleteCohort(instructorId: string, cohortId: string) {
    const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
    if (!cohort) throw ApiError.notFound("Cohort not found");
    if (cohort.instructorId !== instructorId) throw ApiError.accessDenied();

    await prisma.cohort.delete({ where: { id: cohortId } });
    return true;
  }

  async joinCohort(cohortId: string, userId: string) {
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      select: { id: true, courseId: true },
    });

    if (!cohort) throw ApiError.notFound("Cohort not found");

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: cohort.courseId } },
    });

    if (!enrollment) {
      throw ApiError.forbidden("Enroll in the course before joining its cohort");
    }

    const existing = await prisma.cohortMember.findUnique({
      where: { cohortId_userId: { cohortId, userId } },
    });

    if (existing) return existing;

    return prisma.cohortMember.create({
      data: { cohortId, userId },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
      },
    });
  }

  async leaveCohort(cohortId: string, userId: string) {
    const member = await prisma.cohortMember.findUnique({
      where: { cohortId_userId: { cohortId, userId } },
    });

    if (!member) return true;

    await prisma.cohortMember.delete({ where: { id: member.id } });
    return true;
  }

  async removeMember(
    instructorId: string,
    cohortId: string,
    memberUserId: string,
  ) {
    const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
    if (!cohort) throw ApiError.notFound("Cohort not found");
    if (cohort.instructorId !== instructorId) throw ApiError.accessDenied();

    await prisma.cohortMember.deleteMany({
      where: { cohortId, userId: memberUserId },
    });

    return true;
  }
}

export default CohortService;
