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
  name: z.string().trim().min(1).max(255),
  description: z.string().trim().max(255).optional(),
  externalId: z.string().trim().min(1).max(255),
  priceInCents: z.number().int().min(0).max(2147483647),
  currency: z.enum(PaymentCurrency),
});

export const updateProductSchema = createProductSchema
  .extend({ description: z.string().trim().max(255).nullable().optional() })
  .partial()
  .strict()
  .refine(
    (input) => Object.values(input).some((value) => value !== undefined),
    {
      message: "Provide at least one field to update.",
    },
  );

export const toggleProductSchema = z.object({
  enabled: z.boolean(),
});

// Queries & Params

export const productListSchema = searchablePaginationSchema;

// Types

export type ProductListInput = z.infer<typeof productListSchema>;

export type CreateProductInput = z.infer<typeof createProductSchema>;

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
