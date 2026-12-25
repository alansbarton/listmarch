# ADR-0004: Shared Zod schemas and rules engine

- Status: accepted
- Date: 2026-12-25

## Context

The builder must show rule problems instantly, but the API cannot trust a result sent by a browser.
Writing the rules twice would let the two versions drift apart.

## Decision

- `packages/shared` holds the Zod schemas, the types derived from them and the rules engine.
- The rules engine is made of pure functions: the same input always gives the same result, with no
  network, database or interface code.
- The web app runs it on every change. From Phase 2, the API runs it again when saving a list built from
  built-in data.
- Data crossing a boundary is validated with these schemas.

## Alternatives considered

- **Rules only in the API:** one place to check, but every change would wait for the network, and imported
  data never reaches the API (ADR-0006).
- **Separate rules in each app:** no shared package, but double the work and a risk of different results.

## Consequences

- Rules are written and tested once, and can be tested without a browser or a database.
- The package must work in browsers, Node.js and later React Native, so it cannot use features found in
  only one of them.
- A rules change affects every app, so the package needs thorough tests.
