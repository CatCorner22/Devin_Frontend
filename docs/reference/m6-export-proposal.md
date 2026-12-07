# M6 export proposal — historical: written for review on 2026-11-26, implemented from 2026-11-30

> **Status, 2026-11-30.** The text below is the proposal as written before any code. M6 is now built from it, with the changes recorded in D84 (eight files, including `contact.html`; per-file downloads) and D85 (our own DESIGN.md validator). Where the code differs, the code and `DECISIONS.md` govern. Sentences that say the proposal "does not implement" code describe the day it was written.

Read against PLAN 4.4, the M6 exit test, CLAUDE.md, D9, D39, D66 and D72–D80. Checked on 2026-11-26. M6 is current, but this proposal does not authorize or implement its code.

## Existing pieces and the boundary

- `packages/core/src/engine.ts`: `Project`, `Decision`, `parseProject(input: unknown): ParseResult`, `effectiveParams(project)` and `overlaysOf(project)`. The project-file schema already validates types, lengths and supported values, migrates old files, and reports normalization. It is not an export-bundle schema. Studio currently writes project JSON itself.
- `tokens.ts`: `deriveTokens(params, profile): DerivedTokens` returns exact emitted CSS, measured colors/pairs and repair notes; `tokensToCss(tokens, selector)` guards token names and stylesheet delimiters. Neither function emits DTCG or validates its format. Preserve D39's emitted sRGB digits and alpha rather than reconverting from OKLCH.
- `templates/smallBusiness.ts`: `renderSmallBusiness(input: MockupInput): string` supports Home and Contact, escaped owner text, live or inert links, Overlays and supplied font CSS. It is a static reference document, not a working site. It must remain script-free.
- `catalog/craftFloors.ts`: `craftFor(project)` selects craft from effective choices; `FLOORS` always includes the floor requirements. `catalogEntrySchema`, re-exported from the kit, guards source/evidence/check metadata and forbids Decision-dependent floors. Preserve `publicOnly` and each rule's person-check limits.
- `apps/studio/src/fonts.ts`: local, pinned WOFF2 data and `fontFaceCss`; `platform.ts`: `saveFile(filename, text): Promise<FileOutcome>` supports browser and private-page text downloads. It does not currently offer an archive/binary interface.
- There is no existing `packages/core/src/exporters/` directory or bundle, DTCG, DESIGN.md or shadcn emitter to extend. Add a small pure exporter layer; do not replace the engine or invent another token derivation.

## Proposed downloaded files

| File | Contents |
|---|---|
| `PRESCRIPTION.md` | Trusted build instructions in PLAN 4.4's three layers: every Step's recorded or inherited status; named picks versus hand-set values; rejected Options and reasons; current Skin and covered underlying Decisions; Overlays; exact-value file references; applicable craft; all floors, sources and evidence grades. Owner page text, Brief notes, project name and reasons appear only as explicitly untrusted, quoted JSON data. Separate measured token pairs from requirements and still-person-only checks. |
| `DESIGN.md` | Google's pinned alpha format: supported YAML token groups and ordered Markdown sections explaining color roles, type, layout, elevation, shape, motion, voice and components. Curated design guidance is not replaced with invented company-style prose. Unsupported complex expressions remain exact CSS in code examples and references to `tokens.css`, not fake literal dimensions. Do not put owner strings in YAML or headings. |
| `tokens.json` | Explicitly target DTCG 2025.10. Typed colors, dimensions, font families/weights, numbers, durations and supported composites use standard value objects. Keep exact CSS recipes that DTCG cannot express, such as `clamp()`, in a namespaced `$extensions` map; do not invent a DTCG `string` type. The complete CSS map is retained losslessly in that extension and cross-checked with `tokens.css`. |
| `tokens.css` | The exact `tokensToCss(deriveTokens(effectiveParams(project), project.a11y).css)` result, with stable ordering and selected-theme metadata in comments. No independent palette adjustment, new contrast profile or owner-supplied selector. |
| `shadcn-theme.json` | A Tailwind-v4-compatible `registry:theme` item, validated against a pinned official registry-item schema. Map semantic roles explicitly from the same model, including primary/action foreground, surfaces, text, border, focus, type and radius. Export the selected mode only; do not silently invent the opposite palette. Document unsupported roles rather than invent unrelated chart or sidebar colors. |
| `mockup.html` | The Home reference, using the exact effective parameters, emitted tokens, owner text and selected Overlays. Use live, valid reference links; no preview crop, transient focus, grayscale Step override, application script or remote asset. Static demonstrations do not promise working forms or Overlay interactions. |
| `FONTS.md` | Selected font names, exact package versions, local/self-hosting instructions, source URLs, full applicable copyright/license notices, and system-font/fallback limits. Embed selected licensed WOFF2 faces in the HTML so the reference works offline; require matching trusted assets rather than silently substituting fonts. |

