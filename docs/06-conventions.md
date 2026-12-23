# Conventions & workflow

## Roles

- **Alan:** owns git (commits, branches, pushes, PRs, releases) and all database operations (local,
  staging, production: migrations, seeds, backups).
- **Claude:** proposes approaches, writes code and docs in small reviewable chunks, explains new
  concepts, and suggests commit messages and DB commands for Alan to run.

## Git workflow

- `main` is always deployable and protected: changes go through PRs, and CI must pass.
- Branches: `feat/roster-builder`, `fix/points-rounding`, `docs/architecture`, `chore/deps`
- **Conventional Commits**, e.g.:
  - `feat(api): add roster CRUD endpoints`
  - `fix(shared): count unique units across entries`
  - `docs: add ADR-0003 choose Prisma`
  - `chore(deps): bump fastify to 5.x`
- Small PRs (under ~400 changed lines) with a description: what, why, how to test, screenshots for UI
- Squash-merge to keep `main` history readable
- Tag releases (`v0.1.0`) and keep `CHANGELOG.md` updated

## Documentation

- `README.md`: what it is, screenshot/GIF, live link, tech stack, quick start, scripts, links to docs
- `docs/`: brief, tech stack, architecture, data & IP, roadmap, conventions, error handling & monitoring
- `docs/adr/NNNN-title.md`: one per significant decision (context → decision → consequences)
- Code comments explain **why**, not what. TSDoc on exported functions in `packages/shared`.
- API docs generated from schemas (OpenAPI at `/docs`)
- Each package has a short README

### ADR template

```markdown
# ADR-NNNN: Title

- Status: proposed | accepted | superseded by ADR-XXXX
- Date: YYYY-MM-DD

## Context
What problem or choice are we facing?

## Decision
What we chose.

## Alternatives considered
What else, and why not.

## Consequences
What this makes easier or harder.
```

## Code style

- TypeScript `strict`, `noUncheckedIndexedAccess`; no `any` without a justifying comment
- Prettier formats; ESLint catches problems. Both run in CI and on save in VS Code.
- Naming: `camelCase` variables/functions, `PascalCase` types/components, `kebab-case` files except
  React components (`RosterPanel.tsx`)
- API: feature modules (`routes` / `service` / `repository`); no Prisma calls outside repositories
- Frontend: server components by default; client components only where there's interactivity
- Env vars validated at startup; the app refuses to start with bad config

## Testing

| Type | Tool | What |
| --- | --- | --- |
| Unit | Vitest | Rules engine, utilities. Aim for full coverage of `packages/shared` |
| API | Vitest + Fastify `inject` | Each route: happy path, validation error, not found, auth |
| E2E | Playwright | Critical user journeys only |

## Database rules

- Schema changes only through Prisma migrations, committed with the code that needs them
- Never edit a migration that has already run anywhere shared; make a new one
- Seeds are idempotent and use only original sample data
- Destructive migrations (drop/rename) get a note in the PR and a backup step

## Definition of done

- [ ] Code + tests written, CI green
- [ ] Docs/ADR updated if behaviour or decisions changed
- [ ] Accessible (keyboard + labels) and works at mobile width
- [ ] Failure cases handled and tested; unexpected errors reach Sentry; no empty `catch` blocks
- [ ] No secrets, no GW content
- [ ] Commit message suggested; Alan has reviewed and committed
