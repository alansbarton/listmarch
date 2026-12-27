import { loadConfig } from "./config";
import { reportError } from "./lib/report-error";

/**
 * Next.js runs this once when the server starts.
 *
 * Next.js logs an error thrown here but keeps running, so a wrong setting has to stop the process itself.
 */
export function register(): void {
  try {
    loadConfig();
  } catch (error) {
    reportError(error);
    process.exit(1);
  }
}
