# Documentation (`apps/docs`)

Mintlify site for [Slovak API](https://slovakapi.dev) — community documentation for Slovak public APIs (RPO, RÚZ).

## Prerequisites

- **Node.js** 20.x or 22.x (LTS recommended)
- npm (ships with Node)

## Install and run locally

From the **repository root**:

```bash
npm install
npm run dev:docs
```

This runs `mint dev` on port **3001**. Open the URL shown in the terminal (typically `http://localhost:3001`).

You can also run from this directory after installing root dependencies:

```bash
npm run dev
```

## Validate

Strict validation (MDX, config, OpenAPI) — same check used in CI:

```bash
npm run build
```

Run from repo root: `npm run build` or `npm run build -w docs`.

## Mintlify CLI

The `mint` CLI is a dev dependency of this workspace. Global install is optional: [Mint CLI on npm](https://www.npmjs.com/package/mint).

## Deploy

If the repo is connected to [Mintlify](https://mintlify.com), pushes to the default branch usually deploy automatically via their GitHub app. Check your Mintlify dashboard for the exact setup.

## License

Documentation and code in this repository are licensed under the MIT License — see the [`LICENSE`](../../LICENSE) file in the repository root.
