# Contributing

Thanks for helping improve Slovak API docs.

## Workflow

1. Fork the repository and create a branch from `main`.
2. Install dependencies from the repo root: `npm install`.
3. Run `npm run dev` and edit pages under [`apps/docs`](apps/docs).
4. Before opening a PR, run `npm run build` (runs `mint validate` — fails on MDX or config issues). If you touch `packages/sdk`, also run `npm run build:sdk` and `npm test -w @slovak-api/sdk`.
5. Optional: run `gitleaks detect --source .` to ensure no credentials were committed (see [SECURITY.md](SECURITY.md)).

## Documentation conventions

- Pages are MDX with YAML frontmatter (`title`, `description`, etc.).
- Follow existing structure: `rpo/` and `ruz/` for each API, plus shared snippets under `apps/docs/snippets/`.
- Prefer the Mintlify components and patterns described in Mintlify’s docs.
- Keep examples copy-paste friendly; use realistic but non-sensitive data.

## Dependency notes

The Mintlify CLI (`mint`) pulls in a large dev-dependency tree. `npm audit` may report issues in transitive packages used only for local preview and validation. We still bump `mint` when practical; remaining advisories often need upstream Mintlify releases.

## Questions

Open a [GitHub discussion or issue](https://github.com/adamschwarcz/slovak-api/issues) if something is unclear.
