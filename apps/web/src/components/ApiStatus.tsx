import { healthResponseSchema } from "@listmarch/shared";
import { connection } from "next/server";

import { loadConfig } from "@/config";
import { apiGet, ApiError } from "@/lib/api-client";

/** Asks the API whether it is running. This runs on the Next.js server, never in the browser. */
export async function ApiStatus() {
  // Wait for a visitor. Otherwise Next.js would check once during the build and show that answer forever.
  await connection();

  try {
    await apiGet(loadConfig().API_URL, "/health", healthResponseSchema);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;

    return (
      <p>
        <StatusDot className="bg-destructive" />
        Our server is not responding. Please try again in a few minutes.
        <span className="block text-xs break-all">Reference: {error.requestId}</span>
      </p>
    );
  }

  return (
    <p>
      <StatusDot className="bg-green-600 dark:bg-green-500" />
      Our server is running normally.
    </p>
  );
}

/** Decoration only. The text beside it says the same thing for people who cannot see the colour. */
function StatusDot({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`mr-2 inline-block size-2 rounded-full ${className}`} />
  );
}
