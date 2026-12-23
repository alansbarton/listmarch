# ADR-0011: Invite-only accounts at first

- Status: accepted
- Date: 2026-12-23

## Context

Listmarch starts with about 20 people, mostly friends. ADR-0010 lets any signed-in user open a share
link, so who can create an account decides who can see shared lists.

## Decision

- Creating an account requires a valid invite. This applies to email and OAuth sign-up alike.
- Alan creates the invites. Each one works once, expires, and can be revoked.
- Guest mode stays open to everyone, with no account.

## Alternatives considered

- **Open sign-up:** simpler, but invites abuse and makes shared lists visible to anyone who registers.
- **A fixed list of allowed emails:** simple, but needs a change for every new person.

## Consequences

- Abuse, email volume and hosting costs stay small.
- The sign-up flow has an extra step to build and test.
- Opening sign-up later needs a new ADR, and ADR-0010 must be reviewed at the same time.
