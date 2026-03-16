# Link style map and unification proposal

## 1. Current link inventory

### 1.1 Inline markdown links `[text](url)` (by link text style)

#### Sentence case (capitalized) — page/section-style references

| Link text | Target | Files |
|-----------|--------|--------|
| Data access | /ruz/getting-started/data-access | ruz/concepts/data-models.mdx |
| Codelists | /ruz/concepts/codelists, /rpo/concepts/codelists | ruz/concepts/data-models.mdx (×5), rpo/concepts/data-models.mdx (×2) |
| Data sources | /ruz/concepts/codelists#data-sources | ruz/concepts/data-models.mdx |
| Local copy | /ruz/getting-started/local-storage | ruz/concepts/data-models.mdx |
| Get report template | /ruz/.../get-report-template | ruz/concepts/data-models.mdx (×5), ruz/getting-started/data-access.mdx, get-financial-report.mdx |
| Get financial report | /ruz/.../get-financial-report | list-annual-reports, get-financial-statement, get-annual-report |
| Get financial statement | /ruz/.../get-financial-statement | list-financial-statements, get-financial-report |
| Get annual report | /ruz/.../get-annual-report | list-annual-reports |
| Get accounting unit | /ruz/.../get-accounting-unit | list-accounting-units |
| List financial reports | /ruz/.../list-financial-reports | count-financial-reports |
| List annual reports | /ruz/.../list-annual-reports | count-annual-reports |
| List financial statements | /ruz/.../list-financial-statements | count-financial-statements |
| List accounting units | /ruz/.../list-accounting-units | count-accounting-units |
| Pagination | /ruz/getting-started/pagination | list-accounting-units, list-annual-reports, list-financial-reports, list-financial-statements |
| Detail API response | /rpo/.../get-entity-detail | rpo/getting-started/local-storage.mdx (×2) |
| Search | /rpo/.../search-entities | rpo/getting-started/overview.mdx |
| Entity detail | /rpo/.../get-entity-detail | rpo/getting-started/overview.mdx |
| RPO API | /rpo/getting-started/overview | ruz/getting-started/overview.mdx |

#### Lower case — same concepts, different styling

| Link text | Target | Files |
|-----------|--------|--------|
| local storage | /rpo/getting-started/local-storage | rpo/api-reference/search-entities.mdx, rpo/getting-started/overview.mdx |
| data access | /ruz/getting-started/data-access | get-accounting-unit, get-financial-statement, get-financial-report, get-annual-report (Tips), ruz/getting-started/local-storage.mdx |
| codelist endpoints | /ruz/concepts/codelists | ruz/getting-started/overview.mdx |
| data models | /ruz/concepts/data-models | ruz/getting-started/data-access.mdx |
| identifier list | /ruz/.../list-accounting-units | ruz/getting-started/pagination.mdx (×2) |
| remaining counts | /ruz/.../count-accounting-units | ruz/getting-started/pagination.mdx |
| listing accounting units | /ruz/.../list-accounting-units | get-accounting-unit.mdx |
| list legal forms | /ruz/.../list-legal-forms | list-accounting-units.mdx |
| accounting unit | /ruz/.../get-accounting-unit | get-financial-statement, get-annual-report, list-ownership-types, list-municipalities, list-regions, list-organisation-sizes, list-legal-forms, list-districts, list-sk-nace, snippets/type-hierarchy.mdx |
| financial statement | /ruz/.../get-financial-statement | get-financial-report.mdx |

### 1.2 Card titles (all Sentence case already)

All `<Card title="…" href="…">` use Sentence case or Title case: e.g. "Pagination", "Data access", "Identifier lists", "Entity details", "Data models", "Codelists", "Getting started", "Search API reference", "Detail API reference", "Local storage", "Syncing data", "API Reference". No change needed for Cards.

---

## 2. Inconsistencies (same target, different link text style)

