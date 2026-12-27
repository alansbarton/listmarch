import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { reportError } from "@/lib/report-error";

import { ErrorMessage } from "./ErrorMessage";

vi.mock("@/lib/report-error");

describe("ErrorMessage", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("reports the error without showing it", () => {
    const error = Object.assign(new Error("secret detail"), { digest: "12345" });
    const { container } = render(<ErrorMessage error={error} retry={vi.fn()} />);

    expect(reportError).toHaveBeenCalledExactlyOnceWith(error);
    expect(screen.getByText("Reference: 12345")).toBeDefined();
    expect(container.textContent).not.toContain("secret detail");
  });

  it("works for thrown values that are not errors", () => {
    render(<ErrorMessage error="just text" retry={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeDefined();
    expect(screen.queryByText(/Reference/)).toBeNull();
  });

  it("lets the visitor try again", () => {
    const retry = vi.fn();
    render(<ErrorMessage error={new Error("bug")} retry={retry} />);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
  });
});
