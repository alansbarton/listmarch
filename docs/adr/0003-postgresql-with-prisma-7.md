# ADR-0003: PostgreSQL with Prisma 7

- Status: accepted
- Date: 2026-12-25

## Context

Users, lists and share links are relational data, while catalogues and list contents are JSON documents
(ADR-0012). The database layer should be typed, and its migrations should be easy to review.

## Decision

- PostgreSQL is the only database.
- Prisma provides the schema, migrations and typed queries. Only repository files use it.
- `prisma` and `@prisma/client` are both pinned to 7.x. Prisma 8 is stable but has breaking changes, and
  on 2026-12-23 an unpinned install mixed the two major versions.

## Alternatives considered

- **Drizzle:** closer to SQL, but its schema and migrations are harder to read when new to TypeScript.
- **MySQL:** familiar from PHP, but PostgreSQL has stronger support for JSON columns.
- **Prisma 8:** avoids a later upgrade, but is new and has fewer guides.

## Consequences

- Relational data and JSON documents live in one database.
- Moving to Prisma 8 will be a separate piece of work.
- Local development needs a running PostgreSQL server.
