import { healthResponseSchema } from "@listmarch/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiGet, ApiError } from "./api-client";
import { reportError } from "./report-error";

vi.mock("./report-error");

const fetchMock = vi.fn<typeof fetch>();

function getHealth() {
  return apiGet("http://api.test", "/health", healthResponseSchema);
}

async function getFailure(): Promise<ApiError> {
  const error: unknown = await getHealth().catch((reason: unknown) => reason);
  if (!(error instanceof ApiError)) throw new Error("Expected an ApiError");
  return error;
}

describe("apiGet", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it("returns the checked data and sends a request ID", async () => {
    fetchMock.mockResolvedValue(Response.json({ status: "ok" }));

    expect(await getHealth()).toEqual({ status: "ok" });

    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(url).toEqual(new URL("http://api.test/health"));
    expect(new Headers(options?.headers).get("x-request-id")).toMatch(/^web_[\w-]+$/);
    expect(reportError).not.toHaveBeenCalled();
  });

  it("reports an API that cannot be reached, and still gives a reference", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const error = await getFailure();

    expect(error.code).toBe("UNREACHABLE");
    expect(error.requestId).toMatch(/^web_/);
    expect(error.message).not.toContain("fetch failed");
    expect(reportError).toHaveBeenCalledExactlyOnceWith(error, { requestId: error.requestId });
  });

  it.each([
    ["a page that is not JSON", new Response("<h1>Bad gateway</h1>", { status: 502 })],
    ["an error in another format", Response.json({ oops: true }, { status: 500 })],
    ["data in the wrong shape", Response.json({ status: "maybe" })],
    ["an empty success", new Response("")],
  ])("reports %s", async (_case, response) => {
    fetchMock.mockResolvedValue(response);

    const error = await getFailure();

    expect(error.code).toBe("UNEXPECTED_RESPONSE");
    expect(reportError).toHaveBeenCalledExactlyOnceWith(error, { requestId: error.requestId });
  });

  function apiFailure(status: number, code: string) {
    const error = { code, message: "From the API", details: { field: "name" }, requestId: "req_1" };
    return Response.json({ error }, { status });
  }

  it("passes on the API's own message, details and reference", async () => {
    fetchMock.mockResolvedValue(apiFailure(400, "VALIDATION_FAILED"));

    expect(await getFailure()).toMatchObject({
      code: "VALIDATION_FAILED",
      message: "From the API",
      details: { field: "name" },
      requestId: "req_1",
    });
    expect(reportError).not.toHaveBeenCalled();
  });

  it("reports a server error", async () => {
    fetchMock.mockResolvedValue(apiFailure(500, "INTERNAL_ERROR"));

    const error = await getFailure();

    expect(reportError).toHaveBeenCalledExactlyOnceWith(error, { requestId: error.requestId });
  });
});
