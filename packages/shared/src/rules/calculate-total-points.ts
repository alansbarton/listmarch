import type { RosterEntry } from "../schemas/roster-entry.js";

/**
 * Adds up the points of every entry in a list.
 *
 * An entry's points already include its options, so options must not be added again.
 *
 * @param entries - Entries that have already been validated with `rosterEntrySchema`.
 * @returns The total, or 0 for an empty list.
 */
export function calculateTotalPoints(entries: readonly Pick<RosterEntry, "points">[]): number {
  return entries.reduce((total, entry) => total + entry.points, 0);
}
