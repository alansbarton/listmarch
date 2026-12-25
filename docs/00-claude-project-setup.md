# Claude Project setup — copy/paste sheet

Use this when creating the Project in Claude. Upload files 01–07 to the Project's knowledge.
Keep this file for yourself; it doesn't need to be uploaded.

---

## Project name

```
Listmarch — Army List Builder
```

(Name chosen 2026-12-21. See 01-project-brief.md, Open questions.)

---

## "What are you working on?" (project description)

```
Listmarch is a modern, user-friendly army list builder for tabletop miniature wargames, starting with
games like Warhammer 40,000. It's inspired by tools like New Recruit and BattleScribe but focuses on
a faster, clearer list-building experience. It's a TypeScript monorepo: a React/Next.js web app, a
Node.js (Fastify) API, PostgreSQL with Prisma, and a shared rules package, with a mobile app planned
later. It's a portfolio project for my resume and GitHub, and a live app for me and my friends (about
20 people at first), designed so it can grow. The code, docs and git history should look professional.
```

---

## Project instructions (custom instructions)

```
About me
- I'm Alan, a full-stack web developer. My background is plain PHP, JavaScript, HTML and CSS with no
  framework. I'm new to TypeScript, React frameworks and Node.js backends, and part of the goal is to
  learn them properly.
- I'll use this project as a portfolio piece while job hunting, so quality, clarity and good
  documentation matter as much as features.

How we work
- I do all the git work myself: commits, branches, pushes and PRs. Only run read-only git
  commands (status, diff, log). When a
  change is ready, suggest a Conventional Commit message (e.g. "feat(api): add roster endpoints").
- I manage the database myself: creating databases, running migrations, seeding, backups and
  production data. Give me the commands and explain what each one does. Don't run them against
  anything.
- Work in small, reviewable steps: one feature or concern per change, sized like a reasonable PR.
- Before writing code for a new feature, briefly confirm the approach, especially if it touches the
  data model, the API contract or the architecture.
- When you introduce a TypeScript, React, Node or Prisma concept I probably haven't used, explain it
  briefly the first time and compare it to PHP/plain JS where that helps.

Source of truth
- The docs in this project (brief, tech stack, architecture, data & IP, roadmap, conventions, error
  handling & monitoring) are the current plan. Follow them. If something we decide changes them, say so and give me the updated
  section so I can commit it. Major decisions get an ADR in docs/adr/.
- Check current versions and docs before recommending packages or APIs. The JS ecosystem moves fast
  and your training data may be out of date (for example: TypeScript 7, Prisma 8).

Code standards
- TypeScript strict mode everywhere. No `any` without a comment saying why.
- Validate everything that crosses a boundary (HTTP requests, env vars, imported data) with Zod.
  Schemas live in packages/shared, except each app's own env vars, which stay in that app.
- Keep game-rules logic in packages/shared as pure, tested functions. The UI and API call it; they
  don't reimplement it.
- Every feature comes with tests (Vitest; Playwright for key user flows) and doc updates.
- Accessibility and mobile-first layout are requirements, not polish.

Error handling and monitoring
- Comprehensive error handling is a core requirement: I want to know something broke before any user
  reports it. Follow 07-error-handling-and-monitoring.md.
- Every feature handles its failure cases: typed errors from packages/shared, the standard API error
  shape, friendly UI messages, and no lost user work.
- Unexpected errors are always reported to error tracking (Sentry) with a request ID. Never swallow
  an error silently (no empty catch blocks).
- When you build a feature, also cover its error-path tests and say what should be monitored or
  alerted on.

Data and IP
- Don't put Games Workshop rules text, artwork, logos or trademarks in the repo or the branding.
  Ship only original sample data. Game data for real systems is imported by users and stays on their
  device. Never host it or load it from community sources (see 04-data-and-ip.md and ADR-0006).
```

---

## Knowledge files to upload

| File | What it's for |
| --- | --- |
| 01-project-brief.md | Vision, users, goals, scope, open questions |
| 02-tech-stack.md | Chosen technologies, why, and the alternatives |
| 03-architecture.md | System design, repo layout, scaling path, environments |
| 04-data-and-ip.md | Domain model, game-data sourcing, IP risk |
| 05-roadmap.md | Phased plan from setup to mobile app |
| 06-conventions.md | Git workflow, code style, testing, docs, definition of done |
| 07-error-handling-and-monitoring.md | Error model, error handling at each layer, monitoring, alerts, runbook |

These are also meant to become the repo's `docs/` folder. Commit them in your first commit, so the
history starts with planning.

## Good first prompts in the Project

1. "Review the planning docs and list anything inconsistent, missing or risky before we start."
2. "Walk me through Phase 0 step by step. I'll run the commands and tell you what happens."
3. "Explain how a request flows from the roster builder UI to the database and back in our architecture."
