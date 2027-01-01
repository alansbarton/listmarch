import { describe, expect, it } from "vitest";

import { catalogueSchema } from "../schemas/catalogue.js";
import type { RosterEntry } from "../schemas/roster.js";
import { checkArmy } from "./check-army.js";

const limitOn = (key: string) => ({ of: "tag", key, within: "army" });

// The king counts as both a leader and a rider.
const catalogue = catalogueSchema.parse({
  formatVersion: 1,
  key: "test-faction",
  name: "Test Faction",
  tags: [
    { key: "leader", name: "Leader" },
    { key: "rider", name: "Rider" },
  ],
  armyLimits: [
    { count: limitOn("leader"), min: 1, max: 2 },
    { count: limitOn("rider"), max: 2 },
  ],
  units: [
    { key: "king", name: "King", points: 100, tags: ["leader", "rider"], maxPerArmy: 1 },
    { key: "captain", name: "Captain", points: 100, tags: ["leader"] },
    { key: "knight", name: "Knight", points: 100, tags: ["rider"] },
    { key: "guard", name: "Guard", points: 100 },
  ],
});

/** Checks a list of 100-point units. The ids are "0", "1" and so on. */
function check(unitKeys: string[], pointsLimit = 1000) {
  const entries: RosterEntry[] = unitKeys.map((unitKey, index) => ({
    id: String(index),
    unitKey,
    name: unitKey,
    points: 100,
    selections: [],
  }));

  return checkArmy({ pointsLimit, entries }, catalogue);
}

describe("checkArmy", () => {
  it.each([
    ["the minimum", ["captain"]],
    ["the maximum of every limit", ["king", "captain", "knight"]],
    ["many copies of a unit without a limit", ["captain", "guard", "guard", "guard", "guard"]],
  ])("accepts a list with %s", (_case, unitKeys) => {
    expect(check(unitKeys)).toEqual([]);
  });

  it("accepts a list that is exactly at its points limit", () => {
    expect(check(["captain", "guard"], 200)).toEqual([]);
  });

  it("reports a list that is over its points limit", () => {
    expect(check(["captain", "guard"], 199)).toEqual([
      {
        severity: "error",
        code: "POINTS_LIMIT_EXCEEDED",
        message: "The list is 200 points, which is 1 over its limit of 199.",
        entryIds: [],
      },
    ]);
  });

  it("reports too many copies of a unit and points to all of them", () => {
    expect(check(["king", "guard", "king"])).toEqual([
      {
        severity: "error",
        code: "TOO_MANY_COPIES",
        message: "King: you have 2 and can have at most 1. Remove 1.",
        entryIds: ["0", "2"],
      },
    ]);
  });

  it("reports a limit that is not met yet, even for an empty list", () => {
    expect(check([])).toEqual([
      {
        severity: "error",
        code: "ARMY_LIMIT_NOT_MET",
        message: "Leader: you have 0 and need at least 1. Add 1.",
        entryIds: [],
      },
    ]);
  });

  it("reports a limit that is exceeded, counting different units with the same tag", () => {
    expect(check(["king", "guard", "knight", "knight", "knight"])).toEqual([
      {
        severity: "error",
        code: "ARMY_LIMIT_EXCEEDED",
        message: "Rider: you have 4 and can have at most 2. Remove 2.",
        entryIds: ["0", "2", "3", "4"],
      },
    ]);
  });

  it("reports every problem, not just the first", () => {
    const codes = check(["knight", "knight", "knight"], 200).map((issue) => issue.code);

    expect(codes).toEqual(["POINTS_LIMIT_EXCEEDED", "ARMY_LIMIT_NOT_MET", "ARMY_LIMIT_EXCEEDED"]);
  });

  it("counts a unit that is not in the catalogue only towards the points", () => {
    const codes = check(["lost", "lost"], 100).map((issue) => issue.code);

    expect(codes).toEqual(["POINTS_LIMIT_EXCEEDED", "ARMY_LIMIT_NOT_MET"]);
  });
});
