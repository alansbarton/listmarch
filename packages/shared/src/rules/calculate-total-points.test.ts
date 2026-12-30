import { describe, expect, it } from "vitest";

import { calculateTotalPoints } from "./calculate-total-points.js";

describe("calculateTotalPoints", () => {
  it("returns 0 for an empty list", () => {
    expect(calculateTotalPoints([])).toBe(0);
  });

  it("adds the points of every entry", () => {
    expect(calculateTotalPoints([{ points: 90 }, { points: 65 }, { points: 0 }])).toBe(155);
  });

  it("counts each copy of the same unit", () => {
    const guard = { points: 90 };

    expect(calculateTotalPoints([guard, guard])).toBe(180);
  });
});
