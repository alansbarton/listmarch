import { captureException } from "@sentry/core";

type ErrorTags = {
  /** The ID of the failed API request. The API's own report has the same one. */
  requestId?: string;
  /** The reference shown to the visitor. */
  reference?: string;
};

/** The one place unexpected errors are reported from, on the server and in the browser. */
export function reportError(error: unknown, tags: ErrorTags = {}): void {
  console.error(error);
  // Does nothing when error reporting is off.
  captureException(error, { tags });
}
