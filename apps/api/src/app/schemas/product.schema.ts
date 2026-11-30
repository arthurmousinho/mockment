import { z } from "zod";
import { PaymentCurrency } from "../../../generated/prisma/enums.ts";
import { searchablePaginationSchema } from "../../common/search.schema.ts";

// Base

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  externalId: z.string(),
  priceInCents: z.number(),
  currency: z.enum(PaymentCurrency),
  enabled: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// Inputs

export const createProductSchema = z.object({
  name: z
    .string({ message: "Name must be a string." })
    .trim()
    .min(1, { message: "Name must be at least 1 character long." })
    .max(255, { message: "Name must be at most 255 characters long." }),
  description: z
    .string({ message: "Description must be a string." })
    .trim()
    .max(255, { message: "Description must be at most 255 characters long." })
    .optional(),
  externalId: z
    .string({ message: "External ID must be a string." })
    .trim()
    .min(1, { message: "External ID must be at least 1 character long." })
    .max(255, { message: "External ID must be at most 255 characters long." }),
  priceInCents: z
    .number({ message: "Price must be a number." })
    .int({ message: "Price must be an integer." })
    .min(0, { message: "Price must be at least zero." })
    .max(2147483647, { message: "Price must fit in a 32-bit integer." }),
  currency: z.enum(PaymentCurrency, { message: "Invalid currency." }),
});

export const updateProductSchema = createProductSchema
  .extend({
    description: z
      .string({ message: "Description must be a string." })
      .trim()
      .max(255, { message: "Description must be at most 255 characters long." })
      .nullable()
      .optional(),
  })
  .partial()
  .strict()
  .refine(
    (input) => Object.values(input).some((value) => value !== undefined),
    {
      message: "Provide at least one field to update.",
    },
  );

export const toggleProductSchema = z.object({
  enabled: z.boolean({ message: "Enabled must be a boolean." }),
});

// Queries & Params

export const productListSchema = searchablePaginationSchema;

// Types

export type ProductListInput = z.infer<typeof productListSchema>;

export type CreateProductInput = z.infer<typeof createProductSchema>;

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
