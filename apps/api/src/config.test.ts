import { describe, expect, it } from "vitest";

import { loadConfig } from "./config.js";

describe("loadConfig", () => {
  it("uses the defaults when nothing is set", () => {
    expect(loadConfig({})).toEqual({
      HOST: "127.0.0.1",
      PORT: 3001,
      LOG_LEVEL: "info",
      SENTRY_ENVIRONMENT: "development",
      ENABLE_ERROR_TEST: false,
    });
  });

  it("reads values and converts the port to a number", () => {
    expect(loadConfig({ HOST: "0.0.0.0", PORT: "8080", LOG_LEVEL: "debug" })).toMatchObject({
      HOST: "0.0.0.0",
      PORT: 8080,
      LOG_LEVEL: "debug",
    });
  });

  it.each(["", "0", "65536", "80.5", "not-a-port"])("rejects the port %j", (port) => {
    expect(() => loadConfig({ PORT: port })).toThrow("PORT");
  });

  it("names every invalid variable at once", () => {
    const load = () => loadConfig({ PORT: "0", LOG_LEVEL: "loud" });

    expect(load).toThrow("PORT");
    expect(load).toThrow("LOG_LEVEL");
  });

  it("does not repeat the invalid value, which could be a secret", () => {
    const load = () => loadConfig({ LOG_LEVEL: "hunter2" });

    expect(load).toThrow("LOG_LEVEL");
    expect(load).not.toThrow("hunter2");
  });
});
