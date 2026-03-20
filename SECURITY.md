# Security

## Reporting a vulnerability

If you believe you have found a **security vulnerability in this repository** (for example, leaked secrets, unsafe automation, or supply-chain issues in how we build docs), please report it responsibly:

- Open a **private security advisory** via [GitHub Security Advisories](https://github.com/adamschwarcz/slovak-api/security/advisories/new) for this repo, **or**
- Email the repository owner if you cannot use GitHub advisories.

Do not post exploit details in public issues before a fix is available.

## Scope

- **In scope:** this repo’s Markdown/MDX, scripts, CI configuration, and anything that could expose maintainers’ or users’ data.
- **Out of scope:** vulnerabilities in the third-party APIs documented here (e.g. `api.statistics.sk`) — report those to the data provider. This project only documents those services.

## Secrets

- Never commit API keys, tokens, or personal data. Use `.env` locally if needed and keep it gitignored.
- Run [gitleaks](https://github.com/gitleaks/gitleaks) locally if you often handle secrets:  
  `gitleaks detect --source .`  
  This repo includes [`.gitleaks.toml`](.gitleaks.toml) for known false positives (e.g. documentation placeholders).

## Dependencies

Run `npm audit` periodically. Many findings may sit in **dev-only** transitive dependencies of the Mintlify CLI; treat severity in context (local tooling vs production runtime). Prefer upgrading `mint` in [`apps/docs/package.json`](apps/docs/package.json) when new releases address advisories.
