/**
 * The one place unexpected errors are reported from.
 *
 * It writes to the console for now. Sentry will be added here.
 */
export function reportError(error: unknown): void {
  console.error(error);
}
