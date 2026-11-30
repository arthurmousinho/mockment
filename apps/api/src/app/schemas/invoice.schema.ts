import { z } from "zod";
import { searchablePaginationSchema } from "../../common/search.schema.ts";
import {
  InvoiceStatus,
  EventType,
  PaymentCurrency,
} from "../../../generated/prisma/enums.ts";

// Base

export const invoiceSchema = z.object({
  id: z.string(),
  status: z.enum(InvoiceStatus),
  customerId: z.string(),
  amountInCents: z.number(),
  currency: z.enum(PaymentCurrency),
  paymentId: z.string(),
  issuedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// Inputs

export const createInvoiceSchema = z.object({
  paymentId: z.string().trim().min(1).max(191),
  customerId: z.string().trim().min(1).max(191),
});

export const updateInvoiceSchema = z
  .object({
    customerId: z.string().trim().min(1).max(191),
  })
  .strict();

// Queries & Params

export const invoiceListSchema = searchablePaginationSchema;

// Responses

export const detailedInvoiceSchema = invoiceSchema.safeExtend({
  events: z.array(
    z.object({
      id: z.string(),
      type: z.enum(EventType),
      createdAt: z.iso.datetime(),
    }),
  ),
});

// Types

export type InvoiceListInput = z.infer<typeof invoiceListSchema>;

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;

export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