| Concept / target | Sentence case usage | Lower case usage |
|------------------|----------------------|------------------|
| Data access (page) | "Data access" in data-models.mdx | "data access" in 4× Tips + local-storage |
| Local storage (RPO) | — | "local storage" in 2 files |
| Local storage (RUZ) | "Local copy" in data-models.mdx | — |
| Codelists | "Codelists" in multiple files | "codelist endpoints" in overview.mdx |
| Data models | — | "data models" in data-access.mdx |
| Pagination | "Pagination" in list-* pages | — |
| Identifier list(s) | — | "identifier list" in pagination.mdx (×2) |
| Remaining counts | — | "remaining counts" in pagination.mdx |
| List/Get endpoints | "Get …", "List …" in many places | "listing accounting units", "list legal forms" |
| Entity types in prose | — | "accounting unit", "financial statement" (many codelist + entity-detail pages) |

---

## 3. Recommended pattern: **Sentence case for all link text**

**Rule:** Use **sentence case** for every link label that points to a doc page or API section. Match the target page title or the official endpoint/section name where possible.

**Why:**

1. **Consistency** — One rule everywhere: links look like proper references, not mid-sentence words.
2. **Matches UI** — Nav and page titles are already Sentence case ("Data access", "Pagination", "Codelists"); link text will match what users see in the sidebar.
3. **Common in technical docs** — Apple, Google, and many API docs use sentence case for link text.
4. **Clarity** — "See [Data access]" is clearly a link to a section; "see [data access]" can look like emphasis.

**Exception (optional):** If you ever want a link to read like a plain noun in the middle of a sentence (e.g. "from an [accounting unit]"), lowercase is defensible. For this codebase, **recommend Sentence case everywhere** including "Accounting unit" so the same concept is always styled the same and matches the "Get accounting unit" endpoint name.

---

## 4. Proposed changes (what to change first)

Apply in this order to avoid rework and keep diffs clear.

### Phase 1 — Same concept, same wording (no new text)

| Current link text | Change to | Files to update |
|-------------------|-----------|------------------|
| data access | Data access | get-accounting-unit.mdx, get-financial-statement.mdx, get-financial-report.mdx, get-annual-report.mdx (Tip), ruz/getting-started/local-storage.mdx |
| local storage | Local storage | rpo/api-reference/search-entities.mdx, rpo/getting-started/overview.mdx |
| codelist endpoints | Codelists | ruz/getting-started/overview.mdx |
| data models | Data models | ruz/getting-started/data-access.mdx |
| identifier list | Identifier list | ruz/getting-started/pagination.mdx (×2) |
| remaining counts | Remaining counts | ruz/getting-started/pagination.mdx |
| listing accounting units | List accounting units | get-accounting-unit.mdx |
| list legal forms | List legal forms | list-accounting-units.mdx |

### Phase 2 — Entity-type links (prose)

| Current link text | Change to | Files to update |
|-------------------|-----------|------------------|
| accounting unit | Accounting unit | get-financial-statement.mdx, get-annual-report.mdx, list-ownership-types.mdx, list-municipalities.mdx, list-regions.mdx, list-organisation-sizes.mdx, list-legal-forms.mdx, list-districts.mdx, list-sk-nace.mdx, snippets/type-hierarchy.mdx |
| financial statement | Financial statement | get-financial-report.mdx |

### Phase 3 — Optional: unify "Local copy" vs "Local storage"

- **Current:** RUZ data-models uses "Local copy" for /ruz/getting-started/local-storage; RPO uses "Local storage" for /rpo/getting-started/local-storage.
- **Options:** (A) Use "Local storage" for both. (B) Keep "Local copy" only where the paragraph explicitly talks about copying data. Recommendation: **(A) "Local storage"** for both so the link label matches the page/section name everywhere.

---

## 5. Summary

- **Total inline link edits:** ~25 occurrences across ~20 files (Phases 1 + 2). Phase 3 is 1 optional change.
- **Cards:** No changes; already Sentence case.
- **Best approach:** Unify on **sentence case for all link text**, apply Phase 1 → Phase 2 → (optional) Phase 3.

If you approve this approach, next step is to apply Phase 1 and Phase 2 (and optionally Phase 3) in the repo.
