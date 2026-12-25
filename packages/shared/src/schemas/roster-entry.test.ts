import { describe, expect, it } from "vitest";

import { rosterEntrySchema } from "./roster-entry.js";

const validEntry = { id: "entry-1", unitKey: "river-guard", name: "River Guard", points: 90 };

describe("rosterEntrySchema", () => {
  it("accepts a valid entry", () => {
    expect(rosterEntrySchema.parse(validEntry)).toEqual(validEntry);
  });

  it("accepts a free unit", () => {
    expect(rosterEntrySchema.safeParse({ ...validEntry, points: 0 }).success).toBe(true);
  });

  it.each([
    ["negative points", { points: -5 }, "points"],
    ["fractional points", { points: 12.5 }, "points"],
    ["points sent as text", { points: "90" }, "points"],
    ["points that are not a number", { points: Number.NaN }, "points"],
    ["an empty id", { id: "" }, "id"],
    ["an empty unit key", { unitKey: "" }, "unitKey"],
    ["a missing name", { name: undefined }, "name"],
  ])("rejects %s and names the field", (_case, change, field) => {
    const result = rosterEntrySchema.safeParse({ ...validEntry, ...change });

    expect(result.error?.issues.map((issue) => issue.path)).toEqual([[field]]);
  });
});
