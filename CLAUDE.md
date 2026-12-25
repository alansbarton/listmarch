# Listmarch

An army list builder for tabletop wargames. Planned as a TypeScript monorepo: Next.js web app, Fastify
API, PostgreSQL with Prisma, and a shared rules engine. **Status: Phase 0 in progress.**

## Working with Alan

- Alan is an experienced web developer (plain PHP, JavaScript, HTML, CSS) who is learning TypeScript,
  React and Node.js here. The first time a new concept comes up, explain it briefly and compare it to PHP
  or plain JavaScript where that helps.
- **Git:** read-only commands (`status`, `diff`, `log`) are fine. Alan does everything that changes the
  repo or its history: staging, commits, branches, pushes and PRs. When a change is ready, suggest a
  Conventional Commit message.
- **Database:** never run migrations, seeds or any other command against a database. Give Alan the command
  and say what it does.
- Work in small steps: one concern per change, sized like a reviewable PR (under about 400 lines).
- Agree the approach before starting a new feature, or changing the data model, API contract or
  architecture.

## Commands

Run from the repo root. Needs Node.js 24+ and pnpm.

| Command | What it does |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start every app in development mode |
| `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` | Run one task in every package |
| `pnpm format` | Format files with Prettier (Markdown is left alone) |
| `pnpm check` | Run every check. Do this before suggesting a commit |

Versions used by several packages go in the `catalog` in `pnpm-workspace.yaml`. New packages follow
`packages/config/README.md`.

## Rules

- **No real game content** in code, tests, docs or commits: no rules text, stats, points, unit names,
  artwork or logos. Use only the original sample game. Real data files stay outside this repo; never copy
  from them, link to them or say where to find them.
- TypeScript strict. No `any` without a comment saying why.
- Validate everything that crosses a boundary (requests, env vars, imported data) with Zod. Schemas live in
  `packages/shared`, except each app's own env vars, which stay in that app.
- Game rules live only in `packages/shared`, as pure, tested functions. The web app and API call them.
- Every feature includes tests, error-path tests and doc updates.
- Never swallow an error. Unexpected errors go to Sentry with a request ID, but never with imported data.
- Accessibility and mobile-first layout are requirements.
- Check current versions and docs before adding or upgrading a package. Respect the pins in
  `docs/02-tech-stack.md`.

## Docs

The docs are the current plan. Read the relevant one before starting work. If a decision changes one,
update it in the same change. Major decisions get an ADR in `docs/adr/`.

| Topic | File |
| --- | --- |
| Goals and scope | `docs/01-project-brief.md` |
| Technologies and version pins | `docs/02-tech-stack.md` |
| Structure, API design, environments | `docs/03-architecture.md` |
| Data model, catalogue format, IP rules | `docs/04-data-and-ip.md` |
| Phases and current tasks | `docs/05-roadmap.md` |
| Code style, testing, definition of done | `docs/06-conventions.md` |
| Errors, logging, monitoring | `docs/07-error-handling-and-monitoring.md` |
