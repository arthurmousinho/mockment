import Fastify from "fastify";
import cors from "@fastify/cors";
import { ZodError } from "zod";
import { productRoutes } from "./app/routes/product.routes.ts";
import { customerRoutes } from "./app/routes/customer.routes.ts";
import { apiKeyRoutes } from "./app/routes/api-key.routes.ts";
import { API_PREFIX, env } from "./config/env.ts";
import { HttpError } from "./common/http-error.ts";
import { paymentRoutes } from "./app/routes/payment.routes.ts";
import { invoiceRoutes } from "./app/routes/invoice.routes.ts";
import { webhookEndpointRoutes } from "./app/routes/webhook-endpoint.routes.ts";
import { eventRoutes } from "./app/routes/event.routes.ts";
import { webhookDeliveryRoutes } from "./app/routes/webhook-delivery.routes.ts";
import { checkoutRoutes } from "./app/routes/checkout.routes.ts";
import { subcriptionRoutes } from "./app/routes/subscription.routes.ts";
import { virtualClockRoutes } from "./app/routes/virtual-clock.routes.ts";
import { simulationRoutes } from "./app/routes/simulation.routes.ts";
import { registerSwagger } from "./config/swagger.ts";

export async function createApp() {
  const app = Fastify({
    logger: true,
  });

  app.get("/", async () => {
    return {
      message: "Welcome to @mockment/api",
      env: env.NODE_ENV,
      database: env.DATABASE_NAME,
      now: new Date().toISOString(),
      status: "ok",
    };
  });

  // Swagger documentation
  await registerSwagger(app);

  // CORS
  app.register(cors, {
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    origin: env.WEB_URL,
  });

  // Errors
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: "BAD_REQUEST",
        code: 400,
        message: error.issues.map((issue) => issue.message),
      });
    }

    if (
      error instanceof Error &&
      "validation" in error &&
      Array.isArray(error.validation)
    ) {
      return reply.status(400).send({
        error: "BAD_REQUEST",
        code: 400,
        message: error.validation.map(
          (issue: { message?: string }) => issue.message ?? "Invalid value.",
        ),
      });
    }

    if (error instanceof HttpError) {
      return reply.status(error.statusCode).send({
        error: error.error,
        code: error.statusCode,
        message: error.message,
      });
    }

    request.log.error(error);

    return reply.status(500).send({
      statusCode: 500,
      error: "INTERNAL_SERVER_ERROR",
      message: "Unexpected error",
    });
  });

  await app.register(
    async (app) => {
      // Mock Webhook Handler
      app.post("/webhooks/mock/handler", async (request, reply) => {
        console.log("Webhook received");
        console.log("Body:", request.body);
        console.log("Signature:", request.headers["x-signature"]);
        return reply.status(200).send();
      });

      // Routes
      app.register(apiKeyRoutes, { prefix: "/api-keys" });
      app.register(paymentRoutes, { prefix: "/payments" });
      app.register(invoiceRoutes, { prefix: "/invoices" });
      app.register(productRoutes, { prefix: "/products" });
      app.register(customerRoutes, { prefix: "/customers" });
      app.register(webhookEndpointRoutes, { prefix: "/webhooks/endpoints" });
      app.register(webhookDeliveryRoutes, {
        prefix: "/webhooks/deliveries",
      });
      app.register(eventRoutes, { prefix: "/events" });
      app.register(checkoutRoutes, { prefix: "/checkouts" });
      app.register(subcriptionRoutes, { prefix: "/subscriptions" });
      app.register(virtualClockRoutes, { prefix: "/virtual-clock" });
      app.register(simulationRoutes, { prefix: "/simulation" });
    },
    { prefix: API_PREFIX },
  );

  return app;
}
