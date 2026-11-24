import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { Role } from "../user/user.types.js";
import type {
  CreateLiveSessionDTO,
  UpdateLiveSessionDTO,
} from "./liveSession.schema.js";

const sessionInclude = {
  course: { select: { id: true, title: true, slug: true } },
  cohort: { select: { id: true, name: true } },
  instructor: { select: { id: true, fullName: true, avatarUrl: true } },
};

class LiveSessionService {
  private async resolveTarget(
    instructorId: string,
    dto: { courseId?: string; cohortId?: string },
  ) {
    if (dto.cohortId) {
      const cohort = await prisma.cohort.findUnique({
        where: { id: dto.cohortId },
        select: { id: true, courseId: true, instructorId: true },
      });

      if (!cohort) throw ApiError.notFound("Cohort not found");
      if (cohort.instructorId !== instructorId) throw ApiError.accessDenied();

      return { courseId: cohort.courseId, cohortId: cohort.id };
    }

    if (dto.courseId) {
      const course = await prisma.course.findUnique({
        where: { id: dto.courseId },
        select: { id: true, instructorId: true },
      });

      if (!course) throw ApiError.notFound("Course not found");
      if (course.instructorId !== instructorId) throw ApiError.accessDenied();

      return { courseId: course.id, cohortId: null };
    }

    throw ApiError.badRequest("Choose a course or cohort for this session");
  }

  async createSession(instructorId: string, dto: CreateLiveSessionDTO) {
    const target = await this.resolveTarget(instructorId, dto);

    return prisma.liveSession.create({
      data: {
        title: dto.title,
        description: dto.description,
        platform: dto.platform,
        joinUrl: dto.joinUrl,
        startsAt: dto.startsAt,
        endsAt: dto.endsAt,
        instructorId,
        ...target,
      },
      include: sessionInclude,
    });
  }

  async getUpcomingForUser(userId: string, role: Role) {
    const where =
      role === Role.ADMIN
        ? { startsAt: { gte: new Date() } }
        : role === Role.INSTRUCTOR
          ? { instructorId: userId, startsAt: { gte: new Date() } }
          : {
              startsAt: { gte: new Date() },
              OR: [
                { course: { enrollments: { some: { userId } } } },
                { cohort: { members: { some: { userId } } } },
              ],
            };

    return prisma.liveSession.findMany({
      where,
      include: sessionInclude,
      orderBy: { startsAt: "asc" },
      take: 20,
    });
  }

  async getInstructorSessions(instructorId: string) {
    return prisma.liveSession.findMany({
      where: { instructorId },
      include: sessionInclude,
      orderBy: { startsAt: "desc" },
    });
  }

  async getSessionsByCourse(courseId: string) {
    return prisma.liveSession.findMany({
      where: { courseId },
      include: sessionInclude,
      orderBy: { startsAt: "asc" },
    });
  }

  async getSessionsByCohort(cohortId: string) {
    return prisma.liveSession.findMany({
      where: { cohortId },
      include: sessionInclude,
      orderBy: { startsAt: "asc" },
    });
  }

  async getSessionById(sessionId: string, userId: string, role: Role) {
    const session = await prisma.liveSession.findUnique({
      where: { id: sessionId },
      include: sessionInclude,
    });

    if (!session) throw ApiError.notFound("Live session not found");

    if (role === Role.ADMIN || session.instructorId === userId) return session;

    const allowed =
      (session.courseId &&
        (await prisma.enrollment.findUnique({
          where: {
            userId_courseId: { userId, courseId: session.courseId },
          },
        }))) ||
      (session.cohortId &&
        (await prisma.cohortMember.findUnique({
          where: {
            cohortId_userId: { cohortId: session.cohortId, userId },
          },
        })));

    if (!allowed) {
      throw ApiError.forbidden("You do not have access to this session");
    }

    return session;
  }

  async updateSession(
    instructorId: string,
    sessionId: string,
    dto: UpdateLiveSessionDTO,
  ) {
    const session = await prisma.liveSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) throw ApiError.notFound("Live session not found");
    if (session.instructorId !== instructorId) throw ApiError.accessDenied();

    const target =
      dto.courseId || dto.cohortId
        ? await this.resolveTarget(instructorId, {
            courseId: dto.courseId ?? undefined,
            cohortId: dto.cohortId ?? undefined,
          })
        : {};

    return prisma.liveSession.update({
      where: { id: sessionId },
      data: { ...dto, ...target },
      include: sessionInclude,
    });
  }

  async deleteSession(instructorId: string, sessionId: string) {
    const session = await prisma.liveSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) throw ApiError.notFound("Live session not found");
    if (session.instructorId !== instructorId) throw ApiError.accessDenied();

    await prisma.liveSession.delete({ where: { id: sessionId } });
    return true;
  }
}

export default LiveSessionService;
