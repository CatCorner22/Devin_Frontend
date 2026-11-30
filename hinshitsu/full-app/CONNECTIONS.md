# CONNECTIONS — full app (Refraction at pull request 17)

An edge `A -->|label| B` means B depends on A. Before changing a node, write a `TRACE` entry (rule 7.6).

## Graph

```mermaid
graph LR
  CAT["packages/core/src/catalog"] -->|Steps, Options, craft rules, floors| ENG["packages/core/src/engine.ts and params.ts"]
  ENG -->|resolved parameters| TOK["packages/core/src/tokens.ts and color.ts"]
  TOK -->|CSS tokens| TPL["packages/core/src/templates"]
  TPL -->|Mockup HTML| STU["apps/studio/src"]
  ENG -->|project shape and Decisions| STU
  TOK -->|CSS tokens| EXP["packages/core/src/exporters"]
  TPL -->|page renderer| EXP
  CAT -->|craft rules and floors| EXP
  EXP -->|8 files or errors| STU
  STU -->|built page| E2E["apps/studio/e2e"]
  EXP -->|bundles| VAL["scripts/validate-exports.mjs"]
  KIT["packages/kit"] -->|page checks| E2E
  SCR["scripts and .github/workflows"] -->|checks that gate a commit| REC["PLAN.md, PROGRESS.md, DECISIONS.md, redteam/FINDINGS.md"]
  E2E -->|test counts| REC
```

## Edge list

| From | To | Label | Broken when |
|---|---|---|---|
| catalog | engine | Steps, Options, craft rules, floors | a Catalog record fails its Zod schema, or the engine reads a field no record has |
| engine | tokens | resolved parameters | a parameter the tokens read is missing or out of range |
| tokens | templates | CSS tokens | the template names a custom property the tokens do not emit |
| templates | Studio | Mockup HTML | the preview shows a page that differs from the exported page for the same project |
| engine | Studio | project shape and Decisions | a saved project fails to load, or loads with changed Decisions |
| tokens | exporters | CSS tokens | `tokens.json`, `tokens.css` or the shadcn theme disagree with the token map |
| templates | exporters | page renderer | `mockup.html` or `contact.html` fails `htmlProblems` |
| catalog | exporters | craft rules and floors | `PRESCRIPTION.md` omits a craft rule or floor the project uses |
| exporters | Studio | 8 files or errors | a download holds text that differs from the validated bundle |
| Studio | browser tests | built page | `npm run e2e` fails |
| exporters | validate-exports | bundles | the script accepts a corrupt file or rejects a sound bundle |
| kit | browser tests | page checks | `kit.e2e.ts` fails |
| scripts and CI | records | checks that gate a commit | a record states a check passed that did not run |
| browser tests | records | test counts | a count in `PROGRESS.md` differs from the run's output |

## Nodes outside the DELIVERABLE

| Node | Kind | Version or date checked |
|---|---|---|
| The stack in `CLAUDE.md` (TypeScript, React, Vite, Zustand, Zod, Vitest, Playwright, axe-core) | library | versions as pinned in `package-lock.json`; not re-checked in S2 |
| GitHub Actions | service | not checked in S2 |
