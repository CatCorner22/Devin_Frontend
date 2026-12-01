# M6 gate: second independent re-check (commit a15eaf8)

Raw report of session f5f71d7bc4134a7c935a3f92f8f6d1b4, unedited. The re-checker did not build the work.

Verdict: NO BLOCKER

Independent re-check of `CatCorner22/Devin_Frontend`, branch `devin/1796069760-m6-prescription`, commit `a15eaf8946a5893e5e74f8513f2d8e7fe003a8ce`. I repaired nothing, pushed nothing and changed no pull request. My probes are untracked files under `probe/` in my checkout; mutations were made in a separate detached worktree and reverted.

## 1. Commands and summary lines

| Command | Result |
|---|---|
| `npm ci` | exit 0 |
| `npx playwright install chromium` | installed |
| `npm run check` | exit 0. `Test Files 33 passed (33)`, `Tests 2579 passed (2579)`, `no dependency violations found (157 modules, 341 dependencies cruised)`, `Export validators: 6 bundles passed; 9 of 9 committed corrupt files and 90 of 90 generated corruptions rejected. The DESIGN.md validator and the typed-token comparison use the exporter's own code, so they are not independent checks; the token parser and the theme schema are outside code.` |
| `npm run audit:deps` | exit 0. `Dependency audit: no advisory of high or critical severity outside the recorded exceptions.` |
| `npm run e2e` (full) | exit 0. `Test Files 28 passed (28)`, `Tests 750 passed (750)`, duration 2927 s. |

`apps/studio/e2e/export-prescription.e2e.ts` and `apps/studio/e2e/studio.e2e.ts` ran as part of the full run. I did not run them as two separate commands on the unmodified commit. My browser probes ran on the same machine while the full run was in progress.

## 2. Findings

| Finding | State | What I did and saw |
|---|---|---|
| N-1 (moved policy + remote loader accepted) | Repaired | Own script: exported bundles, then inserted 11 kinds of remote loader into `mockup.html` and `contact.html`, each with 3 forms of the content-security policy (moved, duplicated, loosened). All 66 were rejected with `bundle-reproduction`. Removal: with the reproduction comparison disabled in `validate.ts`, the repair's N-1 test fails. |
| N-2 (files that disagree accepted) | Repaired | 34 single-file edits across the 8 files (changed tokens, changed theme roles, edited DESIGN.md, replaced contact.html, changed parameters in the saved project only) were all rejected. 7,176 single-character deletions and substitutions: 0 accepted. Removal: same mutation as N-1 makes both N-2 tests fail. |
| N-3 (unpaired surrogate: download differs from validated text) | Repaired | Built page `local-test.html`: 4 unpaired-surrogate strings (high, low, both, at end) seeded into every content field, the project name and the Brief; exported from Summary; the 8 downloaded files were byte-equal to `exportPrescription(savedProject)` and `validateBundle(downloads)` returned `[]`. Removal: with `\p{Cs}` removed from `INVISIBLE` and the validator's surrogate line deleted, 1 repair test fails. |
| N-4 (raw invisible/control characters accepted) | Repaired | 31 characters x 8 files x 5 positions = 1,240 raw insertions into exported files: 0 accepted. Removal: with the reproduction comparison disabled the N-4 raw-character test fails. |
| N-5 (check output did not say the validator uses exporter code) | Repaired | `npm run check` prints the sentence quoted above. Removal: reverting the sentence in `scripts/validate-exports.mjs` makes 1 test in `scripts/test/exports.test.mjs` fail. |
| N-6 (reload test read before reload ended) | Repaired, by reading only | `studio.e2e.ts` about line 964 now registers `page.waitForEvent('load')` before the click, inside `Promise.all`. The test passed in my full run. I did not run a removal check, because the old fault was a timing race that I could not make fail on demand. |
| S-2 (hard-to-see owner characters) | Repaired | 71 Direction and Skin combinations x 59 hostile strings (4,189 projects), in every content field, the name, 3 Brief fields, words to avoid and reasons: every export succeeded, validated, was reproducible, and contained no character matched by `INVISIBLE`. Removal: with `INVISIBLE` reverted to the `bf24294` set, 1 repair test fails. |
| S-4 (pattern checks fooled by headings in other forms) | Repaired | Section headings placed in `<pre>`, in hidden elements, in comments, in an indented code fence, as underlined headings and as an extra top heading were all rejected by the reproduction comparison. |
| D-2 (snapshot cleared by reload, not disclosed) | Repaired | Built page: after export the Summary hint reads "The snapshot lasts until you reload or close this page; your project itself stays saved." After reload: 0 per-file download buttons, project name kept. |
| D-3 (same root as S-4, in DESIGN.md) | Repaired | Same probe as S-4, applied to DESIGN.md: all rejected. |
| Review 6 (menu link lands heading under the glass header) | Partly repaired | See section 4. At the default 16 px text size: 0 faults. At larger default text sizes: headings partly or wholly covered. Removal: with the three changed CSS lines reverted, the repair's test "menu top-inline, spacing spacious" fails (`top-inline at 740 by 320: expected 'sticky' to be 'static'`). |

