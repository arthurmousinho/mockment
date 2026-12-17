import { createHmac } from "node:crypto";
import { createServer, type Server } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { createEndpoint, endpointUrl, jsonHeaders } from "./_helpers.ts";

let server: Server | undefined;
afterEach(async () => {
  if (server?.listening)
    await new Promise<void>((resolve, reject) =>
      server!.close((error) => (error ? reject(error) : resolve())),
    );
  server = undefined;
});

describe("[POST] /api/v1/webhooks/endpoints/:id/test", () => {
  it("should send a signed test payload using the rotated secret", async () => {
    let body = "";
    let signature: string | string[] | undefined;

    server = createServer((incoming, outgoing) => {
      signature = incoming.headers["x-signature"];
      incoming.setEncoding("utf8");
      incoming.on("data", (chunk: string) => {
        body += chunk;
      });
      incoming.on("end", () => {
        outgoing.writeHead(204).end();
      });
    });

    await new Promise<void>((resolve, reject) =>
      server!.once("error", reject).listen(0, "127.0.0.1", resolve),
    );

    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Receiver did not bind to a TCP port");

    const endpoint = await createEndpoint(
      `http://127.0.0.1:${address.port}/webhook`,
    );
    const rotateRequest = await fetch(
      `${endpointUrl}/${endpoint.id}/secret/rotate`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(rotateRequest.status).toBe(201);
    const rotateResponse = await rotateRequest.json();

    const request = await fetch(`${endpointUrl}/${endpoint.id}/test`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      success: true,
      statusCode: 204,
      error: null,
    });
    expect(JSON.parse(body)).toMatchObject({
      id: expect.stringMatching(/^test_/),
      type: "WEBHOOK_TEST",
      createdAt: expect.any(String),
      data: { endpointId: endpoint.id, message: "Webhook endpoint test." },
    });
    expect(signature).toBe(
      createHmac("sha256", rotateResponse.secret).update(body).digest("hex"),
    );
    expect(signature).not.toBe(
      createHmac("sha256", endpoint.secret).update(body).digest("hex"),
    );
  });

  it("should reject a disabled endpoint", async () => {
    const endpoint = await createEndpoint();
    const toggleRequest = await fetch(`${endpointUrl}/${endpoint.id}/toggle`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ enabled: false }),
      signal: ABORT_SIGNAL,
    });
    expect(toggleRequest.status).toBe(200);

    const request = await fetch(`${endpointUrl}/${endpoint.id}/test`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(422);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "UNPROCESSABLE_ENTITY",
      code: 422,
    });
  });

  it("should return 404 for a missing endpoint", async () => {
    const id = `whk_${crypto.randomUUID()}`;
    const request = await fetch(`${endpointUrl}/${id}/test`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
