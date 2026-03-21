import { createEntitiesAdapter } from "./entities.js";
import type { Entities } from "./entities.js";
import type { RpoAdapterOptions } from "./internal/rpo/fetch.js";

export type SlovakAPIOptions = RpoAdapterOptions;

/** Client returned by {@link SlovakAPI}. */
export interface SlovakAPI {
  entities: Entities;
}

export function SlovakAPI(opts: SlovakAPIOptions = {}): SlovakAPI {
  return {
    entities: createEntitiesAdapter(opts),
  };
}
