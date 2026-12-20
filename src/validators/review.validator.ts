import { z } from "zod";

export const reviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Please select a rating from 1 to 5")
    .max(5, "Maximum rating is 5"),
  comment: z.string().max(1000, "Comment cannot exceed 1000 characters").optional().or(z.literal("")),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;
