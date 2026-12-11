import { createDelivery } from "../webhook-deliveries/_helpers.ts";

export async function createEvent(statusCode = 204) {
  const fixture = await createDelivery(statusCode);
  return { ...fixture, eventId: fixture.delivery.eventId };
}
