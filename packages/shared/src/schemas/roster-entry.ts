import { z } from "zod";

/**
 * One unit in a list.
 *
 * Phase 1 adds the selected options. See "List content" in docs/04-data-and-ip.md.
 */
export const rosterEntrySchema = z.object({
  /** Identifies this copy of the unit, because a list can hold the same unit more than once. */
  id: z.string().min(1),
  /** The unit's stable key in its catalogue. */
  unitKey: z.string().min(1),
  name: z.string().min(1),
  /** Total for the whole entry, options included. */
  points: z.int().nonnegative(),
});

export type RosterEntry = z.infer<typeof rosterEntrySchema>;
