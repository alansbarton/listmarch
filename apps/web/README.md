# @listmarch/web

The Next.js web app. See [Architecture](../../docs/03-architecture.md).

Run `pnpm dev` from the repo root, then open <http://localhost:3000>.

- `src/app/`: pages. The folder names become the URLs
- `src/config.ts`: environment variables, listed in [.env.example](.env.example)
- `src/lib/api-client.ts`: every call to the API goes through here
- `src/components/ui/`: shadcn/ui components. They are copied into the repo, so we can edit them
- `src/app/globals.css`: Tailwind and the theme colours for light and dark mode

To add a shadcn/ui component, run this here:

```sh
pnpm dlx shadcn@latest add dialog
```

When a call to the API fails, `apiGet` throws an `ApiError` with a message that is safe to show and a
reference ID. It has already reported the failure if it is one the user cannot fix.

Unexpected errors go to Sentry when `NEXT_PUBLIC_SENTRY_DSN` is set. To test it, set
`ENABLE_ERROR_TEST=true` in `.env.local` and open <http://localhost:3000/debug/error>.

Imports starting with `@/` begin at `src/`.
