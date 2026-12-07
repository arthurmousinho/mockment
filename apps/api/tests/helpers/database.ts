import { env } from "../../src/config/env.ts";
import { prismaSingleton } from "../../src/config/prisma.ts";

export async function cleanTestDatabase() {
  if (
    env.NODE_ENV !== "test" ||
    !["127.0.0.1", "localhost"].includes(env.DATABASE_HOST) ||
    env.DATABASE_PORT !== 3307 ||
    env.DATABASE_NAME !== "mockment_test"
  ) {
    throw new Error("Database cleanup requires the local MySQL test database");
  }

  await prismaSingleton.$transaction(async (tx) => {
    const [connection] = await tx.$queryRaw<{ databaseName: string | null }[]>`
      SELECT DATABASE() AS databaseName
    `;
    if (connection?.databaseName !== "mockment_test") {
      throw new Error(
        "Database cleanup refused: unexpected connected database",
      );
    }

    await tx.simulationStepRun.deleteMany();
    await tx.simulationRun.deleteMany();
    await tx.simulationScenario.deleteMany();
    await tx.webhookDelivery.deleteMany();
    await tx.checkoutItem.deleteMany();
    await tx.checkout.deleteMany();
    await tx.invoice.deleteMany();
    await tx.subscription.deleteMany();
    await tx.payment.deleteMany();
    await tx.customer.deleteMany();
    await tx.product.deleteMany();
    await tx.webhookEndpoint.deleteMany();
    await tx.event.deleteMany();
    await tx.apiKey.deleteMany();
    await tx.virtualClock.deleteMany();
  });
}
