import type { ArmyLimit, Catalogue, Choice, Group } from "./catalogue.js";

type Path = (string | number)[];
type Problem = { path: Path; message: string };
type Range = { min?: number | undefined; max?: number | undefined };

/** Finds mistakes that need more than one field to see, such as a limit on a tag that does not exist. */
export function checkCatalogue({ tags, armyLimits, units }: Catalogue): Problem[] {
  const tagKeys = new Set(tags.map((tag) => tag.key));

  return [
    ...findDuplicates(tags, ["tags"]),
    ...findDuplicates(units, ["units"]),
    ...armyLimits.flatMap((limit, index) => checkArmyLimit(limit, tagKeys, ["armyLimits", index])),
    ...units.flatMap((unit, index) => [
      ...checkUnitTags(unit.tags ?? [], tagKeys, ["units", index, "tags"]),
      ...checkGroups(unit.groups, ["units", index, "groups"]),
    ]),
  ];
}

function checkArmyLimit(limit: ArmyLimit, tagKeys: Set<string>, path: Path): Problem[] {
  const problems = checkRange(limit, path);

  if (!tagKeys.has(limit.count.key)) {
    problems.push(unknownTag(limit.count.key, [...path, "count", "key"]));
  }
  if (limit.min === undefined && limit.max === undefined) {
    problems.push({ path, message: "A limit needs a min, a max or both." });
  }

  return problems;
}

function checkUnitTags(tags: string[], tagKeys: Set<string>, path: Path): Problem[] {
  return tags.flatMap((tag, index) => {
    if (!tagKeys.has(tag)) return [unknownTag(tag, [...path, index])];
    if (tags.indexOf(tag) !== index) return [duplicate(tag, [...path, index])];
    return [];
  });
}

function checkGroups(groups: Group[] | undefined, path: Path): Problem[] {
  if (!groups) return [];

  return [
    ...findDuplicates(groups, path),
    ...groups.flatMap((group, index) => checkGroup(group, [...path, index])),
  ];
}

function checkGroup(group: Group, path: Path): Problem[] {
  const { choices, min = 0, max = Infinity } = group;
  const problems = [...checkRange(group, path), ...findDuplicates(choices, [...path, "choices"])];

  // Without these, the unit could never be legal, or would break its own rules as soon as it is added.
  if (sum(choices, (choice) => choice.max ?? Infinity) < min) {
    problems.push({
      path,
      message: "The choices do not allow enough picks to reach the group's min.",
    });
  }
  if (sum(choices, (choice) => choice.min ?? 0) > max) {
    problems.push({ path, message: "The choices need more picks than the group's max." });
  }
  if (sum(choices, (choice) => choice.default ?? 0) > max) {
    problems.push({ path, message: "The defaults add up to more than the group's max." });
  }

  return [
    ...problems,
    ...choices.flatMap((choice, index) => checkChoice(choice, [...path, "choices", index])),
  ];
}

function checkChoice(choice: Choice, path: Path): Problem[] {
  const { min = 0, max = Infinity, default: picked } = choice;
  const problems = checkRange(choice, path);

  if (picked !== undefined && (picked < min || picked > max)) {
    problems.push({
      path: [...path, "default"],
      message: "The default must be between the choice's min and max.",
    });
  }

  return [...problems, ...checkGroups(choice.groups, [...path, "groups"])];
}

function checkRange({ min, max }: Range, path: Path): Problem[] {
  return min !== undefined && max !== undefined && min > max
    ? [{ path: [...path, "min"], message: "The min is higher than the max." }]
    : [];
}

/** Only compares neighbours. The same option may appear in many places, always with the same key. */
function findDuplicates(items: { key: string }[], path: Path): Problem[] {
  const seen = new Set<string>();

  return items.flatMap(({ key }, index) => {
    if (seen.has(key)) return [duplicate(key, [...path, index, "key"])];
    seen.add(key);
    return [];
  });
}

function duplicate(key: string, path: Path): Problem {
  return { path, message: `"${key}" is used more than once.` };
}

function unknownTag(key: string, path: Path): Problem {
  return { path, message: `There is no tag with the key "${key}".` };
}

function sum<T>(items: T[], getNumber: (item: T) => number): number {
  return items.reduce((total, item) => total + getNumber(item), 0);
}
