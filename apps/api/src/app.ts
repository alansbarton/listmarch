import Fastify, { type FastifyInstance } from "fastify";

import type { Config } from "./config.js";
import { healthRoutes } from "./modules/health/health.routes.js";

/**
 * Creates the API without starting it, so tests can send it requests without opening a port.
 */
export function buildApp({ LOG_LEVEL }: Pick<Config, "LOG_LEVEL">): FastifyInstance {
  const app = Fastify({ logger: { level: LOG_LEVEL } });

  app.register(healthRoutes);

  return app;
}
