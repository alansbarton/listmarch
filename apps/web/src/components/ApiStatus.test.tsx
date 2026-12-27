import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { apiGet, ApiError } from "@/lib/api-client";

import { ApiStatus } from "./ApiStatus";

vi.mock("next/server", () => ({ connection: () => Promise.resolve() }));
vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  apiGet: vi.fn(),
}));

describe("ApiStatus", () => {
  afterEach(cleanup);

  it("says when the server is running", async () => {
    vi.mocked(apiGet).mockResolvedValue({ status: "ok" });

    render(await ApiStatus());

    expect(screen.getByText("Our server is running normally.")).toBeDefined();
  });

  it("explains a failure and gives a reference", async () => {
    vi.mocked(apiGet).mockRejectedValue(new ApiError("UNREACHABLE", "", { requestId: "web_1" }));

    render(await ApiStatus());

    expect(screen.getByText(/not responding/)).toBeDefined();
    expect(screen.getByText("Reference: web_1")).toBeDefined();
  });

  it("does not hide a bug behind the status message", async () => {
    vi.mocked(apiGet).mockRejectedValue(new Error("bug"));

    await expect(ApiStatus()).rejects.toThrow("bug");
  });
});
