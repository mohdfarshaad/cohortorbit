import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { Role } from "../user/user.types.js";
import type { UpdateUserRoleDTO } from "./admin.schema.js";

class AdminService {
  async getAnalytics() {
    const [
      userCount,
      studentCount,
      creatorCount,
      courseCount,
      publishedCourseCount,
      enrollmentCount,
      sessionCount,
      paidOrders,
      recentEnrollments,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({ where: { role: "INSTRUCTOR" } }),
      prisma.course.count(),
      prisma.course.count({ where: { isPublished: true } }),
      prisma.enrollment.count(),
      prisma.liveSession.count({ where: { startsAt: { gte: new Date() } } }),
      prisma.order.findMany({
        where: { status: "PAID" },
        select: { price: true },
      }),
      prisma.enrollment.findMany({
        take: 10,
        orderBy: { enrolledAt: "desc" },
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          course: { select: { id: true, title: true, slug: true } },
        },
      }),
    ]);

    return {
      userCount,
      studentCount,
      creatorCount,
      courseCount,
      publishedCourseCount,
      enrollmentCount,
      upcomingSessionCount: sessionCount,
      revenue: paidOrders.reduce((sum, order) => sum + order.price, 0),
      paidOrderCount: paidOrders.length,
      recentEnrollments,
    };
  }

  async getUsers(search?: string, role?: Role) {
    return prisma.user.findMany({
      where: {
        ...(role ? { role } : {}),
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: "insensitive" as const } },
                { email: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        avatarUrl: true,
        createdAt: true,
        _count: { select: { createdCourses: true, enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async updateUserStatus(userId: string, isActive: boolean) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw ApiError.notFound("User not found");

    return prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: { id: true, fullName: true, email: true, isActive: true },
    });
  }

  async updateUserRole(userId: string, dto: UpdateUserRoleDTO) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw ApiError.notFound("User not found");

    return prisma.user.update({
      where: { id: userId },
      data: { role: dto.role },
      select: { id: true, fullName: true, email: true, role: true },
    });
  }

  async deletePost(postId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw ApiError.notFound("Post not found");
    await prisma.post.delete({ where: { id: postId } });
    return true;
  }

  async deleteComment(commentId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });
    if (!comment) throw ApiError.notFound("Comment not found");
    await prisma.comment.delete({ where: { id: commentId } });
    return true;
  }
}

export default AdminService;
