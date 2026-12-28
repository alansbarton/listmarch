import { z } from "zod";

/** Points are whole numbers, and nothing costs less than 0. */
export const pointsSchema = z.int().nonnegative();
