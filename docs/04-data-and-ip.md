# Game data, domain model & IP

> Status: proposed · Not legal advice. Review the publisher's current IP policy yourself before launch.

## The IP problem (read this first)

Games Workshop's published Intellectual Property Guidelines say individuals must not create apps
based on its characters and settings except under licence, and that fan sites must not reproduce
rules or stats from official material. Community builders used to avoid bundling data by loading it
from the BSData project on GitHub. In November 2026 BSData removed its repositories after a Games
Workshop takedown notice, so Listmarch does not depend on any community repository.

Since Listmarch will be **public and live**, design to keep risk low from day one:

1. **System-agnostic engine.** Listmarch is "an army list builder for tabletop wargames", not a 40k
   app. Nothing in the code assumes one game.
2. **No GW content in the repo.** No rules text, datasheet stats, artwork, logos or faction art. The
   repo ships only **original sample data** (a made-up game/faction) for demos and tests.
3. **Real-game data stays with the user.** Users import files they already have. Files are converted
   and stored in their browser and are never sent to our servers. The converter drops rules text,
   ability descriptions and unit profiles. Listmarch does not host, link to, or help users find data
   files.
4. **Branding.** No trademarks in the product name, logo, domain or app-store listing. Mention
   supported games only descriptively ("imports BattleScribe files you already have") alongside an
   "unofficial, not endorsed" disclaimer.
5. **Non-commercial at first.** Monetisation increases risk; revisit with real advice if it ever
   comes up.
6. **Takedown plan.** Have a contact address and a documented process to remove data on request.

> Open question: do you want an alternative, openly licensed game to support officially for the demo?
> Some indie wargames publish free rules and may allow builders. Check each licence.

## Data strategy

| Phase | Approach |
| --- | --- |
| 1 (MVP) | Listmarch's own simple JSON format; original sample game. Lets us perfect the UX |
| 2 | `packages/data-import`: convert the user's BattleScribe files in the browser and store the result on their device |

There is no auto-sync from community repositories.

Keep Listmarch's internal format **simpler than BattleScribe's**. The converter absorbs the complexity,
so the rules engine and UI stay clean.

**Import safety.** Limit file size and unzipped size, disable external entities in the XML parser,
convert in a Web Worker (a background thread in the browser) so the page stays responsive, and
validate the result with Zod before saving it. A failed import leaves existing data unchanged and
names the file and the problem. Error reports carry an error code, never file contents.

**Saving and sharing lists built from imported data.** The saved list keeps a snapshot of what the
user picked: unit names, sizes, options and points. A share link shows only that snapshot. Opening the
list for editing on another device needs the same files imported there.

## Domain model (first draft)

```mermaid
erDiagram
  USER ||--o{ ROSTER : owns
  GAME_SYSTEM ||--o{ DATA_VERSION : "published as"
  DATA_VERSION ||--o{ FACTION : contains
  FACTION ||--o{ UNIT : has
  UNIT ||--o{ UNIT_OPTION : "sizes / wargear"
  ROSTER }o--o| FACTION : uses
  ROSTER ||--o{ ROSTER_ENTRY : contains
  ROSTER_ENTRY }o--|| UNIT : "is a"
  ROSTER_ENTRY ||--o{ ENTRY_SELECTION : "chosen options"
  ROSTER ||--o| SHARE_LINK : "shared via"
```

| Entity | Key fields | Notes |
| --- | --- | --- |
| GameSystem | id, name, slug | Generic, e.g. "Sample Skirmish" |
| DataVersion | id, gameSystemId, version, importedAt, source | Points change often. A published version is never edited; an update is a new version |
| Faction | id, dataVersionId, key, name | Belongs to one data version, so its units and options do too |
| Unit | id, factionId, key, name, role, isUnique, maxPerRoster | Role drives composition rules |
| UnitOption | id, unitId, key, kind (size / wargear / upgrade), label, points, constraints (JSON) | |
| Roster | id, userId, factionId, name, pointsLimit, timestamps | Server rosters always have an owner. Its faction identifies the data version |
| RosterEntry | id, rosterId, unitId, position | |
| EntrySelection | id, entryId, unitOptionId, quantity | |
| ShareLink | id, rosterId, slug, createdAt, revokedAt? | Read-only public view |

**Data versions.** Each version has its own copy of the factions, units and options, so a points update
never changes a saved list. `key` is a stable name, such as `river-guard`, that stays the same across
versions. When a newer version exists, the user can choose to update a list: units and options are
matched by `key`, and the user sees what changed before accepting. `key` is unique within its parent.

**Guest lists.** Guest lists are stored in the browser and never as server rows without an owner. When a
guest signs up, their lists are saved to the new account.

The game system, faction, unit and option tables hold only data Listmarch ships. Imported catalogues are
not in the database. A roster built from one has these differences:

| Field on `Roster` | Notes |
| --- | --- |
| `source` | `built_in` or `imported` |
| `factionId` | Null when `source` is `imported` |
| `importedSnapshot` (JSON) | Entries as picked: names, sizes, options, points. Null when `built_in` |
| `importedDataHash` | Fingerprint of the converted data, to tell whether this device has the same version |

### Rules the engine checks (MVP)

- Total points ≤ points limit
- Copies per unit ≤ `maxPerRoster` (1 for unique units)
- Required roles present (e.g. at least one Character)
- Selected options are valid for the unit
- Each issue carries `severity`, `code`, a plain-language `message`, and the `entryIds` it relates to,
  so the UI can highlight exactly what to fix

Rules are **data-driven where possible** (constraints in the data, not hardcoded per game). This keeps
the engine generic.
