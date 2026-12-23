# ADR-0010: Share links require sign-in

- Status: accepted
- Date: 2026-12-23

## Context

Alan wants to share lists privately with friends. A list built from imported data contains real unit
names and points, so publishing it openly would add to the IP risk described in ADR-0006.

## Decision

- Opening a share link requires signing in. Any signed-in user with the link can view the list.
- A share link has a long random slug, and its owner can revoke it.
- Listmarch has no public gallery, search or feed of lists.
- Link previews are generic and never show list content.

## Alternatives considered

- **Unlisted links, no sign-in:** easier for friends, but anyone who gets the link can open it.
- **Sharing with named users only:** tighter control, but more to build. It can be added later.
- **Public, indexed pages:** better for reach, but publishes third-party names and points.

## Consequences

- Friends need an account before they can view a shared list.
- A forwarded link works only for other members.
- Portfolio visitors cannot open shared lists. Guest mode and the sample game are the public demo.
- IP risk is reduced, not removed: the server still stores and shows the snapshot.
