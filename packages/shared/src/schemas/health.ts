import { z } from "zod";

/** What `GET /health` returns while the API process is running. */
export const healthResponseSchema = z.object({
  status: z.literal("ok"),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