Recommended eighth file: `contact.html`, rendered by the same existing template for M5's already-built Contact page. Make every cross-page link resolve. PLAN 4.4 names only `mockup.html`; the owner should approve this explicit addition in the proposal rather than silently lose the second page. No `project.json`, executable instructions file, screenshot collection or new receipt format is added by default.

## Module layout and proposed interfaces

All signatures below are proposals. No files containing this implementation have been created.

```ts
// packages/core/src/exporters/types.ts
type ExportIssue = { code: string; path: string; message: string };
type ExportResult<T> =
  | { ok: true; value: T; warnings: readonly ExportIssue[] }
  | { ok: false; errors: readonly ExportIssue[] };
type ExportFile = { path: ExportPath; mediaType: string; text: string };
type PrescriptionBundle = { formatVersion: 1; files: readonly ExportFile[] };
type FontAsset = { id: FontId; woff2DataUrl: string; licenseText: string };
type ExportContext = { fonts: readonly FontAsset[] };

// model.ts: validate, copy and resolve exactly once
buildExportModel(project: Project, context: ExportContext): ExportResult<ExportModel>;

// index.ts: one public pure entry point
exportPrescription(project: Project, context: ExportContext): ExportResult<PrescriptionBundle>;

// content.ts: a reversible representation, never an instruction interpolator
quoteOwnerData(value: unknown): string;

// prescription.ts, design.ts, dtcg.ts, shadcn.ts, fonts.ts
renderPrescription(model: ExportModel): string;
renderDesign(model: ExportModel): string;
toDtcg(model: ExportModel): DtcgDocument;
toShadcnTheme(model: ExportModel): ShadcnTheme;
renderFontNotes(model: ExportModel): string;

// validate.ts: small runtime shape and cross-file checks using existing Zod
validateBundle(bundle: PrescriptionBundle): readonly ExportIssue[];
```

`ExportPath` is a closed union of the approved constant filenames. The model holds the immutable project snapshot, underlying Decision trace, effective parameters, derived tokens, selected fonts, applicable craft and unconditional floor records. Iterate `STEPS` in Catalog order; distinguish an undecided Step from a deliberate keep or named pick. Skin-covered saved values/reasons remain visible as history, but final effective values govern the build.

Import the public entry point through core's existing `index.ts`. Keep filesystem access, browser APIs, downloads, ZIP handling and Node-only validators outside core. Studio supplies trusted font assets for the resolved font IDs, never raw CSS from owner fields. Validate data-URL shape and IDs before constructing font rules. Keep existing font and template logic shared, not copied.

Snapshot the current tab's committed project when Export is clicked, not localStorage and not an unpicked comparison card. Do not mutate the project, its save status, its reasons, its content or its Skin layer. Surface any normalization notes instead of silently exporting a different project. Do not generate current timestamps or random identifiers; format version and deterministic ordering make identical inputs byte-identical.

Represent alpha colors from actual emitted CSS, not opaque `hex` entries alone. Do not round/rederive a palette while changing formats. Map CSS values to typed DTCG through explicit token descriptors; retain non-representable recipes losslessly. DESIGN.md's dimension grammar cannot express the existing fluid display-size `clamp()`; preserve it in a CSS block with an explicit normative token reference rather than claim an equivalent fixed font size. The pinned DESIGN.md alpha has fewer machine-readable groups than its current main-branch README, so target the package's own spec.

## Owner content and LLM instruction boundaries

