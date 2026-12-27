/** Next.js adds a digest to errors from the server. Visitors see it, and the server's report has it too. */
export function getDigest(error: unknown): string | undefined {
  return error instanceof Error && "digest" in error && typeof error.digest === "string"
    ? error.digest
    : undefined;
}

/** Creates a short reference for an error that happened in the browser. */
export function createReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));

  return `web_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}
