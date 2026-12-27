import { describe, expect, it } from "vitest";

import { loadConfig } from "./config";

describe("loadConfig", () => {
  it("uses the local API by default", () => {
    expect(loadConfig({})).toEqual({
      API_URL: "http://127.0.0.1:3001",
      NEXT_PUBLIC_SENTRY_ENVIRONMENT: "development",
      ENABLE_ERROR_TEST: false,
    });
  });

  it.each(["", "not a url", "ftp://example.com"])("rejects the API address %j", (url) => {
    expect(() => loadConfig({ API_URL: url })).toThrow("API_URL");
  });
});
