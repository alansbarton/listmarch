import { errorResponseSchema, type ErrorCode } from "@listmarch/shared";
import type { z } from "zod";

import { reportError } from "./report-error";

const TIMEOUT_MS = 5_000;

type ApiErrorOptions = {
  requestId: string;
  details?: Record<string, unknown> | undefined;
  cause?: unknown;
};

/** A failed API call. The message is always safe to show to users. */
export class ApiError extends Error {
  override readonly name = "ApiError";
  readonly code: ErrorCode | "UNREACHABLE" | "UNEXPECTED_RESPONSE";
  /** Finds the matching line in the API's log. */
  readonly requestId: string;
  readonly details: Record<string, unknown> | undefined;

  constructor(code: ApiError["code"], message: string, options: ApiErrorOptions) {
    super(message, { cause: options.cause });
    this.code = code;
    this.requestId = options.requestId;
    this.details = options.details;
  }
}

/**
 * Reads from the API and checks that the answer has the expected shape.
 *
 * Failures the user cannot fix are reported here, so callers only decide what to show.
 *
 * @throws ApiError for every kind of failure.
 */
export async function apiGet<T>(baseUrl: string, path: string, schema: z.ZodType<T>): Promise<T> {
  // Created here and not by the API, so there is still an ID when the API cannot be reached.
  const requestId = `web_${crypto.randomUUID()}`;

  let response: Response;
  let body: unknown;
  try {
    response = await fetch(new URL(path, baseUrl), {
      headers: { "x-request-id": requestId },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    body = parseJson(await response.text());
  } catch (cause) {
    throw reported(
      new ApiError("UNREACHABLE", "We could not reach the server. Please try again in a moment.", {
        requestId,
        cause,
      }),
    );
  }

  if (response.ok) {
    const result = schema.safeParse(body);
    if (result.success) return result.data;
    throw reported(unexpectedResponse(requestId, response.status, result.error));
  }

  const failure = errorResponseSchema.safeParse(body);
  if (!failure.success) {
    throw reported(unexpectedResponse(requestId, response.status, failure.error));
  }

  const { code, message, details } = failure.data.error;
  const error = new ApiError(code, message, { requestId: failure.data.error.requestId, details });
  throw response.status >= 500 ? reported(error) : error;
}

function unexpectedResponse(requestId: string, status: number, problem: unknown): ApiError {
  return new ApiError(
    "UNEXPECTED_RESPONSE",
    "Something went wrong on our side. Please try again in a moment.",
    { requestId, cause: new Error(`Unexpected API response (${status})`, { cause: problem }) },
  );
}

/** Returns undefined for text that is not JSON, which then fails the schema check like any wrong shape. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function reported(error: ApiError): ApiError {
  reportError(error, { requestId: error.requestId });
  return error;
}
