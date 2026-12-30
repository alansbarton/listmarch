import { z } from "zod";

/**
 * Like z.strictObject, with a clearer message for fields we do not know.
 *
 * An unknown field may be a rule we do not support yet, or come from a newer version of Listmarch. Ignoring
 * it could make an illegal list look legal, or lose part of a saved list, so the data is refused.
 */
export function strictObject<Shape extends z.core.$ZodLooseShape>(shape: Shape) {
  return z.strictObject(shape, {
    error: (issue) =>
      issue.code === "unrecognized_keys" ? `Not supported: ${issue.keys.join(", ")}` : undefined,
  });
}
