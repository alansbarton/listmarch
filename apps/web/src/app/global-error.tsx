"use client";

import { ErrorMessage } from "@/components/ErrorMessage";

import "./globals.css";

/** Shown when the root layout itself breaks. It replaces the layout, so it needs its own html and body. */
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col antialiased">
        <title>Something went wrong | Listmarch</title>
        <ErrorMessage {...props} />
      </body>
    </html>
  );
}