## 3. Attacks on `validateBundle`

No accepted bundle found that could mislead a coding tool, and no validated page that made a request or ran script.

- Two project blocks, text before or after the block, a hostile second project, edited prose outside the block: all rejected.
- Saved project edited so that `parseProject` normalizes it (unknown Direction, unknown Skin, repeated or unknown Overlays, bad time, Decision that disagrees with parameters): rejected unless the bundle is exactly what the exporter writes for the normalized project.
- Changing only the project name inside the saved block is accepted. That bundle is the true export of the renamed project (the name occurs nowhere else), so it is not a fault.
- Font context: a bundle exported under an altered context (other source address, altered licence text) is rejected under the true context and accepted under the altered one. A font-bearing bundle validated with an empty context is rejected. D89 states this limit.
- Changed media type: rejected. Changed file order: accepted (new fault F-1).
- All tunable values at 6 points each (minimum, maximum, fractions): every export succeeded and validated.
- Browser, built page: 31 hostile strings (C0 and C1 controls, non-plain spaces, zero-width, directional, line and paragraph separators, tag characters, Braille blank, 4 unpaired-surrogate forms, private-use, unassigned, code fence, section heading, underlined heading, comment, script, image, style, attribute, meta, title-closing, CSS, 3 very long forms, instruction-like text, CRLF, JSON-like) on 4 Directions, Skin on for every second case. All 31: export succeeded, 8 downloads byte-equal to the validated text, `validateBundle` returned `[]`, 0 requests other than the file itself when `mockup.html` and `contact.html` were opened online, 0 script, handler, base, meta-refresh or iframe elements, 0 page errors, 0 dialogs.

## 4. Review 6 measurements

Own probe on exported `mockup.html`, clicking Services, Fees and About. Completed: `midnight-aurora` and `galactic-goth`, menus top-inline, top-centered, split-cta, side-rail, spacing compact and spacious (all 16 combinations except `galactic-goth` side-rail spacious, which did not finish); 14 widths (320 to 1920) x 7 heights (240, 320, 479, 480, 560, 720, 1080); default font size 16, 20, 24 and 32 px set through the browser's font-size setting. 17,358 measurements.

