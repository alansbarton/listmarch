import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { loadConfig } from "@/config";

import { BreakButton } from "./BreakButton";

export const metadata: Metadata = { title: "Test error reporting | Listmarch" };

type Props = { searchParams: Promise<{ on?: string | string[] }> };

/** Breaks on purpose, to check that error reports arrive. Only exists when ENABLE_ERROR_TEST is on. */
export default async function ErrorTestPage({ searchParams }: Props) {
  // Read the setting for each visit, not when the site is built.
  await connection();
  if (!loadConfig().ENABLE_ERROR_TEST) notFound();
  if ((await searchParams).on === "server") throw new Error("Test error from the web server");

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Test error reporting</h1>
      <BreakButton />
      {/* A plain link, so the browser asks the server for a whole new page. */}
      <a className="underline" href="?on=server">
        Break on the server
      </a>
    </main>
  );
}
