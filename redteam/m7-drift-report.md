# M7 gate: the drift and truth auditor's report, as written (session d527e407f7f643e0822ce02c241655ef, commit a46a881)

# Drift and truth audit: PR #18, commit a46a881

**Verdict: no BLOCKER. 4 MAJOR, 8 MINOR.** The exit test passes, the counts in the records are true, and no hard rule is broken. I changed nothing in the repository and pushed nothing; mutations ran in a scratch copy that I deleted.

## What I ran, and the counts

| Claim in the records | What I measured | Result |
|---|---|---|
| `npm run check` passes 2,588 unit tests | exit 0; 34 files, 2,588 passed | True |
| Exit test: 4 faithful, 24 planted, 3 command tests | `fitter.e2e.ts` after `npm run build:page`: 31 passed in 545 s | True |
| 829 browser tests in 29 files | Not rerun locally. CI on a46a881: 29 browser jobs, passed counts sum to 829 | True (from CI logs) |
| 3 + 3 + 12 + 4 + 2 planted defects, 12 marked as blockers | Counted in `plugin/fixtures/planted.ts` | True |

## Item 2: the planted defects and mutation proof

I ran each of the 24 defects and read the finding it produced. Each one fails for the reason its name gives (for example "text too faint" fails on axe `color-contrast`, "13 px radius" on `corner radius 13 px`).

I then broke the check 15 ways, one scratch copy each, and ran the whole exit test.

| Mutation | Tests that went red |
|---|---|
| `axeScan` always holds | 1 (faint text) |
| `referenceFit` always holds | 3 (all reference defects) |
| Reflow check not run | 5 (4 faithful, wide part) |
| Reflow run, but no resize to 320 px | 5 (4 faithful, wide part) |
| Every length token passed as a radius | 1 (13 px radius) |
| `blockers` always empty | 13 (12 floor defects, command test) |
| Reference-drawn values not added to tokens | 4 (all faithful) |
| Position comparison removed | 1 (page pushed down) |
| `focusIsVisible` not run | 5 |
| Prescription validation skipped | 1 |
| Earlier rounds not read | 1 (three-round stop) |
| Only 1280 px measured | **1 only** (the command test, on missing picture files) |
| Likeness always 0% | **0, survives** |
| Network blocking removed | **0, survives** |
| `leftOut` ignored | **0, survives** |

## Findings

**F1. MAJOR: no test proves that the build is measured at 375 and 768 px.**
With `FIT_WIDTHS = [1280]`, all 4 faithful and all 24 planted tests stay green. Only the command test fails, because it looks for picture files by name. Every planted defect shows at every width, so none needs a narrow width to be found.
The record should say: "The tests prove that pictures are written at three widths; no planted defect shows at one width only."

**F2. MAJOR: the block on network requests is claimed (D92 part 6, PR description, README) and no test covers it.**
Changing `route.abort()` to `route.continue()` in `open()` (`plugin/src/check.ts`) leaves 31 of 31 green. The command test covers only the refusal of a remote `--build` address.
The record should list this under "What this does not show", or a test should plant a remote request.

**F3. MAJOR: no Fitter test proves that the grade leaves out unset craft rules.**
Passing an empty `leftOut` to `withoutUnsetRules` leaves 31 of 31 green; the fixture pages have no number cells. PROGRESS says "The kit is now connected: the grade leaves out the craft rules a project does not set". Only a unit test in `packages/core/test/catalog.test.ts` covers the two functions, not the Fitter's use of them.
The behavior itself is right (see item 6). The record should say the Fitter's use is untested.

**F4. MAJOR: stale statements remain (item 9).**
- `PLAN.md` line 19: "the Fitter does not exist (M7)".
- `PLAN.md` line 36: Fitter "not built (M7)".
- `PLAN.md` line 121: "`plugin/` (the Fitter, later)".
- `PLAN.md` line 161: M7 "not started". PROGRESS says "built; the gate review has not run".
- `packages/kit/README.md` line 7: "The kit is not yet connected to anything… the Fitter does not run its checks". CLAUDE.md was updated; this file was not.
- `docs/reference/guarantees.md` line 584: "The Studio and the Fitter share the core". The new boundary rule forbids `plugin/src` from importing the core.
- Older drift, not from this PR: `PLAN.md` lines 35 and 70 still say the Prescription is "not built (M6)".

**F5. MINOR: the likeness figure cannot fail a test in the wrong direction.**
A likeness that always returns 0% passes everything. The faithful tests assert 0, and no flawed test asserts more than 0. My run shows the real figure works (0.02% to 26% on flawed builds).

