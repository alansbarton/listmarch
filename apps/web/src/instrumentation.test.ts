import { afterEach, describe, expect, it, vi } from "vitest";

import { register } from "./instrumentation";
import { reportError } from "./lib/report-error";

vi.mock("./lib/report-error");

describe("register", () => {
  const exit = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("lets the server start when the settings are valid", () => {
    vi.stubEnv("API_URL", "https://api.example.com");

    register();

    expect(exit).not.toHaveBeenCalled();
  });

  it("reports a wrong setting and stops the server", () => {
    vi.stubEnv("API_URL", "nonsense");

    register();

    expect(reportError).toHaveBeenCalledOnce();
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });
});
