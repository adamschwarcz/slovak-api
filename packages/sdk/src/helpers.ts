import type { components } from "./internal/rpo/types.gen.js";

type Timed = { validTo?: string | null };

/** Current entry in a timed list — the one with no `validTo`. */
export function current<T extends Timed>(entries: T[] | undefined): T | undefined {
  if (!entries?.length) return undefined;
  return entries.find((e) => e.validTo == null || e.validTo === "");
}

/** Current IČO string from identifiers, if present. */
export function ico(
  entity:
    | { identifiers?: components["schemas"]["TimedValueEntry"][] }
    | undefined,
): string | undefined {
  const v = current(entity?.identifiers)?.value;
  return typeof v === "string" ? v : undefined;
}

/** Whether the entity is still active (no termination date). */
export function active(entity: { termination?: string | null } | undefined): boolean {
  return entity?.termination == null;
}
