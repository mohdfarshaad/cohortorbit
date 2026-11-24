import z from "zod";

export const liveSessionPlatformSchema = z.enum([
  "YOUTUBE_LIVE",
  "TWITCH",
  "GOOGLE_MEET",
]);

export const createLiveSessionSchema = z
  .object({
    title: z.string().min(3).max(180),
    description: z.string().max(2000).optional(),
    platform: liveSessionPlatformSchema.default("GOOGLE_MEET"),
    joinUrl: z.string().url("Enter a valid meeting or stream URL"),
    startsAt: z.string().min(1, "Start time is required"),
    endsAt: z.string().optional(),
    courseId: z.string().optional(),
    cohortId: z.string().optional(),
  })
  .refine((data) => Boolean(data.courseId || data.cohortId), {
    message: "Choose a course or cohort for this session",
    path: ["courseId"],
  })
  .refine(
    (data) =>
      !data.endsAt ||
      new Date(data.endsAt).getTime() > new Date(data.startsAt).getTime(),
    {
      message: "End time must be after the start time",
      path: ["endsAt"],
    },
  );

export const updateLiveSessionSchema = z
  .object({
    title: z.string().min(3).max(180).optional(),
    description: z.string().max(2000).optional(),
    platform: liveSessionPlatformSchema.optional(),
    joinUrl: z.string().url("Enter a valid meeting or stream URL").optional(),
    startsAt: z.string().optional(),
    endsAt: z.string().nullable().optional(),
    courseId: z.string().nullable().optional(),
    cohortId: z.string().nullable().optional(),
  })
  .refine(
    (data) =>
      !data.startsAt ||
      !data.endsAt ||
      new Date(data.endsAt).getTime() > new Date(data.startsAt).getTime(),
    {
      message: "End time must be after the start time",
      path: ["endsAt"],
    },
  );

export type CreateLiveSessionDTO = z.infer<typeof createLiveSessionSchema>;
export type UpdateLiveSessionDTO = z.infer<typeof updateLiveSessionSchema>;
