export { SlovakAPI, type SlovakAPIOptions } from "./client.js";
export type { RetryOptions } from "./internal/rpo/fetch.js";
export type {
  SearchParams,
  SearchResult,
  Entity,
  LegalEntitySummary,
} from "./types.js";
export type { EntityDetailOptions, EntityRequest } from "./entities.js";
export {
  SlovakError,
  SlovakValidationError,
  SlovakNotFoundError,
  SlovakRequestError,
} from "./errors.js";
