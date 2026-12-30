import { z } from "zod";

import { pointsSchema } from "./points.js";
import { strictObject } from "./strict-object.js";

const textSchema = z.string().min(1);

// Written by hand because selections contain selections. See Choice and Group in catalogue.ts.
export type Selection = {
  groupKey: string;
  choiceKey: string;
  name: string;
  points: number;
  quantity: number;
  selections: Selection[];
};

/** An option the player picked. Options that were not picked are left out. */
const selectionSchema = strictObject({
  groupKey: textSchema,
  choiceKey: textSchema,
  name: textSchema,
  /** For the whole quantity, but without the selections inside this one. */
  points: pointsSchema,
  quantity: z.int().positive(),
  /** Options picked inside this one. */
  get selections(): z.ZodArray<z.ZodType<Selection>> {
    return selectionsSchema;
  },
});

const selectionsSchema = z.array(selectionSchema).superRefine((selections, context) => {
  // A key can contain any character, so join them in a way that cannot make two different picks look equal.
  const keys = selections.map(({ groupKey, choiceKey }) => JSON.stringify([groupKey, choiceKey]));

  for (const index of findRepeats(keys)) {
    context.addIssue({
      code: "custom",
      path: [index],
      message: "This option is listed twice. Use its quantity instead.",
    });
  }
});

const rosterEntrySchema = strictObject({
  /** Identifies this copy of the unit, because a list can hold the same unit more than once. */
  id: textSchema,
  /** The unit's stable key in its catalogue. */
  unitKey: textSchema,
  name: textSchema,
  /** Total for the whole entry, options included. */
  points: pointsSchema,
  selections: selectionsSchema,
});

/**
 * A saved army list.
 *
 * This only checks that the data is well formed. A list that breaks the game's rules is still valid here, so
 * that unfinished lists can be saved. The rules engine reports what is wrong with them.
 *
 * Names and points are copied from the catalogue, so a list can be shown without it.
 */
export const rosterSchema = strictObject({
  formatVersion: z.literal(1, "This version of the list format is not supported."),
  name: textSchema,
  pointsLimit: z.int().positive(),
  /** The data the list was built from. A newer version never changes a saved list by itself. */
  catalogue: strictObject({
    gameKey: textSchema,
    version: textSchema,
    key: textSchema,
    name: textSchema,
  }),
  /** In the order the player put them. */
  entries: z.array(rosterEntrySchema).superRefine((entries, context) => {
    for (const index of findRepeats(entries.map((entry) => entry.id))) {
      context.addIssue({
        code: "custom",
        path: [index, "id"],
        message: "Another unit in the list has the same id.",
      });
    }
  }),
});

export type Roster = z.infer<typeof rosterSchema>;
export type RosterEntry = z.infer<typeof rosterEntrySchema>;

/** The positions of values that already appeared earlier. */
function findRepeats(values: string[]): number[] {
  return values.flatMap((value, index) => (values.indexOf(value) === index ? [] : [index]));
}
