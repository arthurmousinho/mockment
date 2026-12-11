import { createServer, type Server } from "node:http";
import { afterEach, expect } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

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
  const key = await createApiKey();
  const endpointRequest = await fetch(endpointUrl, {
    method: "POST",
    headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
    body: JSON.stringify({
      url: `http://127.0.0.1:${address.port}/${crypto.randomUUID()}`,
      events: ["PAYMENT_CREATED"],
    }),
    signal: ABORT_SIGNAL,
  });
  expect(endpointRequest.status).toBe(201);
  const endpoint = (await endpointRequest.json()) as {
    id: string;
    url: string;
    secret: string;
  };
  endpoints.add(endpoint.id);

  const paymentRequest = await fetch(`${API_URL}/payments`, {
    method: "POST",
    headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
    body: JSON.stringify({
      amountInCents: 1234,
      currency: "BRL",
      method: "PIX",
      externalId: `webhook-test-${crypto.randomUUID()}`,
    }),
    signal: ABORT_SIGNAL,
  });
  expect(paymentRequest.status).toBe(201);
  const payment = (await paymentRequest.json()) as { id: string };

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
