import { z } from "zod";

const configSchema = z.object({
  API_URL: z.url({ protocol: /^https?$/ }).default("http://127.0.0.1:3001"),
  // Error reporting is off without this.
  NEXT_PUBLIC_SENTRY_DSN: z.url().optional(),
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: z.string().min(1).default("development"),
  // Adds a page that breaks on purpose. Never turn this on in production.
  ENABLE_ERROR_TEST: z.stringbool().default(false),
});

export type Config = z.infer<typeof configSchema>;

/**
 * Reads and checks the server's environment variables. Only use this in code that runs on the server.
 *
 * @throws Error naming every invalid variable, without its value.
 */
export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const result = configSchema.safeParse(env);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}
