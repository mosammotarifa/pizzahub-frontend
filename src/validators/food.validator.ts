import { z } from "zod";

export const foodSchema = z.object({
  name: z.string().min(2, "Food name must be at least 2 characters").max(120),
  description: z.string().max(800).optional().or(z.literal("")),
  price: z.coerce.number().positive("Price must be greater than 0"),
  discountPrice: z.coerce
    .number()
    .min(0, "Discount price cannot be negative")
    .optional(),
  menuCategoryId: z.string().optional().or(z.literal("")),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
  preparationTime: z.string().max(50).optional().or(z.literal("")),
  isAvailable: z.boolean().optional(),
});

export type FoodFormValues = z.infer<typeof foodSchema>;
