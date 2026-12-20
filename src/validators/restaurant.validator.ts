import { z } from "zod";

export const restaurantSchema = z.object({
  name: z.string().min(2, "Restaurant name must be at least 2 characters").max(120),
  description: z.string().max(1000).optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().min(4, "Street address is required").max(250),
  city: z.string().min(2, "City is required").max(100),
  categoryId: z.string().optional().or(z.literal("")),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
  coverImage: z.string().url("Invalid cover URL").optional().or(z.literal("")),
  deliveryFee: z.coerce.number().min(0, "Delivery fee cannot be negative").optional(),
  minOrderAmount: z.coerce.number().min(0, "Minimum order cannot be negative").optional(),
  estimatedDeliveryTime: z.string().max(50).optional().or(z.literal("")),
});

export type RestaurantFormValues = z.infer<typeof restaurantSchema>;
