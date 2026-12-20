import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().max(50).optional().or(z.literal("")),
  recipientName: z.string().max(80).optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  street: z.string().min(3, "Street address is required").max(250),
  apartment: z.string().max(100).optional().or(z.literal("")),
  city: z.string().min(2, "City is required").max(100),
  state: z.string().max(100).optional().or(z.literal("")),
  postalCode: z.string().max(20).optional().or(z.literal("")),
  country: z.string().max(80).optional().or(z.literal("")),
  instructions: z.string().max(300).optional().or(z.literal("")),
  isDefault: z.boolean().optional(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
