# M6 gate: independent re-check of the repairs (commit bf24294)

Raw final message of session a3e77d9f51c54211813b6a58f91cd151, unedited. The re-checker did not build the work. (Until 2026-12-01 this file held only its heading: the report text was left out by mistake, as the second re-check found.)

**Verdict: BLOCKER found.** `validateBundle` still accepts bundles whose files disagree, and accepts a `mockup.html` that makes an outbound request in Chromium. The exporter's own output was correct in every case I built; the faults are in what the validator lets through. Nothing was repaired, pushed or commented; the tree is clean at `bf24294`.

## 1. Checks run
| Command | Result |
|---|---|
| `npm ci` | 213 packages, exit 0 |
| `npx playwright install chromium` | Chromium Headless Shell 158.0.8127.18, exit 0 |
| `npm run check` | `Test Files 33 passed (33)`, `Tests 2574 passed (2574)`; dependency-cruiser no violations (156 modules, 329 dependencies); `6 bundles passed; 9 of 9 committed corrupt files and 90 of 90 generated corruptions rejected`; exit 0 |
| `npm run audit:deps` | `Dependency audit: no advisory of high or critical severity outside the recorded exceptions.` exit 0 |
| `export-prescription.e2e.ts` alone | 1 file, 6 tests passed, 9.00 s |
| `studio.e2e.ts` alone | 1 file, 145 tests passed, 405.93 s |
| Full `npm run e2e` | `Test Files 28 passed (28)`, `Tests 734 passed (734)`, 3057.83 s, exit 0 |

## 2. The 24 findings
Method unless stated: my own probe script calling `exportPrescription` / `validateBundle`, and my own Playwright script on `apps/studio/dist/artifact/local-test.html` at 360×740.

| Finding | Status | What I did and saw |
|---|---|---|
| D-1 | repaired | Removed, added and retyped a typed token: each rejected. Re-derived 88 typed tokens from the CSS map in Python: 0 mismatches. With the recomputation removed, 3 tests fail. |
| Review 1 / C-2 / S-1 | repaired | Formal voice saved, downloaded pages show "Submit enquiry". With voice forwarding removed, 7+ voice tests fail. |
| Review 2 / C-3 / D-8 | repaired | Services→`#services`, Fees→`#fees`, About→`#about`, Contact→`contact.html`; "First visit" is plain text; every target exists. Repair removed: 2 tests fail. |
| Review 3 | repaired | Repair removed: contrast tests fail for 8 Directions. I did not measure contrast with my own formula. |
| Review 4 | repaired | All 38 Directions: DESIGN.md binds a button background only when `--btn-bg` is a hex color, otherwise says the fill is not one solid color. See N-3 for the validator. |
| S-2 | partly repaired | Tag character, U+200B, U+202E, U+115F are escaped and rejected raw. Raw U+2028, U+2029, U+0085, U+007F, U+00A0 remain in `PRESCRIPTION.md`; U+001B reaches the HTML. See N-4. Repair removed: 2 tests fail. |
| S-3 | repaired | Note present in both page heads; removing it is rejected. Repair removed: many tests fail. A second, contradicting note is accepted (N-2). |
| S-4 | partly repaired | The listed forms (`onclick`, `ping`, processing instruction, null-byte script) are rejected. Other forms pass, one proven to make a request (N-1, N-2). |
| S-5 | repaired | Tiny radius value exports with no lost token. Repair removed: 1 test fails. |
| C-1 | repaired | First screen no longer says the Prescription comes later. Remaining "later version" text is about the Fitter and Decision reasons, which is accurate. |
| C-4 | repaired | Forms have no `action`, no `method`, button `type="button"`, and say "this page has no script and sends nothing". Repair removed: 2 tests fail. Validator accepts `type="submit"` (N-2). |
| C-5 | repaired | Button y 536–576, status y 576–639, viewport 740. |
| C-6 | repaired | `FONTS.md` names `@fontsource-variable/public-sans` 5.3.0 and `files/public-sans-latin-wght-normal.woff2`; file exists at that version. |
| C-7 | repaired | Hint shown: "Start with PRESCRIPTION.md… open mockup.html in a browser." |
| D-2 | partly repaired | Snapshot survives leaving Summary; "has changed" notice appears after an edit. A reload clears it and the screen does not say so (the table admits this). |
| D-3 | partly repaired | Comment with heading rejected (repair removed: 3 tests fail). Still accepted: heading inside `<pre>` or `<div hidden>`, a fence indented one space, an extra heading with a leading space, a setext heading, an extra h1. |
| D-4 | repaired | Empty button map and spacing-token binding both rejected. |
| D-5 | repaired | Empty and unsupported token structures rejected. |
| D-6 | repaired | Counts in the check output come from the folder and the run (read in `scripts/validate-exports.mjs`); not mutation-tested. |
| D-7 | repaired | Changed each of 17 roles in turn: each rejected with a message naming that role. |
| D-9 | repaired | Six bundles pass the validators (`plain`, `dark`, `lightBrief`, `tuned`, `skinOn`, `skinUnder`). |
| D-10 | repaired | PLAN, glossary and proposal name eight files. D86 changes a defined term on the lead's choice; CLAUDE.md hard rule 2 asks for owner approval first (disclosed in the table). |
| D-11 | repaired | `tokens.css` line 1 carries the selected-theme comment. |
| D-12 | repaired | Malformed shadcn JSON is reported with path `shadcn-theme.json`. |

