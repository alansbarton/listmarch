import { describe, expect, it } from "vitest";

import { rosterSchema, type Roster, type RosterEntry, type Selection } from "./roster.js";

const net: Selection = {
  groupKey: "gear",
  choiceKey: "net",
  name: "Net",
  points: 10,
  quantity: 2,
  selections: [],
};
const crew: Selection = {
  groupKey: "crew",
  choiceKey: "sailors",
  name: "Sailors",
  points: 25,
  quantity: 1,
  selections: [net],
};
const boat: RosterEntry = {
  id: "entry-1",
  unitKey: "boat",
  name: "Boat",
  points: 135,
  selections: [crew],
};
const roster: Roster = {
  formatVersion: 1,
  name: "Saturday game",
  pointsLimit: 1000,
  catalogue: { gameKey: "test-game", version: "1", key: "test-faction", name: "Test Faction" },
  entries: [boat],
};

const withEntry = (changes: object) => ({ ...roster, entries: [{ ...boat, ...changes }] });
const withSelection = (changes: object) => withEntry({ selections: [{ ...crew, ...changes }] });

/** Lists the problems as "path: message". */
function problemsIn(data: unknown): string[] {
  const { error } = rosterSchema.safeParse(data);
  return error?.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`) ?? [];
}

/** Lists only the fields that have a problem. */
function fieldsWithProblems(data: unknown): string[] {
  const { error } = rosterSchema.safeParse(data);
  return error?.issues.map((issue) => issue.path.join(".")) ?? [];
}

describe("rosterSchema", () => {
  it("keeps every field after saving as JSON and loading again", () => {
    expect(rosterSchema.parse(JSON.parse(JSON.stringify(roster)))).toEqual(roster);
  });

  it.each([
    ["an empty list", { ...roster, entries: [] }],
    ["a list over its points limit", { ...roster, pointsLimit: 100 }],
    ["two copies of a unit", { ...roster, entries: [boat, { ...boat, id: "entry-2" }] }],
    ["a unit without options", withEntry({ selections: [] })],
    ["a free unit", withEntry({ points: 0 })],
    [
      "the same choice in two groups",
      withEntry({ selections: [crew, { ...crew, groupKey: "guests" }] }),
    ],
  ])("accepts %s", (_case, data) => {
    expect(problemsIn(data)).toEqual([]);
  });

  it.each([
    ["an empty list name", { ...roster, name: "" }, "name"],
    ["a points limit of 0", { ...roster, pointsLimit: 0 }, "pointsLimit"],
    ["a fractional points limit", { ...roster, pointsLimit: 99.5 }, "pointsLimit"],
    ["a missing catalogue", { ...roster, catalogue: undefined }, "catalogue"],
    [
      "a missing data version",
      { ...roster, catalogue: { ...roster.catalogue, version: undefined } },
      "catalogue.version",
    ],
    ["an empty entry id", withEntry({ id: "" }), "entries.0.id"],
    ["an empty unit key", withEntry({ unitKey: "" }), "entries.0.unitKey"],
    ["a missing unit name", withEntry({ name: undefined }), "entries.0.name"],
    ["negative points", withEntry({ points: -5 }), "entries.0.points"],
    ["points sent as text", withEntry({ points: "90" }), "entries.0.points"],
    ["a quantity of 0", withSelection({ quantity: 0 }), "entries.0.selections.0.quantity"],
    [
      "a mistake in a nested option",
      withSelection({ selections: [{ ...net, points: 1.5 }] }),
      "entries.0.selections.0.selections.0.points",
    ],
  ])("rejects %s and names the field", (_case, data, field) => {
    expect(fieldsWithProblems(data)).toEqual([field]);
  });

  it.each([
    [
      "a newer format",
      { ...roster, formatVersion: 2 },
      "formatVersion: This version of the list format is not supported.",
    ],
    ["an unknown field", { ...roster, armySelections: [] }, ": Not supported: armySelections"],
    [
      "an unknown field in an option",
      withSelection({ colour: "red" }),
      "entries.0.selections.0: Not supported: colour",
    ],
    [
      "two units with the same id",
      { ...roster, entries: [boat, boat] },
      "entries.1.id: Another unit in the list has the same id.",
    ],
    [
      "an option listed twice",
      withEntry({ selections: [crew, crew] }),
      "entries.0.selections.1: This option is listed twice. Use its quantity instead.",
    ],
    [
      "a nested option listed twice",
      withSelection({ selections: [net, net] }),
      "entries.0.selections.0.selections.1: This option is listed twice. Use its quantity instead.",
    ],
  ])("explains why it rejects %s", (_case, data, problem) => {
    expect(problemsIn(data)).toEqual([problem]);
  });
});
