import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fileParallelism: false,
    projects: [
      {
        test: {
          name: "/api/v1",
          include: ["src/integration/root/get-root.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/api-keys",
          include: ["src/integration/api-keys/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/customers",
          include: ["src/integration/customers/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/products",
          include: ["src/integration/products/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/payments",
          include: ["src/integration/payments/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/invoices",
          include: ["src/integration/invoices/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/checkouts",
          include: ["src/integration/checkouts/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/virtual-clock",
          include: ["src/integration/virtual-clock/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/subscriptions",
          include: ["src/integration/subscriptions/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/events",
          include: ["src/integration/events/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/webhooks/endpoints",
          include: ["src/integration/webhook-endpoints/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "/api/v1/webhooks/deliveries",
          include: ["src/integration/webhook-deliveries/**/*.test.ts"],
        },
      },
    ],
  },
});
