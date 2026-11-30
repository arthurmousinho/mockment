import { z } from "zod";
import { searchablePaginationSchema } from "../../common/search.schema.ts";

// Inputs

export const createCustomerSchema = z.object({
  name: z
    .string({ message: "Name must be a string." })
    .trim()
    .min(1, { message: "Name must be at least 1 character long." })
    .max(255, { message: "Name must be at most 255 characters long." }),
  email: z
    .email({ message: "Invalid email." })
    .max(255, { message: "Email must be at most 255 characters long." }),
  phone: z
    .string({ message: "Phone must be a string." })
    .trim()
    .min(1, { message: "Phone must be at least 1 character long." })
    .max(255, { message: "Phone must be at most 255 characters long." }),
  document: z
    .string({ message: "Document must be a string." })
    .trim()
    .min(1, { message: "Document must be at least 1 character long." })
    .max(255, { message: "Document must be at most 255 characters long." }),
  externalId: z
    .string({ message: "External ID must be a string." })
    .trim()
    .min(1, { message: "External ID must be at least 1 character long." })
    .max(255, { message: "External ID must be at most 255 characters long." }),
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
