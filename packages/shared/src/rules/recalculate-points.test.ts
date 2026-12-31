import { describe, expect, it } from "vitest";

import { catalogueSchema } from "../schemas/catalogue.js";
import type { RosterEntry, Selection } from "../schemas/roster.js";
import { calculateTotalPoints } from "./calculate-total-points.js";
import { recalculatePoints } from "./recalculate-points.js";

// "Net" has a different price in each place, so a lookup in the wrong place gives a wrong total.
const catalogue = catalogueSchema.parse({
  formatVersion: 1,
  key: "test-faction",
  name: "Test Faction",
  tags: [],
  armyLimits: [],
  units: [
    { key: "guard", name: "Guard", points: 90 },
    {
      key: "boat",
      name: "Boat",
      points: 100,
      groups: [
        {
          key: "gear",
          name: "Gear",
          choices: [
            { key: "net", name: "Net", points: 10 },
            { key: "rope", name: "Rope", points: 0 },
          ],
        },
        {
          key: "crew",
          name: "Crew",
          choices: [
            {
              key: "sailors",
              name: "Sailors",
              points: 25,
              groups: [
                { key: "gear", name: "Gear", choices: [{ key: "net", name: "Net", points: 3 }] },
              ],
            },
          ],
        },
      ],
    },
  ],
});

/** A picked option. The saved points are wrong on purpose, to show that they are not trusted. */
function pick(groupKey: string, choiceKey: string, changes: Partial<Selection> = {}): Selection {
  const saved = { name: choiceKey, points: 999, quantity: 1, selections: [] };
  return { groupKey, choiceKey, ...saved, ...changes };
}

function boatWith(...selections: Selection[]): RosterEntry {
  return { id: "boat-1", unitKey: "boat", name: "Boat", points: 999, selections };
}

const guard: RosterEntry = {
  id: "guard-1",
  unitKey: "guard",
  name: "Guard",
  points: 999,
  selections: [],
};

describe("recalculatePoints", () => {
  it.each([
    ["a unit without options", [], 100],
    ["an option", [pick("gear", "net")], 110],
    ["a free option", [pick("gear", "rope")], 100],
    ["several of one option", [pick("gear", "net", { quantity: 3 })], 130],
    ["options from two groups", [pick("gear", "net"), pick("crew", "sailors")], 135],
    [
      "an option inside an option",
      [pick("crew", "sailors", { selections: [pick("gear", "net", { quantity: 2 })] })],
      131,
    ],
  ])("prices %s from the catalogue", (_case, selections, points) => {
    const result = recalculatePoints([boatWith(...selections)], catalogue);

    expect(result.entries.map((entry) => entry.points)).toEqual([points]);
    expect(result.issues).toEqual([]);
  });

  it("updates the points of each option, without counting the options inside it", () => {
    const net = pick("gear", "net", { quantity: 2 });
    const sailors = pick("crew", "sailors", { selections: [net] });

    const { entries } = recalculatePoints([boatWith(sailors)], catalogue);

    expect(entries[0]?.selections).toEqual([
      { ...sailors, points: 25, selections: [{ ...net, points: 6 }] },
    ]);
  });

  it("does not multiply the options inside an option by its quantity", () => {
    const sailors = pick("crew", "sailors", { quantity: 2, selections: [pick("gear", "net")] });

    const { entries } = recalculatePoints([boatWith(sailors)], catalogue);

    expect(entries[0]?.points).toBe(100 + 2 * 25 + 3);
  });

  it("keeps the order of the units and prices each copy", () => {
    const list = [guard, boatWith(), { ...guard, id: "guard-2" }];

    const { entries } = recalculatePoints(list, catalogue);

    expect(entries.map((entry) => entry.id)).toEqual(["guard-1", "boat-1", "guard-2"]);
    expect(calculateTotalPoints(entries)).toBe(280);
  });

  it("accepts an empty list", () => {
    expect(recalculatePoints([], catalogue)).toEqual({ entries: [], issues: [] });
  });

  it("does not change the list it is given", () => {
    const buildList = () => [
      boatWith(pick("crew", "sailors", { selections: [pick("gear", "net")] })),
    ];
    const list = buildList();

    recalculatePoints(list, catalogue);

    expect(list).toEqual(buildList());
  });

  it("keeps an unknown unit with its saved points and reports it", () => {
    const lost = { ...guard, id: "lost-1", unitKey: "lost", name: "Lost Unit", points: 70 };

    const { entries, issues } = recalculatePoints([lost, guard], catalogue);

    expect(entries[0]).toEqual(lost);
    expect(calculateTotalPoints(entries)).toBe(160);
    expect(issues).toEqual([
      {
        severity: "error",
        code: "UNKNOWN_UNIT",
        message: "Lost Unit is not in this faction's data. Remove it from the list.",
        entryIds: ["lost-1"],
      },
    ]);
  });

  it("keeps an unknown option and what is inside it, and reports it once", () => {
    const inside = pick("ammo", "bolts", { name: "Bolts", points: 5 });
    const lost = pick("gear", "cannon", { name: "Cannon", points: 40, selections: [inside] });

    const { entries, issues } = recalculatePoints([boatWith(lost, pick("gear", "net"))], catalogue);

    expect(entries[0]?.points).toBe(100 + 40 + 5 + 10);
    expect(entries[0]?.selections[0]).toEqual(lost);
    expect(issues).toEqual([
      {
        severity: "error",
        code: "UNKNOWN_OPTION",
        message: "Boat has an option that is not in this faction's data: Cannon. Remove it.",
        entryIds: ["boat-1"],
      },
    ]);
  });

  it.each([
    ["inside another option", pick("crew", "sailors", { selections: [pick("gear", "rope")] })],
    ["in the wrong group", pick("crew", "net")],
    ["in a group that does not exist", pick("sails", "net")],
  ])("reports an unknown option %s", (_case, selection) => {
    const { issues } = recalculatePoints([boatWith(selection)], catalogue);

    expect(issues.map((issue) => issue.code)).toEqual(["UNKNOWN_OPTION"]);
  });
});
