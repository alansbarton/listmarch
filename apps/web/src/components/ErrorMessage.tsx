"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { createReference, getDigest } from "@/lib/error-reference";
import { reportError } from "@/lib/report-error";

type ErrorMessageProps = {
  error: unknown;
  /** Tries to show the failed part again. Provided by Next.js. */
  retry: () => void;
};

/** What visitors see when something unexpected breaks. The real error is reported, never shown. */
export function ErrorMessage({ error, retry }: ErrorMessageProps) {
  const digest = getDigest(error);
  // Set once, so the reference stays the same while this message is on screen.
  const [reference] = useState(() => digest ?? createReference());

  useEffect(() => {
    // An error with a digest came from the server, which has already reported it in more detail.
    if (digest === undefined) reportError(error, { reference });
  }, [error, digest, reference]);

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
      <p className="text-sm text-muted-foreground">Reference: {reference}</p>
    </main>
  );
}
