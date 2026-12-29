import { catalogueSchema } from "@listmarch/shared";

import cinderClans from "./catalogues/cinder-clans.json" with { type: "json" };
import riverCompact from "./catalogues/river-compact.json" with { type: "json" };

/** An original game for demos and tests. A mistake in its files throws as soon as this is imported. */
export const sampleGame = {
  key: "silt-and-cinder",
  name: "Silt & Cinder",
  catalogues: [catalogueSchema.parse(riverCompact), catalogueSchema.parse(cinderClans)],
};
