# ADR-0008: Versioned game data

- Status: accepted; storage as separate rows replaced by ADR-0012
- Date: 2026-12-21

## Context

Points change often. The first data model recorded a version on each list, but units and options did not
belong to a version, so updating a unit's points would have changed every saved list.

## Decision

- Factions belong to a data version. Units and options belong to it through their faction.
- A published version is never edited. An update is a new version with its own rows.
- Factions, units and options have a stable `key`, used to match them between versions.
- Lists move to a newer version only when the user chooses to.

## Alternatives considered

- **Copy points onto each saved list:** protects totals, but not options or limits.
- **Valid-from and valid-to dates on each row:** saves space, but makes every query harder.

## Consequences

- Old lists keep working as they were built.
- Rows are repeated for each version. The built-in data is small, so this is acceptable.
- Versions that lists still use cannot be deleted.
