import { Role as PrismaRole } from "../../prisma/generated/enums.js";
import { Role } from "../domains/user/user.types.js";

export const mapRole = (role: PrismaRole): Role => {
  switch (role) {
    case PrismaRole.ADMIN:
      return Role.ADMIN;
    case PrismaRole.INSTRUCTOR:
      return Role.INSTRUCTOR;
    case PrismaRole.STUDENT:
      return Role.STUDENT;
    default:
      throw new Error("Invalid role");
  }
};
