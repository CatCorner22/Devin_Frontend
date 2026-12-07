# Pinned DESIGN.md specification

- Source package: https://registry.npmjs.org/@google/design.md/-/design.md-0.4.0.tgz
- Source file: `package/dist/spec.md`, copied without modification into `design-md-0.4.0.spec.md`.
- Version: package 0.4.0, format `alpha`; retrieved 2026-11-30.
- SHA-256: `8f297a7bd38cf08bde06c96f5eea2ebfcd9930a8bc1dfe964f8e8dec894e691a`.
- License: Apache-2.0; the package's full LICENSE is reproduced in `design-md-spec.LICENSE`.
- Upstream repository: https://github.com/google-labs-code/design.md

Refraction's validator is ours, not independent. It uses the existing Zod 4 and validates only our emitted profile: mandatory JSON-as-YAML front matter, our exact token groups and bindings, all eight sections in the published order, and component references that resolve through those bindings to `tokens.json`. JSON is a subset of YAML; other valid YAML spellings and optional upstream features are intentionally outside this validator's scope. It does not implement a general Markdown or YAML parser, measure a rendered page, or judge prose quality. Fenced examples are not treated as section headings.

The validator checks both vendored specification and schema hashes on startup. The Google runtime/linter package is not installed (D85).
