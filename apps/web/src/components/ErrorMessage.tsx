"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { reportError } from "@/lib/report-error";

type ErrorMessageProps = {
  error: unknown;
  /** Tries to show the failed part again. Provided by Next.js. */
  retry: () => void;
};

/** What visitors see when something unexpected breaks. The real error is reported, never shown. */
export function ErrorMessage({ error, retry }: ErrorMessageProps) {
  useEffect(() => {
    reportError(error);
  }, [error]);

  const reference = getReference(error);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground">
        This is a problem on our side. Try again, and if it keeps happening, come back a little
        later.
      </p>
      <Button size="lg" onClick={retry}>
        Try again
      </Button>
      {reference !== undefined && (
        <p className="text-sm text-muted-foreground">Reference: {reference}</p>
      )}
    </main>
  );
}

/** Next.js adds a digest to errors from the server. The same digest is in the server's log. */
function getReference(error: unknown): string | undefined {
  return error instanceof Error && "digest" in error && typeof error.digest === "string"
    ? error.digest
    : undefined;
}
