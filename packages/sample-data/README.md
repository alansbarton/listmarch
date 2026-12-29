# @listmarch/sample-data

Silt & Cinder, a small made-up game for demos and tests. Its names, points and rules are original. Never
add content from a real game here. See [Game data and IP](../../docs/04-data-and-ip.md).

- `src/catalogues/`: one JSON file per faction, in the
  [catalogue format](../../docs/04-data-and-ip.md#catalogue-format)
- `src/index.ts`: checks the files against the catalogue schema and exports the game

```ts
import { sampleGame } from "@listmarch/sample-data";

const names = sampleGame.catalogues.map((catalogue) => catalogue.name);
```

Lists are meant to be 1,000 to 2,000 points.

To add a faction, create its JSON file and add it to `catalogues` in `src/index.ts`. The tests then cover it.
Do not change a `key` once lists can be saved, because saved lists refer to it.
