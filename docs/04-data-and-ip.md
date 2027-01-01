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
   repo ships only **original sample data** for demos and tests: Silt & Cinder, a made-up game with two
   factions, in `packages/sample-data`.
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
so the rules engine and UI stay clean. It accepts the XML files and their JSON form.

**Import safety.** Limit file size, unzipped size, nesting depth and the number of converted items, disable external entities in the XML parser,
convert in a Web Worker (a background thread in the browser) so the page stays responsive, and
validate the result with Zod before saving it. A failed import leaves existing data unchanged and
names the file and the problem. Error reports carry an error code, never file contents.

**Saving and sharing lists built from imported data.** The saved list keeps a snapshot of what the
user picked: unit names, sizes, options and points. A share link shows only that snapshot. Opening the
list for editing on another device needs the same files imported there.

Shared lists are for friends, not for publishing. Opening a share link requires signing in, and accounts
are invite-only at first. Links are hard to guess and revocable, and link previews never show list
content. Listmarch has no public gallery of lists. See ADR-0010 and ADR-0011.

## Domain model

Game data is stored as one JSON document per faction, called a **catalogue**. Built-in and imported
catalogues use the same format. Users, lists, invites and share links are normal tables. See ADR-0012.

```mermaid
erDiagram
  GAME_SYSTEM ||--o{ DATA_VERSION : "published as"
  DATA_VERSION ||--o{ CATALOGUE : contains
  USER ||--o{ ROSTER : owns
  USER |o--o{ INVITE : "signs up with"
  ROSTER }o--o| CATALOGUE : "built from"
  ROSTER ||--o{ SHARE_LINK : "shared via"
```

| Table | Key fields | Phase | Notes |
| --- | --- | --- | --- |
| GameSystem | id, key, name | 0 | Generic, e.g. "Silt & Cinder" |
| DataVersion | id, gameSystemId, version, publishedAt? | 0 | A published version is never edited; an update is a new version |
| Catalogue | id, dataVersionId, key, name, `content` (JSON) | 0 | One faction. `key` is unique within its data version |
| User | set by the auth library | 2 | Plus the library's own tables |
| Invite | id, codeHash, expiresAt, revokedAt?, usedAt?, usedById? | 2 | See ADR-0011 |
| Roster | id, userId, source, catalogueId?, importedDataHash?, name, pointsLimit, `content` (JSON), timestamps | 2 | Always has an owner |
| ShareLink | id, rosterId, slug, createdAt, revokedAt? | 2 | Read-only view for signed-in users with the link. The slug is long and random |

`Roster.source` is `built_in` or `imported`. An imported list has no `catalogueId`, because its catalogue
is not in the database. It has `importedDataHash` instead, a fingerprint that tells whether this device
has the same data.

### Catalogue format

The Zod schemas in `packages/shared` are the source of truth. The full intended shape is below.

**Phase 1 supports a part of it:** tags, army limits that count a tag, units, groups and choices, with
nested options. Everything else is refused with an error, never ignored, because skipping a rule could make
an illegal list look legal. That covers `resources`, `armyOptions`, `effects`, `costs`, `limits`, `hidden`,
`unchecked`, tags on choices, and groups directly inside groups.

Points are whole numbers, 0 or more. A missing `min` means 0 and a missing `max` means no limit.

```ts
type Catalogue = {
  formatVersion: 1;
  key: string;
  name: string;
  tags: { key: string; name: string }[];   // "Character", "Battleline"
  resources?: Resource[];                  // army budgets other than points
  armyOptions?: Group[];                   // choices for the whole army, e.g. a detachment
  armyLimits: Limit[];                     // e.g. at least 1 Character
  units: Unit[];
};

type Resource = { key: string; name: string; max?: number };
type Limit = { count: Count; min?: number; max?: number; effects?: Effect[] };
                                         // effects here change this limit

type Item = {
  key: string;
  name: string;
  points: number;
  costs?: Record<string, number>;          // resource key -> amount
  tags?: string[];
  groups?: Group[];                        // options, which can hold more options
  limits?: Limit[];                        // wider limits, e.g. one of this option per army
  hidden?: boolean;                        // an effect can make it available
  effects?: Effect[];
  unchecked?: ("points" | "limits")[];     // the converter could not translate a rule
};

type Unit = Item & { maxPerArmy?: number };              // 1 = unique
type Choice = Item & { min?: number; max?: number; default?: number };

type Group = {                             // "Unit size", "Weapon"
  key: string;
  name: string;
  min?: number;                            // min 1 and max 1 = pick exactly one
  max?: number;
  hidden?: boolean;
  choices: Choice[];
  groups?: Group[];
  effects?: Effect[];
};
```

**Effects** cover every conditional rule with one mechanism: *when a count reaches a number, change a
value*.

