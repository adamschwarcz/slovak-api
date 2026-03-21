import type { operations } from "./types.gen.js";
import { SlovakValidationError } from "../../errors.js";

export type SearchQuery = NonNullable<
  operations["searchEntities"]["parameters"]["query"]
>;

const DATE_KEYS = new Set<keyof SearchQuery>([
  "establishmentAfter",
  "establishmentBefore",
  "terminationAfter",
  "terminationBefore",
  "dbModificationDateAfter",
  "dbModificationDateBefore",
]);

const MINTEXT_KEYS = new Set<keyof SearchQuery>([
  "fullName",
  "legalForm",
  "legalStatus",
  "addressMunicipality",
  "addressStreet",
  "mainActivity",
  "esa2010",
  "sourceRegister",
  "stakeholderType",
  "stakeholderPersonGivenName",
  "stakeholderPersonFamilyName",
  "stakeholderCompanyName",
  "statutoryBodyType",
  "statutoryBodyGivenName",
  "statutoryBodyFamilyName",
  "statutoryBodyCompanyName",
  "orgUnitsFullName",
  "orgUnitsStakeholderPersonGivenName",
  "orgUnitsStakeholderPersonFamilyName",
  "orgUnitsStakeholderCompanyName",
]);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function hasMeaningfulFilter(params: SearchQuery): boolean {
  for (const [, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "boolean") return true;
    if (typeof v === "string" && v.trim() !== "") return true;
  }
  return false;
}

export function validateSearchParams(params: SearchQuery): void {
  if (!hasMeaningfulFilter(params)) {
    throw new SlovakValidationError(
      "Provide at least one search filter.",
      ["query"],
      { source: "rpo" },
    );
  }

  const fields: string[] = [];

  for (const [key, value] of Object.entries(params) as [
    keyof SearchQuery,
    SearchQuery[keyof SearchQuery],
  ][]) {
    if (value === undefined || value === null) continue;
    if (typeof value === "string") {
      const t = value.trim();
      if (MINTEXT_KEYS.has(key) && t.length > 0 && t.length < 3) {
        fields.push(String(key));
      }
      if (DATE_KEYS.has(key) && t.length > 0 && !DATE_RE.test(t)) {
        fields.push(String(key));
      }
    }
  }

  if (fields.length > 0) {
    throw new SlovakValidationError(
      "Invalid filter values (fulltext requires ≥3 characters; dates must be YYYY-MM-DD).",
      fields,
      { source: "rpo" },
    );
  }
}
