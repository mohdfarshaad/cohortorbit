import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import type { CreateModuleDTO, UpdateModuleDTO } from "./module.schema.js";

class ModuleService {
  async getModulesByCourse(courseId: string) {
    if (!courseId) throw ApiError.badRequest("Course ID is required");

    return prisma.module.findMany({
      where: { courseId },
      include: {
        lessons: { orderBy: { order: "asc" } },
      },
      orderBy: { order: "asc" },
    });
  }

  async createModule(instructorId: string, dto: CreateModuleDTO) {
    const course = await prisma.course.findUnique({
      where: { id: dto.courseId },
      select: { instructorId: true },
    });

    if (!course) throw ApiError.notFound("Course not found");
    if (course.instructorId !== instructorId) {
      throw ApiError.forbidden("You can only manage your own courses");
    }

    return prisma.module.create({
      data: {
        courseId: dto.courseId,
        title: dto.title,
        description: dto.description,
        order: dto.order,
      },
      include: { lessons: true },
    });
  }

  async updateModule(
    instructorId: string,
    moduleId: string,
    dto: UpdateModuleDTO,
  ) {
    const module = await prisma.module.findUnique({
      where: { id: moduleId },
      include: { course: { select: { instructorId: true } } },
    });

    if (!module) throw ApiError.notFound("Module not found");
    if (module.course.instructorId !== instructorId) {
      throw ApiError.forbidden("You can only manage your own courses");
    }

    return prisma.module.update({
      where: { id: moduleId },
      data: dto,
      include: { lessons: { orderBy: { order: "asc" } } },
    });
  }

  async deleteModule(instructorId: string, moduleId: string) {
    const module = await prisma.module.findUnique({
      where: { id: moduleId },
      include: { course: { select: { instructorId: true } } },
    });

    if (!module) throw ApiError.notFound("Module not found");
    if (module.course.instructorId !== instructorId) {
      throw ApiError.forbidden("You can only manage your own courses");
    }

    await prisma.module.delete({ where: { id: moduleId } });
    return true;
  }
}

export default ModuleService;
