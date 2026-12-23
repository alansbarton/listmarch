# Project brief — Listmarch

> Status: draft for planning · Owner: Alan · Last updated: 2026-12-23

## One-liner

A fast, friendly army list builder for tabletop miniature wargames. Build a legal list in minutes,
see points and rule problems as you go, and share it with a link.

## Why this exists

Existing builders (BattleScribe, New Recruit, official apps) are powerful but often:

- **Hard to learn.** Dense menus and deeply nested option trees, so new players get lost.
- **Slow to scan.** It's hard to see at a glance what's in the list, how many points are left, and
  what's wrong.
- **Weak on mobile.** Building or tweaking a list on a phone at the table is awkward.
- **Unclear about errors.** Validation messages don't always say what to fix or where.

Listmarch competes on **UX, not data volume**. Do fewer things, and make them feel effortless.

## Goals

1. **Portfolio:** show modern full-stack TypeScript skills: clean architecture, testing, CI/CD,
   documentation and a deployed product.
2. **Live product:** a live site for Alan and friends, about 20 people at first, designed so it can
   grow to more users and games. Growth is welcome but not required.
3. **Learning:** become fluent in TypeScript, React/Next.js, Node.js and Prisma.

## Target users

| Persona | Needs |
| --- | --- |
| New player | Guidance, plain-language errors, can't get lost |
| Regular / tournament player | Speed, keyboard shortcuts, duplicate-and-tweak lists, clean export |
| Hobbyist / collector | Track which models they own versus what a list needs (later) |

## MVP scope (Phase 1)

- Choose game system and faction
- Add, remove and reorder units; pick unit size and options
- Live points total with a "points remaining" bar
- Live validation: points limit, unit caps, unique units, required roles, with plain-language messages
  that point at the problem entry
- Save lists on the device, with no account needed (guest mode)
- Export to text for tournament submission
- Responsive, mobile-first, accessible (WCAG 2.2 AA target)

## Out of scope for MVP

- Accounts, saving lists to the server, and share links (Phase 2)
- Tournament management
- Collection tracking
- Native mobile app (planned for Phase 4; the PWA covers phones until then)
- Full rules reference or datasheet text (see 04-data-and-ip.md)
- Payments or paid tiers

## Success criteria

- Phase 1: a new user builds and exports a valid 2000-point list in under 5 minutes without help
- Phase 2: a signed-in user can also share it by link with another member in that time
- Lighthouse: 90+ on performance and accessibility; core flows covered by end-to-end tests
- CI green on every merge to `main`; deployed automatically
- The README and docs let another developer run the project locally in under 15 minutes

## Open questions

- [x] **Name.** Listmarch, chosen 2026-12-21. npm is free, and searches found no matching product, app
      or GitHub project. Check the domain and trademark registers before launch.
- [x] **Game data.** Our own format, plus private BattleScribe imports that stay on the user's
      device. See ADR-0006.
- [x] **Accounts.** Guest-first, with optional accounts from Phase 2, invite-only at first. See ADR-0007
      and ADR-0011.
- [x] **Monetisation.** Not planned, but not ruled out in the long term. It raises IP risk, so get
      advice first.
- [ ] **Hosting budget.** Free tiers to start, sized for about 20 people. Set the monthly ceiling
      before the Phase 1 deployment.
