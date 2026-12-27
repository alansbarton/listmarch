import type { FastifyPluginCallback } from "fastify";

/** Breaks on purpose, to check that error reports arrive. Only registered when ENABLE_ERROR_TEST is on. */
export const debugRoutes: FastifyPluginCallback = (app, _options, done) => {
  app.get("/debug/error", () => {
    throw new Error("Test error from the API");
  });

  done();
};