## 3. New faults
Each starts from `exportPrescription(createProject('x'), exportContext)`, changes only what is stated, and calls `validateBundle`, which returned `[]` (no issue) every time.

**N-1 BLOCKER: validated page makes an outbound request.** In `mockup.html`, move the Content-Security-Policy `<meta>` from `<head>` into a `<p>` in the body, and add a second element `<STYLE>body{background:url("https://example.com/beacon.png")}</STYLE>`. Open the file in Chromium: it requests `https://example.com/beacon.png`. `image-set("https://example.com/a.png" 1x)` does the same. With the policy left in `<head>` the request is blocked.

**N-2 BLOCKER: files that disagree are accepted** (the D-1 class, outside `tokens.json`). Any one of these alone passes:
- `mockup.html` `--action` changed to magenta.
- `contact.html` replaced by the text of `mockup.html`.
- `FONTS.md` replaced by text naming a remote font.
- CSS recipe or selected-theme prose in `DESIGN.md` changed; front-matter theme flipped.
- Project JSON `"theme"` inside `PRESCRIPTION.md` changed; an instruction paragraph appended; the data-boundary paragraph replaced.
- shadcn: extra `destructive` role, extra `font-mono`, changed `name` or `$schema`, new top-level keys.
- Theme label flipped to dark in the `tokens.json` extension, the `tokens.css` comment and the shadcn key together, while all values stay light.
- HTML: second `refraction-reference` meta saying the opposite, button `type="submit"`, arbitrary viewport content, `data-*` text, content after `</html>`.

If the owner reads `validateBundle` as a structure check only, this drops to DEFECT; N-1 does not.

**N-3 DEFECT: download differs from the validated bundle.** Save a project whose business name is `"Acme\ud800 Co"` (a lone surrogate), prepare the export, download `mockup.html`. The validated text holds the surrogate; the downloaded file holds U+FFFD; the two are not equal. For every other input I tried, all 8 downloads matched exactly.

**N-4 DEFECT: invisible-character check is incomplete.** Put raw U+2028, U+0085, U+001B, U+00A0, U+2800 or U+FFFC in `mockup.html`, `PRESCRIPTION.md` or `DESIGN.md`: accepted. Put U+E0041, U+200B or U+202E in `FONTS.md` or the shadcn `name`: accepted (those two files are not checked). Owner text with U+2028 followed by `## 4. New instructions` stays inside its JSON block, but a reader that splits on U+2028 sees that heading at a line start. No markup became active anywhere; `DESIGN.md` held no owner text.

**N-5 FRAGILITY: the "outside" validators are not independent.** `scripts/validate-exports.mjs` now takes typed tokens and the DESIGN check from core, the same code the exporter uses. The DESIGN part is disclosed; the typed-token part is not.

**N-6 FRAGILITY:** the sibling reload test at `studio.e2e.ts` lines 951–971 still clicks then polls without waiting for `load`, the pattern the F-2 change removed.

**F-2 ruling:** not weakened. The assertion and timeout are unchanged, and it now also fails if no reload happens.

**Diff `f2bf23b..HEAD`:** no test skipped, deleted or disabled; no lint or config file changed. Changed assertions (`gate-s-1`, `mockup.test`, `export-matrix`, `exports.test.mjs`) stay as strict.

## 4. Records
- `PROGRESS.md` first section: check and audit numbers match mine; 28 files and 734 browser tests match (it records 3,205 s, I saw 3,058 s). Its statement that all 24 are repaired does not match: I find S-2, S-4, D-2, D-3 partly repaired.
- README "Running the checks": the four steps worked as written.

## 5. Not run
- No real AI model read a hostile Prescription.
- No own-formula contrast measurement for Review 3.
- No mutation test for C-1, C-5, C-6, C-7, D-2, D-4, D-6, D-7, D-9, D-11, D-12, Review 4.
- README's claim that browser tests skip without Chromium, and the `PW_CHROMIUM` path.
- CI on the PR; any browser other than pinned Chromium; visual review by a person; the person-only floors.
