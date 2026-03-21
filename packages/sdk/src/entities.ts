import type { SearchQuery } from "./internal/rpo/validate.js";
import type { DetailOptions, RpoAdapterOptions } from "./internal/rpo/fetch.js";
import { createRpoAdapter } from "./internal/rpo/fetch.js";
import type { Entity, SearchResult } from "./types.js";

export type EntityDetailOptions = {
  history?: boolean;
  units?: boolean;
};

export type EntityRequest = {
  signal?: AbortSignal;
  /** Overrides client default timeout for this call. */
  timeout?: number;
};

function createEntitiesSection(rpo: ReturnType<typeof createRpoAdapter>) {
  return {
    async search(
      params: SearchQuery,
      req?: EntityRequest,
    ): Promise<SearchResult> {
      const raw = await rpo.search(params, req);
      return {
        results: raw.results,
        license: raw.license,
        meta: {
          mayBeTruncated: raw.results.length >= 500,
        },
      };
    },

    async detail(
      id: number | bigint | string,
      options?: EntityDetailOptions,
      req?: EntityRequest,
    ): Promise<Entity> {
      const o: DetailOptions | undefined =
        options == null
          ? undefined
          : {
              history: options.history,
              units: options.units,
            };
      return rpo.detail(id, o, req);
    },
  };
}

export type Entities = ReturnType<typeof createEntitiesSection>;

export function createEntitiesAdapter(opts: RpoAdapterOptions): Entities {
  return createEntitiesSection(createRpoAdapter(opts));
}
