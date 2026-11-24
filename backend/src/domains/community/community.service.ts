import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { Role } from "../user/user.types.js";
import type { CreateCommentDTO, CreatePostDTO } from "./community.schema.js";

const authorSelect = {
  id: true,
  fullName: true,
  avatarUrl: true,
  role: true,
};

async function assertCourseAccess(
  courseId: string,
  userId: string,
  role: Role,
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, instructorId: true },
  });

  if (!course) throw ApiError.notFound("Course not found");
  if (role === Role.ADMIN || course.instructorId === userId) return course;

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (!enrollment) {
    throw ApiError.forbidden(
      "Enroll in this course to join its community feed",
    );
  }

  return course;
}

const postInclude = (userId: string) => ({
  author: { select: authorSelect },
  comments: {
    include: { author: { select: authorSelect } },
    orderBy: { createdAt: "asc" as const },
  },
  likes: { where: { userId }, select: { id: true } },
  _count: { select: { likes: true, comments: true } },
});

function serializePost<
  T extends {
    likes: { id: string }[];
    _count: { likes: number; comments: number };
  },
>(post: T) {
  const { likes, ...rest } = post;
  return {
    ...rest,
    likedByMe: likes.length > 0,
    likeCount: post._count.likes,
    commentCount: post._count.comments,
  };
}

class CommunityService {
  async getCoursePosts(courseId: string, userId: string, role: Role) {
    await assertCourseAccess(courseId, userId, role);

    const posts = await prisma.post.findMany({
      where: { courseId },
      include: postInclude(userId),
      orderBy: { createdAt: "desc" },
    });

    return posts.map(serializePost);
  }

  async createPost(
    courseId: string,
    userId: string,
    role: Role,
    dto: CreatePostDTO,
  ) {
    await assertCourseAccess(courseId, userId, role);

    const post = await prisma.post.create({
      data: { courseId, authorId: userId, content: dto.content },
      include: postInclude(userId),
    });

    return serializePost(post);
  }

  async deletePost(postId: string, userId: string, role: Role) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { course: { select: { instructorId: true } } },
    });

    if (!post) throw ApiError.notFound("Post not found");

    const canDelete =
      post.authorId === userId ||
      post.course.instructorId === userId ||
      role === Role.ADMIN;

    if (!canDelete) throw ApiError.accessDenied();

    await prisma.post.delete({ where: { id: postId } });
    return true;
  }

  async toggleLike(postId: string, userId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw ApiError.notFound("Post not found");

    const existing = await prisma.postLike.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
    } else {
      await prisma.postLike.create({ data: { postId, userId } });
    }

    const likeCount = await prisma.postLike.count({ where: { postId } });

    return { liked: !existing, likeCount };
  }

  async addComment(
    postId: string,
    userId: string,
    dto: CreateCommentDTO,
  ) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw ApiError.notFound("Post not found");

    const comment = await prisma.comment.create({
      data: { postId, authorId: userId, content: dto.content },
      include: { author: { select: authorSelect } },
    });

    return comment;
  }

  async deleteComment(commentId: string, userId: string, role: Role) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        post: {
          select: {
            authorId: true,
            course: { select: { instructorId: true } },
          },
        },
      },
    });

    if (!comment) throw ApiError.notFound("Comment not found");

    const canDelete =
      comment.authorId === userId ||
      comment.post.authorId === userId ||
      comment.post.course.instructorId === userId ||
      role === Role.ADMIN;

    if (!canDelete) throw ApiError.accessDenied();

    await prisma.comment.delete({ where: { id: commentId } });
    return true;
  }

  async getFeed(userId: string, role: Role) {
    const where =
      role === Role.ADMIN
        ? {}
        : role === Role.INSTRUCTOR
          ? { course: { instructorId: userId } }
          : { course: { enrollments: { some: { userId } } } };

    const posts = await prisma.post.findMany({
      where,
      include: {
        ...postInclude(userId),
        course: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return posts.map(serializePost);
  }
}

export default CommunityService;
