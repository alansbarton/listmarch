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

  it("reports a browser error with the reference it shows, but not the error itself", () => {
    const error = new Error("secret detail");
    const { container } = render(<ErrorMessage error={error} retry={vi.fn()} />);

    const reference = screen.getByText(/^Reference: web_[0-9a-f]{12}$/).textContent.slice(11);
    expect(reportError).toHaveBeenCalledExactlyOnceWith(error, { reference });
    expect(container.textContent).not.toContain("secret detail");
  });

  it("shows the server's reference and does not report the error twice", () => {
    const error = Object.assign(new Error("hidden"), { digest: "12345" });
    render(<ErrorMessage error={error} retry={vi.fn()} />);

    expect(screen.getByText("Reference: 12345")).toBeDefined();
    expect(reportError).not.toHaveBeenCalled();
  });

  it("works for thrown values that are not errors", () => {
    render(<ErrorMessage error="just text" retry={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeDefined();
    expect(screen.getByText(/Reference: web_/)).toBeDefined();
  });

  it("lets the visitor try again", () => {
    const retry = vi.fn();
    render(<ErrorMessage error={new Error("bug")} retry={retry} />);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
  });
});
