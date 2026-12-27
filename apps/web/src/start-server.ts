import { scrubErrorEvent } from "@listmarch/shared";
import * as Sentry from "@sentry/node";

import { loadConfig, type Config } from "./config";

/**
 * Checks the settings and turns on error reporting for the Next.js server.
 *
 * Next.js logs an error thrown at startup but keeps running, so a wrong setting has to stop the process.
 */
export function startServer(): void {
  try {
    startMonitoring(loadConfig());
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

function startMonitoring(config: Config): void {
  if (config.NEXT_PUBLIC_SENTRY_DSN === undefined) {
    console.warn("Error reporting is off because NEXT_PUBLIC_SENTRY_DSN is not set");
    return;
  }

  const client = Sentry.init({
    dsn: config.NEXT_PUBLIC_SENTRY_DSN,
    environment: config.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
    // Only the error itself. The API's monitoring.ts explains why.
    defaultIntegrations: false,
    integrations: [
      Sentry.linkedErrorsIntegration(),
      Sentry.dedupeIntegration(),
      Sentry.contextLinesIntegration(),
      Sentry.nodeContextIntegration(),
      Sentry.onUncaughtExceptionIntegration(),
      // Next.js already logs these.
      Sentry.onUnhandledRejectionIntegration({ mode: "none" }),
    ],
    dataCollection: { userInfo: false, stackFrameVariables: false },
    beforeSend: scrubErrorEvent,
  });

  // Sentry only prints a warning for a malformed DSN, which is easy to miss.
  if (!client?.getDsn()) throw new Error("NEXT_PUBLIC_SENTRY_DSN is not a valid Sentry DSN");
}
