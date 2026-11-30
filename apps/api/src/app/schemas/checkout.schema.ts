import z from "zod";
import { searchablePaginationSchema } from "../../common/search.schema.ts";
import { subscriptionSchema } from "./subscription.schema.ts";
import {
  CheckoutStatus,
  EventType,
  PaymentCurrency,
  PaymentMethod,
} from "../../../generated/prisma/enums.ts";

// Base

export const checkoutSchema = z.object({
  id: z.string(),
  status: z.enum(CheckoutStatus),
  amountInCents: z.number(),
  currency: z.enum(PaymentCurrency),
  allowedMethods: z.array(z.enum(PaymentMethod)),
  successUrl: z.url(),
  cancelUrl: z.url(),
  customerId: z.string().nullable(),
  paymentId: z.string().nullable(),
  subscriptionId: z.string().nullable(),
  expiresAt: z.iso.datetime().nullable(),
  completedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});

export const checkoutItemSchema = z.object({
  id: z.string(),
  checkoutId: z.string(),
  productId: z.string(),
  quantity: z.number().int(),
  unitAmountInCents: z.number().int(),
});

// Inputs

const checkoutOptions = {
  successUrl: z
    .url({ message: "Invalid success URL." })
    .max(191, { message: "Success URL must be at most 191 characters long." })
    .optional(),
  cancelUrl: z
    .url({ message: "Invalid cancel URL." })
    .max(191, { message: "Cancel URL must be at most 191 characters long." })
    .optional(),
  expiresAt: z.iso
    .datetime({ offset: true, message: "Invalid expiration date." })
    .optional(),
};

export const createStandaloneCheckoutSchema = z.strictObject({
  amountInCents: z.coerce
    .number({ message: "Amount must be a number." })
    .int({ message: "Amount must be an integer." })
    .positive({ message: "Amount must be greater than zero." })
    .max(2147483647, { message: "Amount must fit in a 32-bit integer." }),
  currency: z.enum(PaymentCurrency, { message: "Invalid currency." }),
  allowedMethods: z
    .array(z.enum(PaymentMethod, { message: "Invalid payment method." }), {
      message: "Allowed methods must be a list.",
    })
    .min(1, { message: "At least one payment method is required." }),
  customerId: z
    .string({ message: "Customer ID must be a string." })
    .trim()
    .min(1, { message: "Customer ID must be at least 1 character long." })
    .max(191, { message: "Customer ID must be at most 191 characters long." })
    .optional(),
  ...checkoutOptions,
});

export const createSubscriptionCheckoutSchema = z.strictObject({
  subscriptionId: z
    .string({ message: "Subscription ID must be a string." })
    .trim()
    .min(1, { message: "Subscription ID must be at least 1 character long." })
    .max(191, {
      message: "Subscription ID must be at most 191 characters long.",
    }),
  ...checkoutOptions,
});

export const createProductsCheckoutSchema = z.strictObject({
  products: z
    .array(
      z.strictObject(
        {
          productId: z
            .string({ message: "Product ID must be a string." })
            .trim()
            .min(1, {
              message: "Product ID must be at least 1 character long.",
            })
            .max(191, {
              message: "Product ID must be at most 191 characters long.",
            }),
          quantity: z
            .number({ message: "Quantity must be a number." })
            .int({ message: "Quantity must be an integer." })
            .positive({ message: "Quantity must be greater than zero." })
            .max(2147483647, {
              message: "Quantity must fit in a 32-bit integer.",
            }),
        },
        { message: "Product must be an object." },
      ),
      { message: "Products must be a list." },
    )
    .min(1, { message: "At least one product is required." }),
  allowedMethods: z
    .array(z.enum(PaymentMethod, { message: "Invalid payment method." }), {
      message: "Allowed methods must be a list.",
    })
    .min(1, { message: "At least one payment method is required." }),
  customerId: z
    .string({ message: "Customer ID must be a string." })
    .trim()
    .min(1, { message: "Customer ID must be at least 1 character long." })
    .max(191, { message: "Customer ID must be at most 191 characters long." })
    .optional(),
  ...checkoutOptions,
});

export const createCheckoutSchema = z.union([
  createStandaloneCheckoutSchema.meta({ title: "Standalone checkout" }),
  createSubscriptionCheckoutSchema.meta({ title: "Subscription checkout" }),
  createProductsCheckoutSchema.meta({ title: "Products checkout" }),
]);

export const completeCheckoutSchema = z.object({
  method: z.enum(PaymentMethod, { message: "Invalid payment method." }),
  outcome: z.enum(["APPROVED", "DECLINED"], { message: "Invalid outcome." }),
});

// Queries & Params

export const checkoutListSchema = searchablePaginationSchema;

// Responses

export const createCheckoutResponseSchema = checkoutSchema.safeExtend({
  link: z.url(),
});

export const findAllCheckoutsSchema = checkoutSchema.safeExtend({
  link: z.url(),
});

export const checkoutSessionSchema = checkoutSchema.safeExtend({
  subscription: subscriptionSchema.nullable(),
  items: z.array(
    checkoutItemSchema.safeExtend({
      product: z.object({ name: z.string() }),
    }),
  ),
});

export const detailedCheckoutSchema = checkoutSchema.safeExtend({
  items: z.array(checkoutItemSchema),
  events: z.array(
    z.object({
      id: z.string(),
      type: z.enum(EventType),
      createdAt: z.iso.datetime(),
    }),
  ),
});

export const completeCheckoutResponseSchema = checkoutSchema;

// Types

export type CreateStandaloneCheckoutInput = z.infer<
  typeof createStandaloneCheckoutSchema
>;

export type CreateSubscriptionCheckoutInput = z.infer<
  typeof createSubscriptionCheckoutSchema
>;

export type CreateProductsCheckoutInput = z.infer<
  typeof createProductsCheckoutSchema
>;

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;

export type CheckoutListInput = z.infer<typeof checkoutListSchema>;

export type CompleteCheckoutInput = z.infer<typeof completeCheckoutSchema>;
