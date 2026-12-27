import { Suspense } from "react";

import { ApiStatus } from "@/components/ApiStatus";
import { Button } from "@/components/ui/button";

const features = [
  {
    title: "See problems as you go",
    description: "A live points total, and plain messages that say what to fix and where.",
  },
  {
    title: "Made for your phone",
    description: "Build or change a list at the table without fighting the menus.",
  },
  {
    title: "No account needed",
    description: "Your lists are saved on your own device.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-4 py-12 sm:px-6">
      <div className="flex flex-col items-start gap-4">
        <p className="text-lg font-semibold">Listmarch</p>
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">
          Build a legal army list in minutes
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">
          A fast, friendly list builder for tabletop miniature wargames. It is still being built, so
          you cannot make a list yet.
        </p>
        <Button asChild size="lg">
          <a href="https://github.com/alansbarton/listmarch">Follow progress on GitHub</a>
        </Button>
      </div>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="mb-4 text-xl font-semibold">
          What it will do
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title} className="rounded-lg border bg-card p-4 text-card-foreground">
              <h3 className="font-medium">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* The rest of the page is sent straight away, and the status follows when the API answers. */}
      <footer className="text-sm text-muted-foreground">
        <Suspense fallback={<p>Checking our server…</p>}>
          <ApiStatus />
        </Suspense>
      </footer>
    </main>
  );
}
