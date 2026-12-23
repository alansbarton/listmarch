# ADR-0009: Deploy at the end of Phase 1

- Status: accepted
- Date: 2026-12-23

## Context

The roadmap put the first deployment in Phase 3, after accounts, sharing and imports. Listmarch is a
portfolio piece and an app for Alan and friends, about 20 people at first, so a live link is useful much
earlier.

## Decision

- Production goes live at the end of Phase 1, with the guest-mode builder and the sample game.
- Hosting starts on free tiers, with one API instance and one managed Postgres database.
- Backups, uptime alerts, error tracking and a short privacy notice are part of that first deployment.
- Staging, synthetic checks and full alerting stay in Phase 3.
- The scalability plan in 03-architecture.md stays, but each step waits for its trigger.

## Alternatives considered

- **Deploy in Phase 3 as planned:** less to operate early on, but no live link until most features exist.
- **Deploy in Phase 0:** finds hosting problems sooner, but there is nothing to show yet.

## Consequences

- There is something to show employers and friends after Phase 1.
- Phase 2 features go live as they are merged, so the IP and privacy work moves into Phase 2.
- Until staging exists, changes are checked locally and in CI only.
- Sentry can collect IP addresses and device details, so the live MVP does handle some personal data.
  This corrects the "no personal data" consequence in ADR-0007.
