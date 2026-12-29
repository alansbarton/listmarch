import { z } from "zod";

import { checkCatalogue } from "./check-catalogue.js";
import { pointsSchema } from "./points.js";

/**
 * Like z.strictObject, with a clearer message for fields we do not know.
 *
 * An unknown field may be a rule we do not support yet. Ignoring it could make an illegal list look legal,
 * so the whole catalogue is refused.
 */
function strictObject<Shape extends z.core.$ZodLooseShape>(shape: Shape) {
  return z.strictObject(shape, {
    error: (issue) =>
      issue.code === "unrecognized_keys" ? `Not supported: ${issue.keys.join(", ")}` : undefined,
  });
}

/** Stays the same between data versions, so saved lists can be matched to newer data. */
const keySchema = z.string().min(1);
const nameSchema = z.string().min(1);
const countSchema = z.int().nonnegative();

const tagSchema = strictObject({ key: keySchema, name: nameSchema });

/** A rule for the whole army, such as "at least 1 Leader". */
const armyLimitSchema = strictObject({
  count: strictObject({
    of: z.literal("tag"),
    /** The key of a tag. */
    key: keySchema,
    within: z.literal("army"),
  }),
  min: countSchema.optional(),
  max: countSchema.optional(),
});

// Written by hand because choices and groups contain each other. TypeScript cannot export an inferred type
// like that: other packages would see nested options as "any". The compiler checks these match the schemas.
export type Choice = {
  key: string;
  name: string;
  points: number;
  min?: number | undefined;
  max?: number | undefined;
  default?: number | undefined;
  groups?: Group[] | undefined;
};
export type Group = {
  key: string;
  name: string;
  min?: number | undefined;
  max?: number | undefined;
  choices: Choice[];
};

/** Something the player can pick, such as "10 models". */
const choiceSchema = strictObject({
  key: keySchema,
  name: nameSchema,
  /** Added to the unit's points for each one picked. */
  points: pointsSchema,
  /** How many can be picked. Without a min it is 0. Without a max, only the group's max applies. */
  min: countSchema.optional(),
  max: countSchema.optional(),
  /** How many are already picked when the unit is added to a list. */
  default: countSchema.optional(),
  /** More options, available only when this choice is picked. */
  get groups(): z.ZodOptional<z.ZodArray<z.ZodType<Group>>> {
    return z.array(groupSchema).optional();
  },
});

/** A set of choices, such as "Unit size". A min and max of 1 mean "pick exactly one". */
const groupSchema = strictObject({
  key: keySchema,
  name: nameSchema,
  /** How many can be picked in total. Without a min it is 0, and without a max there is no limit. */
  min: countSchema.optional(),
  max: countSchema.optional(),
  choices: z.array(choiceSchema).min(1),
});

const unitSchema = strictObject({
  key: keySchema,
  name: nameSchema,
  /** The cost before any options. */
  points: pointsSchema,
  /** Keys of the catalogue's tags. */
  tags: z.array(keySchema).optional(),
  /** How many copies an army can have. 1 means the unit is unique. */
  maxPerArmy: z.int().positive().optional(),
  groups: z.array(groupSchema).optional(),
});

/**
 * One faction and everything needed to build a list with it.
 *
 * This is the part of the format that the rules engine supports. See docs/04-data-and-ip.md for the rest.
 */
export const catalogueSchema = strictObject({
  formatVersion: z.literal(1, "This version of the catalogue format is not supported."),
  key: keySchema,
  name: nameSchema,
  tags: z.array(tagSchema),
  armyLimits: z.array(armyLimitSchema),
  units: z.array(unitSchema).min(1),
}).superRefine((catalogue, context) => {
  for (const { path, message } of checkCatalogue(catalogue)) {
    context.addIssue({ code: "custom", path, message });
  }
});

export type Catalogue = z.infer<typeof catalogueSchema>;
export type ArmyLimit = z.infer<typeof armyLimitSchema>;
export type Unit = z.infer<typeof unitSchema>;
