import { captureException, flush } from "@sentry/core";
import type { Instrumentation } from "next";

import { getDigest } from "./lib/error-reference";

const SEND_TIMEOUT_MS = 2_000;

/** Next.js runs this once when the server starts. */
export async function register(): Promise<void> {
  // Next.js can also run code in a smaller "edge" runtime, where this file would not work.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startServer } = await import("./start-server");
    startServer();
  }
}

/** Next.js calls this for every error it catches while building a page. It has already logged the error. */
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  captureException(error, {
    // The pattern, such as /lists/[id]. The real address can hold private IDs.
    tags: { route: context.routePath, reference: getDigest(error) },
  });
  await flush(SEND_TIMEOUT_MS);
};
