import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | Listmarch" };

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">
        There is nothing at this address. The link may be old or have a typing mistake.
      </p>
      <Button asChild size="lg">
        <Link href="/">Go to the home page</Link>
      </Button>
    </main>
  );
}
