# @listmarch/web

The Next.js web app. See [Architecture](../../docs/03-architecture.md).

Run `pnpm dev` from the repo root, then open <http://localhost:3000>.

- `src/app/`: pages. The folder names become the URLs
- `src/components/ui/`: shadcn/ui components. They are copied into the repo, so we can edit them
- `src/app/globals.css`: Tailwind and the theme colours for light and dark mode

To add a shadcn/ui component, run this here:

```sh
pnpm dlx shadcn@latest add dialog
```

Imports starting with `@/` begin at `src/`.
