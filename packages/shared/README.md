# @listmarch/shared

Zod schemas, the types derived from them, and the rules engine. The web app and the API both use this
package. See [ADR-0004](../../docs/adr/0004-shared-schemas-and-rules-engine.md).

- `src/schemas/`: the shape of data that crosses a boundary
- `src/rules/`: game rules, as pure functions

```ts
import { calculateTotalPoints, recalculatePoints, rosterSchema } from "@listmarch/shared";

const roster = rosterSchema.parse(untrustedData);
const { entries, issues } = recalculatePoints(roster.entries, catalogue);
const total = calculateTotalPoints(entries);
```

Code here must run in browsers, Node.js and React Native, so it cannot use features found in only one of
them. Anything other packages need is exported from `src/index.ts`.

Run `pnpm test:watch` in this folder to rerun the tests as you edit.
