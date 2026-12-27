import { z } from "zod";

const configSchema = z.object({
  HOST: z.string().min(1).default("127.0.0.1"),
  // Environment variables are always text, so the port is converted to a number first.
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  // Error reporting is off without this.
  SENTRY_DSN: z.url().optional(),
  SENTRY_ENVIRONMENT: z.string().min(1).default("development"),
  // Adds a route that breaks on purpose. Never turn this on in production.
  ENABLE_ERROR_TEST: z.stringbool().default(false),
});

export type Config = z.infer<typeof configSchema>;

/**
 * Reads and checks the environment variables.
 *
 * @throws Error naming every invalid variable. It leaves out the values, which could be secrets.
 */
export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const result = configSchema.safeParse(env);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}
