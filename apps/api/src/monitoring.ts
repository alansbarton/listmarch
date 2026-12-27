import { scrubErrorEvent } from "@listmarch/shared";
import * as Sentry from "@sentry/node";

import type { Config } from "./config.js";

const SEND_TIMEOUT_MS = 2_000;

/** Turns on error reporting. Without a DSN it stays off, and errors are only logged. */
export function startMonitoring(
  config: Pick<Config, "SENTRY_DSN" | "SENTRY_ENVIRONMENT">,
): boolean {
  if (config.SENTRY_DSN === undefined) return false;

  const client = Sentry.init({
    dsn: config.SENTRY_DSN,
    environment: config.SENTRY_ENVIRONMENT,
    // By default Sentry also records requests, console output and more. We only want the error itself.
    // This also leaves crashes to shutdown.ts, so that only one place decides when to exit.
    defaultIntegrations: false,
    integrations: [
      Sentry.linkedErrorsIntegration(),
      Sentry.dedupeIntegration(),
      Sentry.contextLinesIntegration(),
      Sentry.nodeContextIntegration(),
    ],
    dataCollection: { userInfo: false, stackFrameVariables: false },
    beforeSend: scrubErrorEvent,
  });

  // Sentry only prints a warning for a malformed DSN, which is easy to miss.
  if (!client?.getDsn()) throw new Error("SENTRY_DSN is not a valid Sentry DSN");

  return true;
}

type ErrorContext = {
  requestId?: string;
  /** The route's pattern, such as /rosters/:id. Never the real address, which can hold private IDs. */
  route?: string | undefined;
  level?: "error" | "fatal";
};

/** Reports an unexpected error. It does nothing when reporting is off. */
export function captureError(
  error: unknown,
  { level = "error", ...tags }: ErrorContext = {},
): void {
  Sentry.captureException(error, { level, tags });
}

/** Sends any reports that are still waiting. Call this before the process exits. */
export async function stopMonitoring(): Promise<void> {
  await Sentry.close(SEND_TIMEOUT_MS);
}
