# Roadmap

> Each phase ends with something deployable and demo-able. Track work as GitHub Issues grouped into
> Milestones that match these phases. Update this file when plans change.

## Phase 0 — Foundations

Goal: an empty but professional repo where everything runs locally and CI is green.

- [ ] Confirm name; create the GitHub repo (public) with a README, LICENSE (MIT suggested) and
      `docs/` (these files)
- [ ] Monorepo: pnpm workspaces, Turborepo, base tsconfig, ESLint, Prettier, EditorConfig
- [ ] `packages/shared` with Zod and Vitest, plus the first rules-engine function and its tests
- [ ] `apps/api`: Fastify hello world, `/health`, env config validated with Zod, pino logging
- [ ] `docker-compose.yml` with Postgres; Prisma 7 schema and first migration (you run them)
- [ ] `apps/web`: Next.js + Tailwind + shadcn/ui shell with a home page that calls `/health`
- [ ] Error foundations (see 07): shared `AppError` and error shape, Fastify global error handler,
      request IDs, `/health` + `/health/ready`, Next.js error boundaries, Sentry on web and API,
      with a test error confirming that events arrive
- [ ] GitHub Actions: install → lint → typecheck → test → build on every PR
- [ ] Branch protection on `main`; PR template; issue templates
- [ ] ADR-0001 through ADR-0005 recording the stack decisions

**Portfolio value:** clean repo structure and CI badge from the first week.

## Phase 1 — MVP list builder

Goal: build, validate and save a list on the device with the sample game data. No account needed.

- [ ] Sample game data (original) + seed script
- [ ] Schema: factions, units and options belong to a data version, with stable keys
- [ ] API: game systems, factions, units (read-only)
- [ ] Rules engine: points, unit caps, unique units, required roles
- [ ] Builder UI: unit browser with search and role filters, roster panel, points bar, inline errors
- [ ] Guest mode: save, open and delete lists in browser storage
- [ ] Text export
- [ ] Playwright E2E: create list → add units → see error → fix → save
- [ ] Accessibility pass (keyboard, screen-reader labels, contrast)
- [ ] Error paths: friendly messages, a full or blocked browser storage never loses the open list,
      error-case tests for every route

## Phase 2 — Accounts, sharing, real data

- [ ] Auth (email + one OAuth provider); migrate guest lists into the account on sign-up
- [ ] API: rosters (CRUD) for signed-in users, with tests that one user cannot read or change another's
- [ ] A failed save to the server keeps the list locally and offers retry
- [ ] Share links with a server-rendered read-only page and an Open Graph preview image
- [ ] Duplicate list; list history
- [ ] `packages/data-import`: in-browser BattleScribe converter + import UI; on-device storage;
      snapshot saving for imported lists
- [ ] Import safety tests: oversized file, zip bomb, malformed XML, storage full, unsupported version
- [ ] Test that the API receives only the list snapshot, and Sentry and analytics receive no imported
      content
- [ ] Update a list to a newer data version, showing what changed first
- [ ] Rate limiting, audit of auth flows

## Phase 3 — Go live

- [ ] Staging + production environments; deploy pipeline from `main`
- [ ] Managed Postgres with backups (your setup); documented restore drill
- [ ] Uptime monitoring, scheduled synthetic Playwright checks against production, alert rules and
      channels, Sentry release tracking + post-deploy smoke test (see 07)
- [ ] `docs/runbook.md`; fire drill on staging to prove alerts reach you
- [ ] Basic privacy-friendly analytics
- [ ] PWA: installable, works offline for saved lists
- [ ] Privacy policy, terms, "unofficial" disclaimer, takedown contact
- [ ] Performance budget and Lighthouse checks in CI
- [ ] Review the publisher's current IP policy before launch; import can be switched off by config

## Phase 4 — Mobile app

- [ ] `apps/mobile` with Expo, reusing `packages/shared` and the API
- [ ] Builder flow optimised for touch; offline lists sync
- [ ] Store listings (TestFlight / Play internal testing first)

## Later / ideas

- Collection tracking ("what do I own vs. need")
- List comparison and diff ("what changed since the points update?")
- Tournament list submission
- Keyboard command palette for power users
- More game systems via data import
