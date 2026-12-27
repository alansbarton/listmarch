import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { startServer } from "./start-server";

describe("startServer", () => {
  const exit = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
  const logError = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const logWarning = vi.spyOn(console, "warn").mockImplementation(() => undefined);

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("starts without a DSN, but says that error reporting is off", () => {
    startServer();

    expect(logWarning).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("is off"));
    expect(exit).not.toHaveBeenCalled();
  });

  it.each([
    ["API_URL", "nonsense"],
    ["NEXT_PUBLIC_SENTRY_DSN", "https://example.com"],
  ])("stops the server when %s is wrong", (name, value) => {
    vi.stubEnv(name, value);

    startServer();

    // Sentry may log its own message before ours.
    expect(logError.mock.calls.join("\n")).toContain(name);
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });
});
