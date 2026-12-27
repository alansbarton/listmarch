import * as Sentry from "@sentry/browser";

import { scrubErrorEvent } from "@listmarch/shared";

// Next.js runs this file in the browser before the page becomes interactive.
// These names must be written out in full, because Next.js replaces them with their values when it builds.
// The server checks the values when it starts.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn !== undefined) {
  Sentry.init({
    dsn,
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? "development",
    // By default Sentry also records clicks, typing, page addresses and more. We only want the error.
    defaultIntegrations: false,
    integrations: [
      Sentry.eventFiltersIntegration(),
      // Reports errors that nothing else caught.
      Sentry.globalHandlersIntegration(),
      Sentry.linkedErrorsIntegration(),
      Sentry.dedupeIntegration(),
      // Adds the browser's name. scrubErrorEvent removes the page address it also adds.
      Sentry.httpContextIntegration(),
    ],
    dataCollection: { userInfo: false },
    beforeSend: scrubErrorEvent,
  });
}
