import { describe, expect, it } from "vitest";

import { buildApp } from "../../app.js";

describe("GET /debug/error", () => {
  it.each([
    [false, 404],
    [true, 500],
  ])("when ENABLE_ERROR_TEST is %s, answers %i", async (ENABLE_ERROR_TEST, status) => {
    const app = buildApp({ LOG_LEVEL: "silent", ENABLE_ERROR_TEST });

    const response = await app.inject("/debug/error");
    await app.close();

    expect(response.statusCode).toBe(status);
  });
});