- 16 px: 0 headings covered, 0 off screen, at every size. Page zoom is equivalent to a smaller viewport in CSS pixels, which this grid covers; I did not drive the zoom control itself.
- 20 px (Chrome's "Large"): split-cta + spacious, Fees heading wholly under the header at 720, 768 and 1100 wide, 480 to 1080 high (720 x 480: heading 180 to 208, header 0 to 219). split-cta + compact at 720 wide: heading top 180, header bottom 196. Same on `galactic-goth`.
- 24 px: split-cta + spacious Fees wholly covered at 28 sizes from 720 to 1100 wide; split-cta + compact partly covered at 36.
- 32 px: also top-inline, top-centered and side-rail; for example top-inline at 1100 x 480, heading top 192, header bottom 204.
- 240 px high with larger text (header not sticky): the heading lands below the screen, for example `midnight-aurora` spacious, 20 px, 900 x 240, About heading top 307.

## 5. New faults

| Id | Class | Fault and steps |
|---|---|---|
| F-1 | DEFECT | Review 6 remains at larger default text. Export `midnight-aurora`, menu split-cta, spacing spacious. Open `mockup.html` in Chromium with default font size 20 px, window 720 x 480. Click "Fees". The Fees heading (180 to 208) is wholly under the header (0 to 219). Not a blocker: no wrong build, no request, no data loss, export works. |
| F-2 | FRAGILITY | `validateBundle` throws instead of returning an issue. Export any project, change one character of a token name inside the CSS map of `tokens.json` (for example delete the character at offset 147), call `validateBundle`. It throws `A token name contains a character that is not allowed.` Seen for 22 of 7,176 mutations. I did not check whether `bf24294` does the same. |
| F-3 | FRAGILITY | `exportPrescription` rejects its own output for a project that has not passed through `parseProject`. Set a Decision reason to 279 x "a" + " bbbb" and call `exportPrescription(project, context)`: `ok` is false with `bundle-reproduction` at `PRESCRIPTION.md`. Same with a no-break space at position 280. Not reachable in the Studio: I seeded that project into the browser copy, the Studio showed "One written reason was longer than 280 characters. It was shortened to fit" and the export worked. |
| F-4 | FRAGILITY | A carriage return in owner text is written raw into `mockup.html` and `contact.html`. Put "a\r\nb" in a content field and export; both files contain U+000D. The bundle validates. A tool that converts line endings would then make the bundle fail validation. I did not run such a tool. |
| F-5 | STYLE | File order is not checked. Reverse or rotate `bundle.files` of a valid bundle: `validateBundle` returns `[]`. The exporter never writes that order. Files are looked up by path, so I found no effect on content. |
| F-6 | STYLE | The `issues` helper in `export-validate.test.ts` now filters out `bundle-reproduction`. For "rejects" tests this is stricter. For the 2 "accepts" tests (about lines 20 and 160) it would hide a reproduction issue on a good bundle; `drifted(original)` at about line 237, `export-matrix.test.ts` line 52 and `exportPrescription` itself still cover that. |

## 6. Diff `bf24294..HEAD`

No test deleted or skipped; no lint or check setting loosened. Removed test lines are `validateBundle(x)` becoming `validateBundle(x, context)` and the old N-5 sentence. The `issues` change is F-6. The `studio.e2e.ts` change at about line 964 is correct and weakens nothing.

## 7. Record statements that are false or overclaim

- `redteam/m6-recheck-report.md` holds a heading and one sentence saying it is the raw, unedited report. It has no findings. `PROGRESS.md` and `FINDINGS.md` cite it as the raw report. I therefore took N-1 to N-6 from `FINDINGS.md`, not from that file.
- `PROGRESS.md` paragraph 1 still says all 24 findings were reproduced and repaired; paragraph 3 says that statement was wrong.
- D88 names long owner menu labels as the only limit. Larger default text also breaks it (F-1). The `FINDINGS.md` Review 6 row describes the repository's test correctly, but that test uses only the default text size.
- D89 says the eight files are compared exactly; file order is not compared (F-5). The rest of D89 matched what I saw.
- Counts in `PROGRESS.md` paragraph 2 (33 files, 2,579 unit tests, 28 browser files, 750 browser tests, 6 bundles, 9 of 9, 90 of 90) match my runs.

## 8. Not run

- The two named browser test files as separate commands on the unmodified commit (they passed inside the full run).
- A removal check for N-6.
- Review 6 on `vegas-modern`, on the "default" and "comfortable" spacings, and with long owner labels: the probe was stopped before reaching them. The browser's own zoom control was not driven.
- F-2 on `bf24294`.
- Any browser other than Chromium. CI status of pull request 17 was not checked.

