# `@slovak-api/sdk`

TypeScript client for [**Slovak API**](https://slovakapi.dev) — human-friendly access to Slovak public registers. **Legal entities (RPO)** are supported today; financial data (RÚZ) will appear under a separate resource on the same client in a future release.

## Install

```bash
npm install @slovak-api/sdk
```

Requires **Node 20+** (global `fetch`).

## Usage

```ts
import { SlovakAPI } from "@slovak-api/sdk";

const api = SlovakAPI();

const { results, license, meta } = await api.entities.search({
  identifier: "31333565",
});

const entity = await api.entities.detail(results[0]!.id!, {
  history: true,
  units: true,
});
```

### Truncation

Search returns at most **500** rows with **no API flag** if there are more matches. When `results.length === 500`, `meta.mayBeTruncated` is `true` — narrow your filters or use offline register dumps (see docs).

### Options

`SlovakAPI({ … })` accepts:

| Option       | Purpose                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------- |
| `baseUrl`    | RPO base (default `https://api.statistics.sk/rpo/v1`)                                       |
| `fetch`      | Custom `fetch` (tests, proxies)                                                             |
| `headers`    | Default headers (e.g. `User-Agent`)                                                         |
| `timeout`    | Default per-request timeout (ms)                                                            |
| `retry`      | `{ maxRetries?, retryOn?, baseDelayMs? }` — retries **429** / **503** when `maxRetries > 0` |
| `onRequest`  | `({ url, method })` before each HTTP call                                                   |
| `onResponse` | `({ url, status, ok })` after each response (including retries)                             |

Per request: `api.entities.search(params, { signal, timeout })`.

### Errors

Use `instanceof` for branching:

```ts
import {
  SlovakAPI,
  SlovakValidationError,
  SlovakNotFoundError,
  SlovakRequestError,
} from "@slovak-api/sdk";

const api = SlovakAPI();

try {
  await api.entities.detail(999999999999n);
} catch (e) {
  if (e instanceof SlovakNotFoundError) {
    /* 404 — no such entity id */
  } else if (e instanceof SlovakValidationError) {
    console.error(e.fields);
  } else if (e instanceof SlovakRequestError) {
    console.error(e.status, e.body);
  }
  throw e;
}
```

### Helpers

```ts
import { current, ico, active } from "@slovak-api/sdk/helpers";
```

## Regenerate types (contributors)

From `packages/sdk`:

```bash
npm run generate
```

Reads `../../apps/docs/rpo/openapi.json`.

## License

MIT (same as the repository root).
