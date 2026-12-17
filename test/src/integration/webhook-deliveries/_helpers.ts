import { createServer, type Server } from "node:http";
import { afterEach, expect } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createPayment, paymentFixture } from "../payments/_helpers.ts";
import {
  createEndpoint,
  retainEndpoint,
} from "../webhook-endpoints/_helpers.ts";

export const deliveryUrl = `${API_URL}/webhooks/deliveries`;
const endpointUrl = `${API_URL}/webhooks/endpoints`;
const headers = { "content-type": "application/json" };
const endpoints = new Set<string>();
const servers = new Set<Server>();

export async function createDelivery(statusCode = 204) {
  const received: { body: string; signature: string | undefined }[] = [];
  const receiver = createServer((incoming, outgoing) => {
    let body = "";
    incoming.setEncoding("utf8");
    incoming.on("data", (chunk: string) => {
      body += chunk;
    });
    incoming.on("end", () => {
      received.push({
        body,
        signature: incoming.headers["x-signature"] as string | undefined,
      });
      outgoing.writeHead(statusCode).end();
    });
  });
  servers.add(receiver);
  await new Promise<void>((resolve, reject) =>
    receiver.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  const address = receiver.address();
  if (!address || typeof address === "string")
    throw new Error("Receiver did not bind to a TCP port");
  const endpoint = await createEndpoint(
    `http://127.0.0.1:${address.port}/${crypto.randomUUID()}`,
  );
  endpoints.add(endpoint.id);
  retainEndpoint(endpoint.id);

  const payment = await createPayment({
    ...paymentFixture(),
    amountInCents: 1234,
  });

  const listRequest = await fetch(`${deliveryUrl}/endpoint/${endpoint.id}`, {
    signal: ABORT_SIGNAL,
  });
  expect(listRequest.status).toBe(200);
  const listResponse = (await listRequest.json()) as {
    data: {
      id: string;
      eventId: string;
      endpointId: string;
      status: string;
      statusCode: number | null;
      error: string | null;
    }[];
  };
  expect(listResponse.data).toHaveLength(1);
  return { endpoint, payment, delivery: listResponse.data[0]!, received };
}

afterEach(async () => {
  for (const id of endpoints) {
    const request = await fetch(`${endpointUrl}/${id}/toggle`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ enabled: false }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    endpoints.delete(id);
  }
  for (const receiver of servers) {
    if (receiver.listening)
      await new Promise<void>((resolve, reject) =>
        receiver.close((error) => (error ? reject(error) : resolve())),
      );
    servers.delete(receiver);
  }
});