**F6. MINOR: no test checks that a failed rule or warning is not reported as a blocker.**
The test asserts blockers only when `defect.blocker` is set. "No false blocker" is proven on the 4 faithful builds only.

**F7. MINOR: one planted defect raises a second, doubtful blocker.**
"Motion that never stops" (a spinning `h1`) also fails the floor `neuro-text-spacing`. The exit test does not look at other blockers on flawed builds, so this is unexamined.

**F8. MINOR: the reflow finding carries the wrong width label.**
The receipt says "375 px: div | the page is 700 px wide in a window of 320 px". The `at(width, …)` label in `measureWidth` uses the outer width, not 320. The planted part is also 700 px wide, so it does not single out the 320 px step; the faithful builds do that.

**F9. MINOR: the receipt's three parts are not three like headings.**
The plan and the README name "measured", "judged by the model" and "a person must still check". The printed receipt has four capital headings (MEASURED BY A PROGRAM, ANSWERED BY A PERSON, NOT MEASURED, A PERSON MUST STILL CHECK). "Judged by the model: nothing." is one sentence placed after the closing line. `fit-check.md` tells Claude to put its judgment "under this heading".

**F10. MINOR: "Grade: Meets floor" sits beside "8 floor(s) that only a person can check are still open" (item 4).**
The receipt never writes "accessible", "compliant", "WCAG" or "ADA"; I searched `plugin/` and two real receipts. It ends "It does not state that the page meets any standard". Hard rule 8 is not broken. The grade name (from the kit, before this PR) still reads as a claim that floors are met while 8 are open. A name such as "No measured floor fails" would not.

**F11. MINOR: rule record sources (item 5).**
Both records pass `ruleRecordSchema` and have plain text, a source, a grade and the review date 2026-12-01. Two weak points:
- `fit-axe` cites the axe-core `develop` branch page, not the pinned 4.14, with basis `builder` (meaning the builder's own judgment, not a page that was read).
- `fit-reference` cites only this project's own `PLAN.md`. The grade `expert-opinion` is honest, but the source is the tool's own plan.
- Hard rule 5 says such a record is "in the Catalog". These two are in `plugin/src/rules.ts`. D92 part 4 records this openly, so it is a recorded departure.

**F12. MINOR: the boundary rule's comment claims more than the rule gives (item 7).**
The rule says a fault in the Studio or the core "cannot bend a measurement". `plugin/scripts/fit-check.mjs` takes `leftOut`, the tokens and the validation from the core, so a core fault can change the grade. The rule covers `plugin/src` only.

## Items with no finding

**Item 3, plan section 4.5.**
| Plan item | State |
|---|---|
| Render at 375, 768, 1280 | Built (test gap: F1) |
| Token fit | Built and tested |
| Reference fit against `mockup.html` | Built and tested; also `contact.html` |
| Accessibility | Built: axe plus kit floors. Three keyboard walks not run (recorded) |
| Craft rules | Built; 3 planted defects |
| States | Partial: 3 state rules are measured, 3 are questions for a person, and no planted defect is a state fault |
| Three repair rounds | The counter is built and tested; the repair itself is instructions only (recorded) |
| Receipt with three parts | Built; see F9 |
| `/fit-build`, `/fit-repair` | Instructions only (recorded in PROGRESS and the PR) |

`/fit-suggest` in M12: supported. The milestone table (`PLAN.md` line 164) puts it in M12 and the M7 row names only build, check and repair. Section 4.5 is headed "(M7)" and lists it with no milestone, so that bullet should say "(M12)".

**Item 6, the grade.** Tested with one build holding number cells in unequal-width digits and a picture without a description.
| Project | `craft-tabular-numerals` | Blockers | Floors in the rule set |
|---|---|---|---|
| Sets equal-width digits | Fails, listed in failed rules | `fit-axe`, `craft-picture-alt` | 22 |
| Does not set them | Left out, no finding | `fit-axe`, `craft-picture-alt` | 22 |
| Either, with all 22 floor ids forced into `leftOut` | as above | unchanged | 22 kept |

**Item 7, boundaries.** `npm run boundaries` cruises `plugin/` (5 plugin files in the output). In scratch, `plugin/src` importing the core by path, the core by package name, the Studio, or `node:http` each gave the error `fitter-measures-only`. The core importing the plugin gave `core-stays-pure`.

**Item 8, CI.** CI finds test files with `scripts/e2e-files.mjs`, which lists `fitter.e2e.ts`. Its job passed in 539 s against a 25-minute limit. It is now the slowest browser file.

**Item 10.** Beyond F1 to F3, the records do not claim a test that does not exist. PROGRESS and the PR state the main limits: no model has built or repaired, the faithful builds are copies, the walks are not run, one browser.
