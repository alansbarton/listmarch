import type { Choice, Group, Unit } from "@listmarch/shared";
import { describe, expect, it } from "vitest";

import { sampleGame } from "./index.js";

const { catalogues } = sampleGame;

/** Every group in the list, including those nested inside choices. */
function allGroups(groups: Group[] = []): Group[] {
  return groups.flatMap((group) => [
    group,
    ...group.choices.flatMap((choice) => allGroups(choice.groups)),
  ]);
}

function defaultPicks(choices: Choice[]): number {
  return choices.reduce((total, choice) => total + (choice.default ?? 0), 0);
}

function withTag(units: Unit[], tag: string): Unit[] {
  return units.filter((unit) => unit.tags?.includes(tag));
}

// Importing the game already checks every file against the catalogue schema.
describe("sampleGame", () => {
  it("has factions with different keys", () => {
    const keys = catalogues.map((catalogue) => catalogue.key);

    expect(keys).toHaveLength(2);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

// Each faction uses every rule, so either one can be used to try out the builder.
describe.each(catalogues)("$name", ({ units, armyLimits, tags }) => {
  const groups = units.flatMap((unit) => allGroups(unit.groups));

  it("gives every unit a role", () => {
    expect(units.filter((unit) => unit.tags?.length !== 1)).toEqual([]);
  });

  it("has a unit for every role", () => {
    expect(tags.filter((tag) => withTag(units, tag.key).length === 0)).toEqual([]);
  });

  it("allows enough units to meet each army limit", () => {
    for (const { count, min = 0 } of armyLimits) {
      const available = withTag(units, count.key).reduce(
        (total, unit) => total + (unit.maxPerArmy ?? Infinity),
        0,
      );

      expect(available, count.key).toBeGreaterThanOrEqual(min);
    }
  });

  it("starts every required option with a legal pick", () => {
    const unfilled = groups.filter((group) => defaultPicks(group.choices) < (group.min ?? 0));

    expect(unfilled).toEqual([]);
  });

  it("has a unique unit, a limited unit and an unlimited unit", () => {
    const limits = units.map((unit) => unit.maxPerArmy);

    expect(limits).toContain(1);
    expect(limits).toContain(undefined);
    expect(limits.some((limit) => limit !== undefined && limit > 1)).toBe(true);
  });

  it("has a minimum and a maximum army limit", () => {
    expect(armyLimits.some((limit) => limit.min !== undefined)).toBe(true);
    expect(armyLimits.some((limit) => limit.max !== undefined)).toBe(true);
  });

  it("has a choice of unit size and options inside options", () => {
    expect(groups.some((group) => group.key === "size")).toBe(true);
    expect(groups.some((group) => group.choices.some((choice) => choice.groups))).toBe(true);
  });
});
