# ADR-0007: Guest-first, with accounts in Phase 2

- Status: accepted
- Date: 2026-12-21

## Context

The brief put accounts and share links in the MVP, while the roadmap put them in Phase 2. The roadmap
also had roster endpoints in Phase 1, before login existed, so anyone could have changed any list.

## Decision

- Phase 1 has no accounts. Lists are saved in the browser, and the API serves read-only game data.
- Phase 2 adds login, roster endpoints and share links together.
- Every roster on the server has an owner. Guest lists are saved to the account on sign-up.

## Alternatives considered

- **Accounts in the MVP:** closer to the finished product, but delays the first usable version.
- **Anonymous rosters on the server:** allows early sharing, but needs a separate way to prove
  ownership and invites abuse.

## Consequences

- The MVP is smaller and has no personal data to protect.
- Until Phase 2, lists stay on one device and are lost if the browser's storage is cleared. The UI must
  say so.
