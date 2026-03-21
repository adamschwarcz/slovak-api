import { SlovakValidationError } from "../../errors.js";

const DIGITS = /^\d+$/;

/**
 * Normalise entity id for the path segment. API uses int64; we accept safe
 * integers, bigint, or digit strings to avoid precision loss.
 */
export function normalizeEntityId(id: number | bigint | string): string {
  if (typeof id === "bigint") {
    if (id < 0n) {
      throw new SlovakValidationError("Entity id must be non-negative.", ["id"], {
        source: "rpo",
      });
    }
    return id.toString();
  }
  if (typeof id === "string") {
    const t = id.trim();
    if (!DIGITS.test(t)) {
      throw new SlovakValidationError(
        "Entity id must be a non-negative integer string.",
        ["id"],
        { source: "rpo" },
      );
    }
    return t;
  }
  if (!Number.isFinite(id) || !Number.isInteger(id) || id < 0) {
    throw new SlovakValidationError("Entity id must be a non-negative integer.", ["id"], {
      source: "rpo",
    });
  }
  if (!Number.isSafeInteger(id)) {
    throw new SlovakValidationError(
      "Entity id is outside safe integer range — use bigint or a digit string.",
      ["id"],
      { source: "rpo" },
    );
  }
  return String(id);
}
