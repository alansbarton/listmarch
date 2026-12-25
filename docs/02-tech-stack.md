# Tech stack

> Status: accepted 2026-12-25, except auth, which is decided in Phase 2, and hosting. See ADR-0001 to
> ADR-0005.
> Versions checked 2026-12-23. Re-check before installing.

## Summary

| Layer | Choice | Why |
| --- | --- | --- |
| Language | **TypeScript** (strict) everywhere | One language front to back; most in-demand JS skill |
| Monorepo | **pnpm workspaces + Turborepo** | Share code between web, API and mobile; fast cached builds |
| Web app | **Next.js (App Router) + React** | Most-requested React framework in job listings; server rendering for fast public pages and SEO |
| Styling / UI | **Tailwind CSS + shadcn/ui** (Radix primitives) | Fast, consistent, accessible components you own |
| Client data | **TanStack Query** | Caching, retries and optimistic updates for API calls |
| API | **Fastify** (Node.js) | Fast, typed, plugin-based; lighter to learn than NestJS |
| Validation | **Zod** in `packages/shared` | One schema validates the API and types the frontend |
| Database | **PostgreSQL** | Industry standard, scales well, managed options everywhere |
| ORM | **Prisma 7** | Readable schema file, migrations, typed queries |
| Auth | **Better Auth** (or Auth.js) | Open-source, self-hosted, works with Postgres/Prisma, no per-user fees. Decide in Phase 2 |
| Tests | **Vitest** (unit/API), **Playwright** (E2E) | Modern, fast, the TS default |
| Lint/format | **ESLint (typescript-eslint) + Prettier** | Standard |
| CI/CD | **GitHub Actions** | Visible on GitHub, free for public repos |
| Error tracking | **Sentry** (web, API, later mobile) | Errors, traces and release tracking in one place; see 07 |
| Uptime / synthetic | Uptime monitor + scheduled Playwright checks | Know the site or a core flow is broken before users do |
| Mobile (later) | **Expo / React Native** | Reuses TypeScript, React skills and `packages/shared` |

## Decisions with trade-offs

### Separate API rather than Next.js-only

Next.js can do server logic itself, but a **standalone API**:

- Is needed anyway once there's a mobile app
- Scales independently of the website
- Shows backend skills clearly on a resume, which you specifically want to learn in TypeScript

### Fastify vs NestJS vs Express

- **Fastify (recommended):** modern, fast, small surface area; you learn Node/TS fundamentals
  rather than framework magic.
- **NestJS:** very common in enterprise job listings, with strong structure (modules, dependency
  injection, decorators). It's steeper to learn, and the structure can feel heavy for a small team.
  It's a good choice if job listings you're targeting mention it.
- **Express:** most widely known, but older, and its TypeScript support is bolted on.

### Prisma vs Drizzle

- **Prisma (recommended):** the schema file is easy to read coming from SQL/PHP, and the
  migrations tooling is mature.
- **Drizzle:** SQL-like TypeScript and very popular, but you need to be comfortable reading SQL in
  TS form. A fine alternative.

## Version notes (as of 2026-12-23)

- **TypeScript 7** (the new compiler) is out, but `typescript-eslint` currently supports
  only `<6.1`. **Pin TypeScript 6.0.x** until linting catches up.
- **Prisma:** **8.0 is now stable**, with breaking changes. npm's `latest` tag is 8.x for `prisma`
  but still 7.x for `@prisma/client`, so an unpinned install mixes versions. **Pin Prisma 7.x** (`prisma@7` / `@prisma/client@7`), which uses
  `prisma.config.ts` and the `@prisma/adapter-pg` driver adapter.
- Node.js **24 LTS** or newer. Node 22 reaches end of life on 2027-04-30.
- When following tutorials, check they match these major versions. Many online guides are older.

## Hosting (decide before the Phase 1 deployment)

| Piece | Options |
| --- | --- |
| Web | Vercel, Netlify, Cloudflare |
| API | Railway, Render, Fly.io, or a container on AWS/GCP |
| Postgres | Neon, Supabase, Railway, AWS RDS |
| Cache / jobs (when needed) | Redis (Upstash, Railway) |
| Errors / monitoring | Sentry; uptime check |

Check current free tiers and pricing when choosing; they change often.
