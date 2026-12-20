import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters").max(80),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug can only contain lowercase letters, numbers, and hyphens",
    ),
  description: z.string().max(400).optional().or(z.literal("")),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

export const menuCategorySchema = z.object({
  name: z.string().min(2, "Menu category name must be at least 2 characters").max(80),
  description: z.string().max(400).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
export type MenuCategoryFormValues = z.infer<typeof menuCategorySchema>;
