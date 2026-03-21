# Changelog

## 0.2.2

- Removed **`entities.searchByIco`** and the **`ico`** search-param alias — use **`search({ identifier: "…" })`** only (ergonomic shortcuts may return in a later release).

## 0.2.1

- Renamed **`entities.byIco`** → **`entities.searchByIco`** (clearer that it runs a search).

## 0.2.0

### Breaking

- Renamed errors for consistency with `SlovakAPI`: `SkError` → `SlovakError`, `SkValidationError` → `SlovakValidationError`, `SkNotFoundError` → `SlovakNotFoundError`, `SkRequestError` → `SlovakRequestError`.

### Added

- **`entities.searchByIco(ico)`** — shorthand for search by IČO (`identifier` query param).
- **`ico`** optional field on search params — alias for `identifier` (same query string).
- **Retries** — optional `retry: { maxRetries?, retryOn?, baseDelayMs? }` on `SlovakAPI()` (default: no retries; retries **429** and **503** when enabled).
- **Hooks** — optional `onRequest` / `onResponse` for debugging and observability.

## 0.1.0

- Initial release: `SlovakAPI().entities.search` / `detail`, OpenAPI-derived types, helpers entry.
