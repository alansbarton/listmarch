import { describe, expect, it } from "vitest";

import { catalogueSchema, type Catalogue, type Choice, type Group } from "./catalogue.js";

const bow: Choice = { key: "bow", name: "Bow", points: 5 };
const spear: Choice = { key: "spear", name: "Spear", points: 0, default: 1 };
const weapon: Group = { key: "weapon", name: "Weapon", min: 1, max: 1, choices: [spear, bow] };

/** A valid catalogue with one unit, which has the given groups. */
function catalogueWith(groups: unknown[] = [weapon], changes: object = {}) {
  return {
    formatVersion: 1,
    key: "test-faction",
    name: "Test Faction",
    tags: [
      { key: "leader", name: "Leader" },
      { key: "core", name: "Core" },
    ],
    armyLimits: [{ count: { of: "tag", key: "leader", within: "army" }, min: 1 }],
    units: [{ key: "guard", name: "Guard", points: 90, tags: ["core"], maxPerArmy: 3, groups }],
    ...changes,
  };
}

/** Lists the problems as "path: message". */
function problemsIn(data: unknown): string[] {
  const { error } = catalogueSchema.safeParse(data);
  return error?.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`) ?? [];
}

describe("catalogueSchema", () => {
  it("accepts a catalogue and keeps every field", () => {
    const crew = { key: "crew", name: "Crew", points: 20, groups: [weapon] };
    const nested = catalogueWith([{ key: "extras", name: "Extras", choices: [crew] }]);

    const catalogue: Catalogue = catalogueSchema.parse(nested);

    expect(catalogue).toEqual(nested);
  });

  it("allows the same option in different places", () => {
    expect(problemsIn(catalogueWith([weapon, { ...weapon, key: "second-weapon" }]))).toEqual([]);
  });

  it.each([
    ["the catalogue", catalogueWith([], { resources: [] }), ": Not supported: resources"],
    [
      "a nested choice",
      catalogueWith([{ ...weapon, choices: [{ ...spear, effects: [] }] }]),
      "units.0.groups.0.choices.0: Not supported: effects",
    ],
  ])("refuses a rule it does not support in %s", (_place, data, problem) => {
    expect(problemsIn(data)).toEqual([problem]);
  });

  it("refuses another format version", () => {
    expect(problemsIn(catalogueWith([], { formatVersion: 2 }))).toEqual([
      "formatVersion: This version of the catalogue format is not supported.",
    ]);
  });

  it.each([-5, 2.5, "90"])("refuses %j as points", (points) => {
    const data = catalogueWith([{ ...weapon, choices: [{ ...spear, points }] }]);

    expect(problemsIn(data)).toHaveLength(1);
    expect(problemsIn(data)[0]).toMatch(/^units\.0\.groups\.0\.choices\.0\.points: /);
  });

  it("refuses a catalogue without units", () => {
    expect(problemsIn(catalogueWith([], { units: [] }))[0]).toMatch(/^units: /);
  });
});

describe("mistakes that need more than one field to see", () => {
  const leaderCount = { of: "tag", key: "leader", within: "army" };
  const unit = { key: "guard", name: "Guard", points: 90 };

  it.each([
    [
      "two units with the same key",
      catalogueWith([], { units: [unit, unit] }),
      'units.1.key: "guard" is used more than once.',
    ],
    [
      "a unit with an unknown tag",
      catalogueWith([], { units: [{ ...unit, tags: ["cavalry"] }] }),
      'units.0.tags.0: There is no tag with the key "cavalry".',
    ],
    [
      "a unit with the same tag twice",
      catalogueWith([], { units: [{ ...unit, tags: ["core", "core"] }] }),
      'units.0.tags.1: "core" is used more than once.',
    ],
    [
      "an army limit on an unknown tag",
      catalogueWith([], { armyLimits: [{ count: { ...leaderCount, key: "hero" }, min: 1 }] }),
      'armyLimits.0.count.key: There is no tag with the key "hero".',
    ],
    [
      "an army limit that limits nothing",
      catalogueWith([], { armyLimits: [{ count: leaderCount }] }),
      "armyLimits.0: A limit needs a min, a max or both.",
    ],
    [
      "an army limit with its min above its max",
      catalogueWith([], { armyLimits: [{ count: leaderCount, min: 3, max: 2 }] }),
      "armyLimits.0.min: The min is higher than the max.",
    ],
  ])("refuses %s", (_case, data, problem) => {
    expect(problemsIn(data)).toEqual([problem]);
  });

  it.each([
    [
      "two groups with the same key",
      [weapon, weapon],
      'groups.1.key: "weapon" is used more than once.',
    ],
    [
      "two choices with the same key",
      [{ ...weapon, choices: [bow, bow] }],
      'groups.0.choices.1.key: "bow" is used more than once.',
    ],
    [
      "a default outside the choice's own limits",
      [{ ...weapon, max: 3, choices: [{ ...bow, max: 2, default: 3 }] }],
      "groups.0.choices.0.default: The default must be between the choice's min and max.",
    ],
    [
      "defaults above the group's max",
      [{ ...weapon, choices: [spear, { ...bow, default: 1 }] }],
      "groups.0: The defaults add up to more than the group's max.",
    ],
    [
      "a group whose min cannot be reached",
      [{ ...weapon, min: 3, max: 3, choices: [{ ...bow, max: 2 }] }],
      "groups.0: The choices do not allow enough picks to reach the group's min.",
    ],
    [
      "choices that need more picks than the group allows",
      [{ ...weapon, choices: [{ ...bow, min: 2 }] }],
      "groups.0: The choices need more picks than the group's max.",
    ],
    [
      "a mistake deep inside nested options",
      [{ ...weapon, choices: [{ ...bow, groups: [{ ...weapon, min: 2 }] }] }],
      "groups.0.choices.0.groups.0.min: The min is higher than the max.",
    ],
  ])("refuses %s", (_case, groups, problem) => {
    expect(problemsIn(catalogueWith(groups))).toEqual([`units.0.${problem}`]);
  });
});
