import { healthResponseSchema } from "@listmarch/shared";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildApp } from "../../app.js";

describe("GET /health", () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp({ LOG_LEVEL: "silent" });
  });

  afterEach(async () => {
    await app.close();
  });

  it("says the API is running, in the shape the web app expects", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.statusCode).toBe(200);
    expect(healthResponseSchema.parse(response.json())).toEqual({ status: "ok" });
  });

  it("does not accept other methods", async () => {
    const response = await app.inject({ method: "POST", url: "/health" });

    expect(response.statusCode).toBe(404);
  });
});
