import type { SearchQuery } from "./validate.js";

/** Serialize search params for `application/x-www-form-urlencoded` query string. */
export function searchParamsToQueryString(params: SearchQuery): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (typeof value === "boolean") {
      if (value) sp.set(key, "true");
      continue;
    }
    const s = String(value).trim();
    if (s.length === 0) continue;
    sp.set(key, s);
  }
  return sp.toString();
}
