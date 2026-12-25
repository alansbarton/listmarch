import type { HealthResponse } from "@listmarch/shared";
import type { FastifyPluginCallback } from "fastify";

export const healthRoutes: FastifyPluginCallback = (app, _options, done) => {
  // Only says that the process is running. It must not check the database, or a database problem would
  // make the host restart a healthy API. /health/ready will cover that.
  app.get("/health", (): HealthResponse => ({ status: "ok" }));

  done();
};
