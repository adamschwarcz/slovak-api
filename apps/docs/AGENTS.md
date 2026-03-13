# Documentation project instructions

## About this project

- Documentation site for Slovak public APIs, built on [Mintlify](https://mintlify.com)
- Pages are MDX files with YAML frontmatter
- Configuration lives in `docs.json`
- Run `mint dev` to preview locally

## Structure: one section = one API

**Documentation tab** — guides, data model, examples, exports, pitfalls per API.

**API reference tab** — OpenAPI-generated endpoints + response-behavior per API.

Each API has:
- **Documentation**: index, overview, quickstart, guides, data-model, examples, exports, pitfalls
- **API reference**: OpenAPI spec (Search, Detail, etc.) + response-behavior

## Adding a new API (e.g. RUZ)

1. Create `apis/<api-id>/` directory (e.g. `apis/ruz/`)
2. Add OpenAPI spec at `apis/<api-id>/openapi.json`
3. Add group to **Documentation** tab in `docs.json`
4. Add group to **API reference** tab with `openapi` and response-behavior page
5. Add index card to `index.mdx`

## Style

- Active voice, second person ("you")
- Sentence case for headings
- Code formatting for parameters, endpoints, file names
