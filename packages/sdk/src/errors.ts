/** Base error for the SDK (rarely thrown directly). */
export class SlovakError extends Error {
  readonly source?: "rpo";

  constructor(message: string, options?: ErrorOptions & { source?: "rpo" }) {
    super(message, options);
    this.name = "SlovakError";
    this.source = options?.source;
  }
}

/** Client-side validation failed before a network request. */
export class SlovakValidationError extends SlovakError {
  readonly fields: readonly string[];

  constructor(
    message: string,
    fields: readonly string[],
    options?: ErrorOptions & { source?: "rpo" },
  ) {
    super(message, options);
    this.name = "SlovakValidationError";
    this.fields = fields;
  }
}

/** RPO entity not found (`GET /entity/{id}` → 404). */
export class SlovakNotFoundError extends SlovakError {
  readonly status = 404;

  constructor(message = "Entity not found", options?: ErrorOptions & { source?: "rpo" }) {
    super(message, options);
    this.name = "SlovakNotFoundError";
  }
}

/** Non-2xx HTTP response (except 404 on detail, which uses SlovakNotFoundError). */
export class SlovakRequestError extends SlovakError {
  readonly status: number;
  readonly body?: string;

  constructor(
    message: string,
    status: number,
    options?: ErrorOptions & { body?: string; source?: "rpo" },
  ) {
    super(message, options);
    this.name = "SlovakRequestError";
    this.status = status;
    this.body = options?.body;
  }
}
