# ADR-0001: TypeScript monorepo with pnpm and Turborepo

- Status: accepted
- Date: 2026-12-25

## Context

The web app, the API and a later mobile app need the same validation schemas and rules engine. One person
maintains all of them, so a change to shared code should not mean publishing and updating packages.

## Decision

- All code lives in one repository and is written in strict TypeScript.
- pnpm workspaces link the packages, and Turborepo runs and caches tasks such as build and test.
- TypeScript is pinned to 6.0.x until `typescript-eslint` supports 7.

## Alternatives considered

- **Separate repositories:** clear boundaries, but shared code would need publishing and versioning.
- **npm workspaces:** nothing extra to install, but less strict about undeclared dependencies.
- **pnpm without Turborepo:** one tool fewer, but no caching or task ordering based on dependencies.

## Consequences

- One pull request can change shared code and everything that uses it.
- There is more tooling to set up and learn before the first feature.
- The TypeScript pin needs reviewing as linting support catches up.
