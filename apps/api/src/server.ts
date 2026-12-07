import { createApp } from "./app.ts";
import { virtualClockService } from "./app/services/virtual-clock.service.ts";
import { env } from "./config/env.ts";
import { registerScheduler } from "./config/scheduler.ts";

export const appSingleton = await createApp();

// Scheduler
await registerScheduler(appSingleton);

try {
  await virtualClockService.initialize();
  await appSingleton.listen({
    host: "0.0.0.0",
    port: env.PORT,
  });
} catch (error) {
  appSingleton.log.error(error);
  process.exit(1);
}
