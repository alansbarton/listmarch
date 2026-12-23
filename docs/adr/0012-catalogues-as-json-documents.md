# ADR-0012: Catalogues as JSON documents

- Status: accepted
- Date: 2026-12-23

## Context

ADR-0008 gave factions, units and options their own rows. Imported catalogues never reach the database
(ADR-0006), so they need a document format in the browser anyway. Real data also has options inside
options, and points and limits that change with the rest of the list. Flat option rows cannot hold that.

We tested the idea with a throwaway converter on one full real-world data set. See "What the import test
showed" in 04-data-and-ip.md.

## Decision

- Each faction is one JSON document, a **catalogue**, defined and validated by Zod in `packages/shared`.
  Built-in and imported catalogues use the same format.
- Built-in catalogues are stored in a `Catalogue` table with a JSON column. Each belongs to a data version.
- Options can be nested to any depth.
- Conditional rules use one general mechanism, **effects**, not a rule type for each case.
- Rules the converter cannot translate are marked `unchecked`, and the list shows "Not fully checked".
- List content is also a JSON document, with names and points copied in.
- Imports accept JSON files as well as the types listed in ADR-0006.

This replaces the separate rows in ADR-0008. Its other decisions stand: published versions are never
edited, keys are stable, and lists move to a newer version only when the user chooses to.

## Alternatives considered

- **Tables for units and options:** easy to query with SQL, but needs a second format for imports, and
  nested options are awkward to store and load.
- **A rule type for each case:** simpler at first, but the test found hundreds of combinations that all
  follow the same "when a count reaches a number" pattern.
- **Using the BattleScribe format directly:** no conversion, but the engine and UI would take on all of
  its complexity.

## Consequences

- One format and one rules engine for all data. The builder loads a faction in one request.
- The database cannot check what is inside a catalogue, so everything that writes one must validate it
  with Zod first.
- Searching units across factions with SQL is hard. No planned feature needs it.
- Changing the format needs a new `formatVersion` and a way to upgrade saved lists and imports.
- The effects engine is the hardest part of Phase 2 and needs thorough tests.
