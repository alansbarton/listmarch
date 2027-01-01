import type { ArmyLimit, Catalogue, Unit } from "../schemas/catalogue.js";
import type { Roster, RosterEntry } from "../schemas/roster.js";
import { calculateTotalPoints } from "./calculate-total-points.js";
import type { Issue } from "./issue.js";

/** A unit in the list, with its rules. Without rules, it is not in the catalogue. */
type ArmyUnit = { entry: RosterEntry; unit: Unit | undefined };

/**
 * Checks the rules about the army as a whole: the points limit, copies of each unit and army limits.
 *
 * A unit that is not in the catalogue only counts towards the points, because its rules are not known.
 * `recalculatePoints` reports it.
 *
 * @param roster - The list, with points that are up to date. See `recalculatePoints`.
 * @param catalogue - The catalogue the list was built from.
 * @returns Every rule the list breaks. An empty list can break rules too, such as "at least 1 Leader".
 */
export function checkArmy(
  { pointsLimit, entries }: Pick<Roster, "pointsLimit" | "entries">,
  catalogue: Catalogue,
): Issue[] {
  const units = new Map(catalogue.units.map((unit) => [unit.key, unit]));
  const army = entries.map((entry) => ({ entry, unit: units.get(entry.unitKey) }));

  return [
    ...checkPointsLimit(entries, pointsLimit),
    ...catalogue.units.flatMap((unit) => checkCopies(unit, army)),
    ...catalogue.armyLimits.flatMap((limit) => checkArmyLimit(limit, army, catalogue)),
  ];
}

function checkPointsLimit(entries: RosterEntry[], limit: number): Issue[] {
  const total = calculateTotalPoints(entries);
  if (total <= limit) return [];

  return [
    {
      severity: "error",
      code: "POINTS_LIMIT_EXCEEDED",
      message: `The list is ${total} points, which is ${total - limit} over its limit of ${limit}.`,
      entryIds: [],
    },
  ];
}

function checkCopies(unit: Unit, army: ArmyUnit[]): Issue[] {
  const copies = army.filter((member) => member.unit === unit);

  return checkMax("TOO_MANY_COPIES", unit.name, copies, unit.maxPerArmy);
}

function checkArmyLimit(
  { count, min = 0, max }: ArmyLimit,
  army: ArmyUnit[],
  { tags }: Catalogue,
): Issue[] {
  const name = tags.find((tag) => tag.key === count.key)?.name ?? count.key;
  const counted = army.filter(({ unit }) => unit?.tags?.includes(count.key));

  if (counted.length < min) {
    return [
      {
        severity: "error",
        code: "ARMY_LIMIT_NOT_MET",
        message: `${name}: you have ${counted.length} and need at least ${min}. Add ${min - counted.length}.`,
        entryIds: [],
      },
    ];
  }

  return checkMax("ARMY_LIMIT_EXCEEDED", name, counted, max);
}

function checkMax(
  code: "TOO_MANY_COPIES" | "ARMY_LIMIT_EXCEEDED",
  name: string,
  counted: ArmyUnit[],
  max = Infinity,
): Issue[] {
  if (counted.length <= max) return [];

  return [
    {
      severity: "error",
      code,
      message: `${name}: you have ${counted.length} and can have at most ${max}. Remove ${counted.length - max}.`,
      entryIds: counted.map(({ entry }) => entry.id),
    },
  ];
}
