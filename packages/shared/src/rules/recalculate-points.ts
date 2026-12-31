import type { Catalogue, Group, Unit } from "../schemas/catalogue.js";
import type { RosterEntry, Selection } from "../schemas/roster.js";
import type { Issue } from "./issue.js";

type PricedSelections = { selections: Selection[]; points: number; unknownNames: string[] };

/**
 * Works out the points of every unit and option from the catalogue, ignoring the points saved in the list.
 *
 * A unit or option that is not in the catalogue stays in the list, keeps its saved points and is reported as
 * an issue. Dropping it, or counting it as 0, would make the total wrong without anyone noticing.
 *
 * This does not check limits, such as how many of an option can be picked.
 *
 * @param entries - Entries that have already been validated with `rosterSchema`. They are not changed.
 * @param catalogue - The catalogue the list was built from.
 * @returns New entries with up-to-date points. Add them up with `calculateTotalPoints`.
 */
export function recalculatePoints(
  entries: readonly RosterEntry[],
  catalogue: Catalogue,
): { entries: RosterEntry[]; issues: Issue[] } {
  const units = new Map(catalogue.units.map((unit) => [unit.key, unit]));
  const results = entries.map((entry) => priceEntry(entry, units.get(entry.unitKey)));

  return {
    entries: results.map((result) => result.entry),
    issues: results.flatMap((result) => result.issues),
  };
}

function priceEntry(
  entry: RosterEntry,
  unit: Unit | undefined,
): { entry: RosterEntry; issues: Issue[] } {
  if (!unit) {
    const message = `${entry.name} is not in this faction's data. Remove it from the list.`;
    return {
      entry,
      issues: [{ severity: "error", code: "UNKNOWN_UNIT", message, entryIds: [entry.id] }],
    };
  }

  const { selections, points, unknownNames } = priceSelections(entry.selections, unit.groups);

  return {
    entry: { ...entry, points: unit.points + points, selections },
    issues: unknownNames.map((name) => ({
      severity: "error",
      code: "UNKNOWN_OPTION",
      message: `${entry.name} has an option that is not in this faction's data: ${name}. Remove it.`,
      entryIds: [entry.id],
    })),
  };
}

/** Prices the options picked in one place, and everything picked inside them. */
function priceSelections(selections: Selection[], groups: Group[] = []): PricedSelections {
  const priced = selections.map((selection) => priceSelection(selection, groups));

  return {
    selections: priced.flatMap((result) => result.selections),
    points: priced.reduce((total, result) => total + result.points, 0),
    unknownNames: priced.flatMap((result) => result.unknownNames),
  };
}

function priceSelection(selection: Selection, groups: Group[]): PricedSelections {
  const choice = groups
    .find((group) => group.key === selection.groupKey)
    ?.choices.find((candidate) => candidate.key === selection.choiceKey);

  if (!choice) {
    // Report it once. Everything inside it is unknown too, and is removed along with it.
    return {
      selections: [selection],
      points: savedPoints(selection),
      unknownNames: [selection.name],
    };
  }

  const inside = priceSelections(selection.selections, choice.groups);
  const points = choice.points * selection.quantity;

  return {
    selections: [{ ...selection, points, selections: inside.selections }],
    points: points + inside.points,
    unknownNames: inside.unknownNames,
  };
}

function savedPoints({ points, selections }: Selection): number {
  return selections.reduce((total, inside) => total + savedPoints(inside), points);
}
