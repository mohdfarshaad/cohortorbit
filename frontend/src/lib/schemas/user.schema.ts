import { z } from "zod";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

export const createProfileSchema = z.object({
  fullName: z.preprocess(emptyToUndefined, z.string().optional()),

  email: z.preprocess(
    emptyToUndefined,
    z.string().email("Invalid email format").optional(),
  ),

  phone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d+$/, "Phone must contain only numbers")
      .min(7)
      .max(15)
      .optional(),
  ),
});

export const updateProfileSchema = createProfileSchema.partial();

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(6),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters"),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: "New password cannot be the same as the old one",
    path: ["newPassword"],
  });

export type UpdateProfileDTO = z.infer<typeof updateProfileSchema>;
export type ChangePasswordDTO = z.infer<typeof changePasswordSchema>;
