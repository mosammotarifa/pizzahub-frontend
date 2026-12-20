import { z } from "zod";

export const addToCartSchema = z.object({
  foodId: z.string().min(1, "Food item is required"),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(50),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(50),
});

export type AddToCartFormValues = z.infer<typeof addToCartSchema>;
export type UpdateCartItemFormValues = z.infer<typeof updateCartItemSchema>;
