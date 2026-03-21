# Slovak API

Community-maintained documentation for Slovak public APIs — clearer models, API reference, and integration guidance than typical official sources.

**Live site:** [slovakapi.dev](https://slovakapi.dev)  
**Source:** [github.com/adamschwarcz/slovak-api](https://github.com/adamschwarcz/slovak-api)

This project is **not** affiliated with any Slovak government body. See the [welcome page](https://slovakapi.dev) for the full disclaimer.

## Repository layout

| Path           | Description                                                                 |
| -------------- | ----------------------------------------------------------------------------- |
| `apps/docs`    | [Mintlify](https://mintlify.com) documentation site (MDX, OpenAPI, `docs.json`) |
| `packages/sdk` | TypeScript SDK [`@slovak-api/sdk`](packages/sdk/README.md) (`SlovakAPI().entities…`) |

## SDK

```bash
npm install @slovak-api/sdk
```

```ts
import { SlovakAPI } from "@slovak-api/sdk";

const api = SlovakAPI();
await api.entities.search({ identifier: "31333565" });
```

See [packages/sdk/README.md](packages/sdk/README.md).

## Prerequisites

- Node.js **20** or **22** (LTS)

## Quick start

```bash
npm install
npm run dev
```

This starts the Mintlify dev server for `apps/docs` (default port **3001**).

Validate the docs (strict — used in CI):

```bash
npm run build
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md). We recommend running [gitleaks](https://github.com/gitleaks/gitleaks) before pushing if you work with secrets locally.

## License

[MIT](LICENSE)
