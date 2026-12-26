# Listmarch

[![CI](https://github.com/alansbarton/listmarch/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/alansbarton/listmarch/actions/workflows/ci.yml)

A fast, friendly army list builder for tabletop miniature wargames. Build a legal list in minutes, see
points and rule problems as you go, and share it with a link.

> **Status: early development.** Planning is finished and the foundations are being built. You can
> run the skeleton, but not build a list yet. See the [roadmap](docs/05-roadmap.md).

## What it will do

- Show a live points total and plain-language messages that say what to fix and where
- Work well on a phone, with a keyboard and with a screen reader
- Save lists on your device, with no account needed
- Later: optional accounts, private share links and a mobile app

Listmarch is not tied to one game. This repository contains only original sample data.

## Tech stack

| Part | Technology |
| --- | --- |
| Language | TypeScript (strict) |
| Monorepo | pnpm workspaces, Turborepo |
| Web app | Next.js, React, Tailwind CSS, shadcn/ui |
| API | Fastify, Zod |
| Database | PostgreSQL, Prisma |
| Testing | Vitest, Playwright |
| Monitoring | Sentry |

The rules engine is a shared package of pure functions. The web app uses it for instant feedback, and the
API uses the same code to check lists saved to an account. See the
[architecture](docs/03-architecture.md).

## Development

You need [Node.js](https://nodejs.org) 24 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev
```

The web app is then at <http://localhost:3000> and the API at <http://127.0.0.1:3001/health>.

Before committing, run `pnpm check`. It runs the formatting, lint, type, test and build checks. The other commands are in
[package.json](package.json).

## Documentation

- [Project brief](docs/01-project-brief.md)
- [Tech stack](docs/02-tech-stack.md)
- [Architecture](docs/03-architecture.md)
- [Data model and IP](docs/04-data-and-ip.md)
- [Roadmap](docs/05-roadmap.md)
- [Conventions](docs/06-conventions.md)
- [Error handling and monitoring](docs/07-error-handling-and-monitoring.md)
- [Architecture decision records](docs/adr/)

## Licence

[MIT](LICENSE)
