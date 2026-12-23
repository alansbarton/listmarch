# ADR-0006: Private, on-device BattleScribe imports

- Status: accepted; file types extended by ADR-0012
- Date: 2026-12-21

## Context

Listmarch planned to use BSData's community repositories for real-game data. On 12 November 2026 GitHub
passed BSData a takedown notice from Games Workshop, and BSData removed its repositories. Listmarch
still needs a way for players to build lists for the games they play, without publishing that data.

## Decision

- Users import BattleScribe files (`.gst`, `.cat` and their zipped forms) that they already have.
- Files are converted **in the browser** and stored **on that device** (IndexedDB). The files and the
  converted catalogue are never sent to the API, Sentry or analytics.
- The converter keeps names, points, sizes, options and list-building limits. It drops rules text,
  ability descriptions and unit profiles.
- Saved and shared lists send the API only a snapshot of what the user picked: unit names, sizes,
  options and points.
- Listmarch never hosts, links to, or helps users find data files.
- The only game data Listmarch ships is the original sample game.

## Alternatives considered

- **Original game plus a licensed indie game:** lower IP risk, but not the games most players want.
- **Original sample game only:** lowest risk, but little use to real players.
- **Private imports stored on the server:** works across devices, but Listmarch would hold copies of
  third-party data.

## Consequences

- The API cannot run the rules engine on lists built from imported data. It checks their shape and
  size only, and the browser is the only rules check.
- Users must import their files again on each device.
- With BSData gone, imported files may go out of date and new users may not have any.
- IP risk is reduced, not removed. Review the publisher's current policy, and consider legal advice,
  before launch.
