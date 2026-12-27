import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import HomePage from "./page";

// Server components that wait for data cannot run in this simulated browser. It has its own tests.
vi.mock("@/components/ApiStatus", () => ({ ApiStatus: () => null }));

describe("HomePage", () => {
  beforeEach(() => {
    render(<HomePage />);
  });

  afterEach(cleanup);

  it("has one main heading inside the main landmark", () => {
    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(screen.getByRole("main").contains(headings[0] ?? null)).toBe(true);
  });

  it("links to the project with text that makes sense on its own", () => {
    const link = screen.getByRole("link", { name: "Follow progress on GitHub" });

    expect(link.getAttribute("href")).toBe("https://github.com/alansbarton/listmarch");
  });

  it("names the features section for screen readers", () => {
    expect(screen.getByRole("region", { name: "What it will do" })).toBeDefined();
  });
});