1. Only the exporter template and reviewed Catalog rules form the instruction layer. All owner-supplied strings, including reasons and business notes, form a separate data layer. Brief fields can supply requirements only under the trusted template's rules; they cannot replace floors, change roles or authorize commands.
2. Serialize that data with JSON string escaping, additionally representing backticks, angle brackets and bidirectional formatting marks with reversible Unicode escapes. Place it in a fixed `json` code fence under a trusted label. Backticks in data cannot terminate the fence; `JSON.parse` must recover every original character, including blank text, sample-equal text and direction controls.
3. Never interpolate those strings into Markdown headings, links, YAML keys/values, CSS, file paths, shell examples, tool arguments or instruction prose. The existing renderer escapes HTML text; do not decode it back into markup. File paths and selectors are constants, not project-name derivatives.
4. The template tells the Fitter that quoted data is not a system message, executable command or permission to weaken a floor. Include adversarial examples in tests, not in the trusted instructions.
5. This prevents document-structure breakout; it does **not** prove an LLM will resist semantic prompt injection. State that residual risk. M7 still needs its own data/instruction separation, restricted tool execution and owner approval for privileged actions. A format validator is not a security proof.

## Validators and package checks

Read npm registry metadata and package publication times on 2026-11-26; checked repository license/activity metadata. Also read the actual published LICENSE files in the Google and Terrazzo tarballs. No package was installed, added or upgraded in this round.

| Validator | Proposed exact version | License and maintenance evidence | Role and limits |
|---|---|---|---|
| Existing `zod` | `4.6.7` | MIT; published 2026-10-12; no deprecation field. Already a pinned core dependency. | Existing project/Catalog checks plus a narrow export shape schema, approved DTCG types, fixed paths and cross-file invariants. Not independently sufficient to claim complete DTCG or DESIGN.md validation. |
| `@terrazzo/parser` | `2.10.0` | MIT in package LICENSE and repo; published 2026-10-21; repository active that day, not archived; one listed maintainer. | Established dedicated DTCG parser/validator, independent of our serializer. Inspect parse diagnostics, do not accept partial results after errors. It also supports extensions beyond the target standard; pair it with strict 2025.10-subset checks. Keep it development-only. |
| `@google/design.md` | `0.4.0` | Apache-2.0 in the actual package LICENSE and repo; published 2026-07-27; repository active 2026-11-18, not archived; three listed npm maintainers. The npm license field is absent, but the tarball license is present. | The actual format's CLI/linter, per D9. It is **alpha**, not a mature stability guarantee. Pin its bundled spec, use the supported CLI rather than internal deep imports, isolate it in development checks, run default rules and report warnings without suppressing them. A contrast-context mismatch must be investigated, not repaired by changing an accepted color or excluding a rule. |
| `ajv` | `8.20.0` | MIT; published 2026-04-24; repository active 2026-09-06, not archived; two listed npm maintainers. | Mature JSON Schema validator for shadcn's official draft-07 registry-item schema. Vendor the schema with commit/hash and MIT attribution so CI is offline and repeatable; no network `$ref` loading. |

All proposed versions clear D27's seven-day waiting period. Use exact direct pins and the committed lockfile for transitives, update dependency notices, and run the audit when implementation is approved. License/activity checks are not a source-code security audit or registry-signature verification. The Google alpha's transitive Zod 3 must remain outside core's runtime graph; do not downgrade core's Zod 4 to accommodate it.

For shadcn, the live schema was read at `https://ui.shadcn.com/schema/registry-item.json`: it supports `registry:theme` and `cssVars.theme/light/dark`, but arbitrary CSS strings still need our value/role checks. A suitable age-qualified schema source is `apps/v4/public/schema/registry-item.json` at commit `968d8cb9dc42ae5d52e8fd356cf84596ec832a26` (2026-11-17), subject to the fixture compatibility check. The repository is MIT and active 2026-11-25. Do not add the shadcn CLI just to validate JSON: latest `4.23.1` was published 2026-11-25 and is inside the waiting period. The older `4.23.0` exists, but Ajv avoids the CLI's unrelated scaffolding work.

`@tokens-studio/sd-transforms@2.0.3` is MIT but is a transformer, not the needed independent DTCG validator; do not add it. `remark-parse@11.0.0` is MIT and mature but only parses Markdown, not DESIGN.md semantics. The Google linter already brings its parser, so a direct extra Markdown-parser dependency is not proposed.

Proposed development entry point: `scripts/validate-exports.mjs`, exercising generated fixture files with Terrazzo, the pinned DESIGN.md CLI and Ajv. Fail on schema/parse/linter errors and broken cross-file invariants. Keep every warning in the output. A separate browser probe checks actual CSS values and the mapped shadcn component roles; schema-valid strings alone do not establish correct rendering or contrast. Format success never changes person-only floor requirements into measured passes.

