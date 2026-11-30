import { z } from "zod";
import { searchablePaginationSchema } from "../../common/search.schema.ts";

// Inputs

export const createCustomerSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.email().max(255),
  phone: z.string().trim().min(1).max(255),
  document: z.string().trim().min(1).max(255),
  externalId: z.string().trim().min(1).max(255),
});

export const updateCustomerSchema = createCustomerSchema
  .partial()
  .strict()
  .refine(
    (input) => Object.values(input).some((value) => value !== undefined),
    { message: "Provide at least one field to update." },
  );

// Queries & Params

export const customerListSchema = searchablePaginationSchema;

// Responses

export const customerSchema = createCustomerSchema.extend({
  id: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// Types

export type CustomerListInput = z.infer<typeof customerListSchema>;

export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
