import type { components } from "./internal/rpo/types.gen.js";
import type { SearchQuery } from "./internal/rpo/validate.js";

/** RPO `GET /search` query params (same names as the API). */
export type SearchParams = SearchQuery;

export type LegalEntitySummary = components["schemas"]["LegalEntitySummary"];

/** Full entity record from `entities.detail`. */
export type Entity = components["schemas"]["DetailResponse"];

export type SearchResult = {
  results: LegalEntitySummary[];
  license: string;
  /**
   * `true` when the API returned 500 results — the register may have truncated
   * with no explicit flag (see slovakapi.dev RPO docs).
   */
  meta: {
    mayBeTruncated: boolean;
  };
};