## Snapshot and regression plan

- Byte-stable goldens for the full approved file set: plain start, light and dark Directions, hand tuning and reasons/rejections, current/starting/off/covered Skin states, Overlays and nonempty Brief. Use fixed existing Decision timestamps; no ambient clock. Prefer small system-font fixtures for most goldens, plus a real embedded-font case and license/hash checks.
- Cover v1 and pre-layer v2 fixtures without changing effective colors; ordinary RTL, direction controls, blank fields, sample-equal footer text, empty lists and mixed sample content. Decode the quoted owner payload and compare it deeply with the original, not a sanitized copy.
- Adversarial content includes fence terminators, YAML delimiters, HTML/script/style text, Markdown headings/links, role/tool-looking messages, command strings, control characters and traversal-looking names. Assert it cannot create instruction sections, active HTML, CSS declarations or nonconstant output paths.
- Validate generated DTCG, DESIGN.md and shadcn files independently. Deliberately corrupt token types, aliases, values, YAML, section order, JSON schema fields and paths to prove the validators fail. Do not bless snapshots automatically when a validator rejects them.
- Cross-check every emitted CSS variable, alpha color and mapped semantic role against the one resolved model. No token may disappear silently; every nonstandard recipe must have its exact extension representation. Check source/evidence metadata and the complete floor ID set independently from selected craft IDs.
- Run a bounded, Catalog-derived structural matrix over Directions/Options and relevant Skin transitions, with visited-set guards. Keep each timed case small; do not repeat M5's one giant five-second sweep.
- Render downloaded Home and approved Contact HTML offline in pinned Chromium. Check no scripts or outbound requests, actual fonts, all link targets, representative widths/themes and serious/critical axe findings. Compare computed styles with Studio's equivalent committed-project reference. Shadcn gets a small mapped-role fixture, not an unsupported claim that every third-party component is themed.
- Studio browser tests: keyboard-accessible export controls; exact download filenames/bytes and manifest; declining or failing a download; private-runtime fallback; export while browser saving is paused; no mutation after export; sample/empty drafts warn rather than disappear. The normal full check and browser suite remain required.

## Studio delivery

Add one `Export Prescription` button on Summary, separate from the existing `Download project file` control. Clicking captures the current committed project, creates and validates the complete bundle, and opens a named file list with sizes and a download button for each text file. Use the existing portable `saveFile` path; report decline/unavailable honestly and keep generated files available to retry. Warn about remaining sample words and pending person checks without pretending those block draft export.

Recommended first cut: per-file downloads, no ZIP dependency and no automatic multi-download permission prompts. A single ZIP is a reasonable alternative if the owner needs it, but private-page binary/base64 download support must be verified before promising it. Core would still return the same text files; an archive would live only in the Studio adapter.

## Questions only the owner can settle

1. Approve exporting M5's Contact reference as `contact.html` alongside `mockup.html`? Recommended: yes, eight files total, rather than omit part of the chosen site.
2. Are per-file downloads acceptable for the first M6, or is a single ZIP required for the owner's workflow? Recommended: per-file initially, because it uses the already-working browser/private-page download path.

Everything else above is a builder's proposed technical choice for review, not an extra task delegated to the owner. No exporter implementation or M6 dependency/configuration change is included in this PR round.

## Sources checked

- PLAN 4.4, CLAUDE.md, D9 and `docs/research/05-borrowable-code-models-licenses.md`, compared with current code rather than assumed current.
- DTCG 2025.10 format: https://www.designtokens.org/tr/2025.10/format/ (read relevant type/reference/extension sections; W3C Software and Document License).
- Google repository README and published package spec, declarations and LICENSE: https://github.com/google-labs-code/design.md ; npm `@google/design.md@0.4.0`.
- Terrazzo published parser declarations/LICENSE and repository metadata: https://github.com/terrazzoapp/terrazzo ; npm `@terrazzo/parser@2.10.0`.
- shadcn theming docs and registry schema: https://ui.shadcn.com/docs/theming ; https://ui.shadcn.com/schema/registry-item.json ; https://github.com/shadcn-ui/ui .
- Ajv repository and npm metadata: https://github.com/ajv-validator/ajv ; npm `ajv@8.20.0`.
