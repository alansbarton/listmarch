import Fastify, { type FastifyInstance } from "fastify";

import type { Config } from "./config.js";
import { debugRoutes } from "./modules/debug/debug.routes.js";
import { healthRoutes } from "./modules/health/health.routes.js";
import { handleError, registerErrorHandling } from "./plugins/error-handler.js";
import { createRequestId } from "./plugins/request-id.js";

type AppOptions = Pick<Config, "LOG_LEVEL"> & Partial<Pick<Config, "ENABLE_ERROR_TEST">>;

/**
 * Creates the API without starting it, so tests can send it requests without opening a port.
 */
export function buildApp({ LOG_LEVEL, ENABLE_ERROR_TEST }: AppOptions): FastifyInstance {
  const app = Fastify({
    logger: { level: LOG_LEVEL },
    genReqId: createRequestId,
    // Covers requests refused before they reach a route, such as a malformed URL.
    frameworkErrors: handleError,
  });

  registerErrorHandling(app);
  app.register(healthRoutes);
  if (ENABLE_ERROR_TEST) app.register(debugRoutes);

  return app;
}
