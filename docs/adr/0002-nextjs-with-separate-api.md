# ADR-0002: Next.js web app with a separate Fastify API

- Status: accepted
- Date: 2026-12-25

## Context

Next.js can run server code itself, so the web app does not strictly need its own API. A mobile app is
planned, though, and learning backend TypeScript is one of the project's goals.

## Decision

- The web app uses Next.js with the App Router.
- A standalone Fastify API owns the business logic and is the only part that talks to the database.
- The two communicate over REST and JSON, versioned under `/api/v1`.

## Alternatives considered

- **Next.js only:** less to build and host, but the mobile app would depend on the website's server.
- **NestJS:** common in larger companies, but steeper to learn and heavy for a small project.
- **Express:** the best known, but older, with TypeScript support added on.

## Consequences

- Web and mobile use the same API, and each part can be scaled separately.
- There are two apps to deploy and monitor, and CORS to configure.
- The API contract needs care, because clients can be on an older version.
