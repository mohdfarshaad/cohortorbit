import z from "zod";

export const createPostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Write something before posting")
    .max(5000, "Post must be 5000 characters or less"),
});

export const createCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Write a comment")
    .max(2000, "Comment must be 2000 characters or less"),
});

export type CreatePostDTO = z.infer<typeof createPostSchema>;
export type CreateCommentDTO = z.infer<typeof createCommentSchema>;
