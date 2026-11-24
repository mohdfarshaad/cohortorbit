import z from "zod";
import { Role } from "../user/user.types.js";

export const userRoleSchema = z.enum(Role);

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const updateUserRoleSchema = z.object({
  role: userRoleSchema,
});

export type UpdateUserStatusDTO = z.infer<typeof updateUserStatusSchema>;
export type UpdateUserRoleDTO = z.infer<typeof updateUserRoleSchema>;
