import { z } from "zod";

export const checkoutOrderSchema = z
  .object({
    deliveryType: z.enum(["DELIVERY", "PICKUP"]),
    paymentMethod: z.enum(["COD", "STRIPE"]),
    addressId: z.string().optional().or(z.literal("")),
    notes: z.string().max(500).optional().or(z.literal("")),
  })
  .refine(
    (data) =>
      data.deliveryType !== "DELIVERY" ||
      (data.addressId && data.addressId.trim().length > 0),
    {
      message: "Please select a delivery address",
      path: ["addressId"],
    },
  );

export type CheckoutOrderFormValues = z.infer<typeof checkoutOrderSchema>;