```ts
type Count = {
  of: "item" | "tag" | "resource";
  key: string;
  within: "self" | "parent" | "unit" | "army" | { ancestor: string };  // key of an item or group above
};

type Condition =
  | { count: Count; op: "atLeast" | "atMost" | "equal"; value: number }
  | { copyNumberAtLeast: number }          // this is the 3rd or later copy of the unit
  | { all: Condition[] }
  | { any: Condition[] };

type Effect = { when?: Condition; per?: Count } & (   // per = apply once for each one counted
  | { change: "points" | "min" | "max"; op: "set" | "add" | "multiply"; value: number }
  | { change: "cost"; resource: string; op: "set" | "add" | "multiply"; value: number }
  | { change: "hidden"; value: boolean }
  | { change: "tag"; op: "add" | "remove"; tag: string }
  | { change: "invalid" }                  // this combination is not allowed
);
```

Examples: "10 models cost 180 points instead of 90" is a `points` effect counting models within the unit.
"From the third copy, each costs 10 more" is a `points` effect with `copyNumberAtLeast: 3`.

- Effects apply in order. Conditions that depend on each other must not loop, so the engine works out
  tags first, then visibility, then limits, points and costs.
- Copy number follows the order of units in the list, so reordering can move an extra cost from one unit
  to another. The list total stays the same if every copy has the same options.
- `invalid` carries no text. The engine writes the message, so no imported rules text is kept.
- `min` and `max` on a unit's effects refer to its copies in the army.

### List content

Guest and account lists use the same shape. `rosterSchema` in `packages/shared` is the source of truth:

```ts
type Roster = {
  formatVersion: 1;
  name: string;
  pointsLimit: number;
  // The data the list was built from
  catalogue: { gameKey: string; version: string; key: string; name: string };
  armySelections?: Selection[];            // Phase 2, refused until then
  entries: { id: string; unitKey: string; name: string; points: number; selections: Selection[] }[];
};

type Selection = {
  groupKey: string;
  choiceKey: string;
  name: string;
  points: number;
  quantity: number;
  selections: Selection[];
};
```

The schema only checks that a list is well formed. A list that breaks the game's rules can still be saved,
so nobody loses unfinished work, and the rules engine reports what is wrong. Unknown fields are refused, as
in catalogues. Entry ids must differ, and an option appears once in its place, with a `quantity` of 1 or
more. Options that were not picked are left out.

Names and points are copied in when the list is saved, so a shared list displays without its catalogue.
An entry's `points` is its total. A selection's `points` is for its whole `quantity`, without the
selections inside it, and is already included in the entry's total. For built-in lists, the server
recalculates points instead of trusting the browser. Array order is the order of units in the list.

A nested selection's `quantity` is the total picked, so it is not multiplied by the quantity of the option
it is inside.

**Data versions.** Each version has its own catalogues, so a points update never changes a saved list.
`key` is a stable name, such as `river-guard`, that stays the same across versions. When a newer version
exists, the user can choose to update a list: units and options are matched by `key`, and the user sees
what changed before accepting. The same `key` always means the same item within a catalogue, even when
it appears in several places. Imported catalogues use the source file's IDs as keys.

**Guest lists.** Guest lists are stored in the browser and never as server rows without an owner. When a
guest signs up, their lists are saved to the new account.

### Rules the engine checks

Phase 1:

- Total points ≤ points limit
- Copies per unit ≤ `maxPerArmy` (1 for unique units)
- Army limits (e.g. at least one Character)
- Selected options exist and respect each group's and choice's `min` and `max`, at every level

Phase 2, needed for imported data:

- Effects and resources

Each issue carries `severity`, `code`, a plain-language `message`, and the `entryIds` it relates to, so
the UI can highlight exactly what to fix. Rules live in the data, not in code written for one game.

A unit or option that is not in the catalogue stays in the list, keeps its saved points and is reported as
an error. Nothing disappears and the total is never wrong without a warning.

A limit that is not met yet, such as "at least 1 Leader", is an error from the start, even in an empty list,
because the list is not legal. It has its own `code`, so the builder can show it more gently than a limit
that is exceeded.

**Never guess "legal".** If a list uses anything marked `unchecked`, it shows "Not fully checked" instead
of "Legal", and says whether points or limits are affected. The engine does the same for effects it does
not support yet.

### What the import test showed

On 2026-12-23 we ran a throwaway converter over one full real-world data set, outside this repo: 46 files,
36 playable factions.

| Finding | Result |
| --- | --- |
| Entries whose list-building rules fit this format | 98.8% (6,489 of 6,571, counting shared units once per faction) |
| Same, without tag effects and `multiply` | 61% |
| Entries with conditional points | 31% |
| Entries where extra copies cost more | 18% |
| Deepest nesting | 9 levels |
| Largest converted faction | About 1.5 MB of JSON before compression |

This shows the format can *hold* the rules. It does not show that points come out right: that needs the
real engine and a comparison with known lists. The rules that did not fit were "any N of these
conditions" and rounding, plus one unrecognised scope and one rule that changes other entries. They
become `unchecked`.

Things the converter must handle:

- **Several files at once.** A faction can depend on shared library files and always needs the game system
  file. The import screen must accept a set of files and name any that are missing.
- **JSON as well as XML.** The test set was JSON with the same structure as the XML files, plus newer
  fields that the original format lacks. The XML forms have not been tested yet.
- **One play mode.** The files mix standard play with campaign play. Import standard play only at first.

> Open question for Phase 2: some limits depend on a "battle size" picked inside the data. Decide how that
> ties to the list's own `pointsLimit`, so the user does not set the same thing twice.
