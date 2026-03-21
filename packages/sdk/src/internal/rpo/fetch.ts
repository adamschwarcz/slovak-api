import type { components } from "./types.gen.js";
import type { SearchQuery } from "./validate.js";
import { validateSearchParams } from "./validate.js";
import { searchParamsToQueryString } from "./query.js";
import { normalizeEntityId } from "./id.js";
import { DEFAULT_RPO_BASE } from "./constants.js";
import { SlovakNotFoundError, SlovakRequestError } from "../../errors.js";

export type DetailOptions = {
  /** Maps to `showHistoricalData=true` (literal only). */
  history?: boolean;
  /** Maps to `showOrganizationUnits=true` (literal only). */
  units?: boolean;
};

export type RetryOptions = {
  /**
   * Extra attempts after the first (0 = default, no retries).
   * @default 0
   */
  maxRetries?: number;
  /** Return true to retry this HTTP status (body not yet consumed). @default 429 and 503 */
  retryOn?: (status: number) => boolean;
  /** Base delay in ms before first retry (exponential backoff). @default 300 */
  baseDelayMs?: number;
};

export type RpoAdapterOptions = {
  baseUrl?: string;
  fetch?: typeof fetch;
  defaultHeaders?: HeadersInit;
  timeout?: number;
  /** Optional retry for transient failures (429 / 503 by default). */
  retry?: RetryOptions;
  /** Called before each HTTP request. */
  onRequest?: (info: { url: string; method: string }) => void;
  /** Called after each HTTP response (including retries). */
  onResponse?: (info: { url: string; status: number; ok: boolean }) => void;
};

async function readBodyText(res: Response): Promise<string | undefined> {
  const t = await res.text();
  return t.length > 0 ? t : undefined;
}

function abortAny(signals: AbortSignal[]): AbortSignal {
  if (typeof AbortSignal.any === "function") {
    return AbortSignal.any(signals);
  }
  const merged = new AbortController();
  for (const s of signals) {
    if (s.aborted) {
      merged.abort(s.reason);
      return merged.signal;
    }
    s.addEventListener("abort", () => merged.abort(s.reason), { once: true });
  }
  return merged.signal;
}

function combineSignal(
  user: AbortSignal | undefined,
  timeoutMs: number | undefined,
): AbortSignal | undefined {
  if (timeoutMs == null || timeoutMs <= 0) return user;
  const timeoutCtrl = new AbortController();
  const timer = setTimeout(() => {
    const err = new Error("Timeout") as Error & { name: string };
    err.name = "AbortError";
    timeoutCtrl.abort(err);
  }, timeoutMs);
  timeoutCtrl.signal.addEventListener("abort", () => clearTimeout(timer));
  const ts = timeoutCtrl.signal;
  if (!user) return ts;
  return abortAny([user, ts]);
}

const defaultRetryOn = (status: number): boolean =>
  status === 429 || status === 503;

async function drainResponseBody(res: Response): Promise<void> {
  try {
    await res.arrayBuffer();
  } catch {
    /* ignore */
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export function createRpoAdapter(opts: RpoAdapterOptions = {}) {
  const base = opts.baseUrl ?? DEFAULT_RPO_BASE;
  const baseUrl = new URL(base.endsWith("/") ? base : `${base}/`);
  const fetchImpl = opts.fetch ?? globalThis.fetch;

  if (typeof fetchImpl !== "function") {
    throw new Error("@slovak-api/sdk: global fetch is not available (Node 18+ or pass fetch).");
  }

  const maxRetries = opts.retry?.maxRetries ?? 0;
  const maxAttempts = 1 + Math.max(0, maxRetries);
  const retryOn = opts.retry?.retryOn ?? defaultRetryOn;
  const baseDelayMs = opts.retry?.baseDelayMs ?? 300;

  async function request(
    path: string,
    init: RequestInit & { timeout?: number },
  ): Promise<Response> {
    const url = new URL(path.replace(/^\//, ""), baseUrl);
    const href = url.href;
    const method = init.method ?? "GET";
    const signal = combineSignal(init.signal ?? undefined, init.timeout ?? opts.timeout);
    const { timeout: _t, ...rest } = init;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      opts.onRequest?.({ url: href, method });
      const res = await fetchImpl(href, {
        ...rest,
        method,
        signal: signal ?? rest.signal,
        headers: mergeHeaders(opts.defaultHeaders, rest.headers),
      });
      opts.onResponse?.({ url: href, status: res.status, ok: res.ok });

      if (res.ok) return res;
      if (res.status === 404) return res;
      const last = attempt >= maxAttempts - 1;
      if (!last && retryOn(res.status)) {
        await drainResponseBody(res);
        const jitter = Math.floor(Math.random() * 100);
        await sleep(baseDelayMs * 2 ** attempt + jitter);
        continue;
      }
      return res;
    }

    throw new Error("@slovak-api/sdk: unreachable retry loop");
  }

  return {
    async search(
      params: SearchQuery,
      req?: { signal?: AbortSignal; timeout?: number },
    ): Promise<components["schemas"]["SearchResponse"]> {
      validateSearchParams(params);
      const qs = searchParamsToQueryString(params);
      const path = qs ? `search?${qs}` : "search";
      const res = await request(path, {
        method: "GET",
        signal: req?.signal,
        timeout: req?.timeout,
      });
      if (!res.ok) {
        const body = await readBodyText(res);
        throw new SlovakRequestError(
          `RPO search failed (${res.status})`,
          res.status,
          { body, source: "rpo" },
        );
      }
      return (await res.json()) as components["schemas"]["SearchResponse"];
    },

    async detail(
      id: number | bigint | string,
      options: DetailOptions | undefined,
      req: { signal?: AbortSignal; timeout?: number } | undefined,
    ): Promise<components["schemas"]["DetailResponse"]> {
      const segment = normalizeEntityId(id);
      const sp = new URLSearchParams();
      if (options?.history === true) sp.set("showHistoricalData", "true");
      if (options?.units === true) sp.set("showOrganizationUnits", "true");
      const q = sp.toString();
      const path = q ? `entity/${segment}?${q}` : `entity/${segment}`;
      const res = await request(path, {
        method: "GET",
        signal: req?.signal,
        timeout: req?.timeout,
      });
      if (res.status === 404) {
        throw new SlovakNotFoundError("Entity not found", { source: "rpo" });
      }
      if (!res.ok) {
        const body = await readBodyText(res);
        throw new SlovakRequestError(
          `RPO entity detail failed (${res.status})`,
          res.status,
          { body, source: "rpo" },
        );
      }
      return (await res.json()) as components["schemas"]["DetailResponse"];
    },
  };
}

function mergeHeaders(
  a: HeadersInit | undefined,
  b: HeadersInit | undefined,
): HeadersInit | undefined {
  if (!a) return b;
  if (!b) return a;
  const out = new Headers(a);
  new Headers(b).forEach((v, k) => {
    out.set(k, v);
  });
  return out;
}
