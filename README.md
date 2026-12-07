# Refraction (placeholder name)

A personal tool that helps one person get LLM-built frontends much closer to careful human work.

**The eye exam.** The **Studio** asks "which is better, 1 or 2?" one design decision at a time, on your own content, and writes a **Prescription** (a Markdown prompt plus token files).

**The fitting.** The **Fitter** (a Claude Code plugin) makes Claude build from the Prescription, look at the rendered result, measure it against your picks, and repair it.

## Where to look

| File | Purpose |
|---|---|
| `PLAN.md` | The approved plan |
| `PROGRESS.md` | Where the project stands now |
| `DECISIONS.md` | Every decision and departure from the plan |
| `WAYPOINTS.md` | Saved states that the project can return to |
| `CLAUDE.md` | Standing rules and defined terms for every session |
| `docs/research/` | The research records behind the plan |
| `redteam/FINDINGS.md` | Adversarial review findings |

## Running the checks

From a fresh copy of the repository:

1. `npm ci` installs the exact dependency versions.
2. `npx playwright install chromium` downloads the Chromium build that the pinned Playwright version drives. Without it every browser test is skipped and `npm run e2e` fails.
3. `npm run check` runs the type check, lint, the boundary rule, the unit tests and the export validators.
4. `npm run e2e` builds the Studio page and runs the browser tests.

If the machine already holds another Chromium build, name it instead of step 2: `PW_CHROMIUM=/path/to/chrome npm run e2e`. A run with `PW_CHROMIUM` tests that build, not the pinned one; say so when you report it.
