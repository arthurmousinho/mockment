import z from "zod";
import { EventType } from "../../../generated/prisma/enums.ts";
import { searchablePaginationSchema } from "../../common/search.schema.ts";

// Inputs

export const emitEventSchema = z.object({
  type: z.enum(EventType),
  resourceId: z.string().optional(),
  payload: z.any().optional(),
});

// Queries & Params

export const eventListSchema = searchablePaginationSchema;

// Responses

export const findAllEventsSchema = z.object({
  id: z.string(),
  type: z.enum(EventType),
  resourceId: z.string().optional(),
  payload: z.any().nullable(),
  createdAt: z.iso.datetime(),
});

// Types

export type EventListInput = z.infer<typeof eventListSchema>;

export type EmitEventInput = z.infer<typeof emitEventSchema>;
