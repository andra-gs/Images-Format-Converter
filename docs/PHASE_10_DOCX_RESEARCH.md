# Phase 10 — DOCX to PDF Research

**Status:** Initial technical research in progress. No conversion engine or dependency has been approved.  
**Engine/research owner:** `andra-gs` — candidate evaluation, technical conversion harness, validation, fixture corpus, and core tests.  
**Workflow UI owner:** `FarrelPtrv` — experimental workflow UI prototype, browser/UI QA, and later integration after the engine contract is agreed.  
**Branch:** `phase-10-docx-engine`  
**Date:** 2026-11-30

## Ownership clarification

The word *prototype* refers to two different deliverables and must not be used without qualification:

- **Technical conversion harness — Andra:** isolated research tooling that loads the candidate runtime, converts test fixtures, records diagnostics, and validates output. It is not an application workflow UI.
- **Workflow UI prototype — Farrel:** experimental application-facing interface for file selection, validation, progress/error states, PDF preview, and visual comparison. It uses a mock until the engine contract and Go/No-Go decision are agreed.

Andra supplies and maintains the synthetic DOCX fixtures and their reference PDFs. Farrel may use those fixtures for UI/preview QA. Neither prototype is production functionality.

The proposed interface for review is documented in [PHASE_10_DOCX_API_PROPOSAL.md](./PHASE_10_DOCX_API_PROPOSAL.md). It is a draft only and does not approve the candidate engine. The initial synthetic fixture generator is in `tests/docx-fixtures/`, and the comparison record is defined in [PHASE_10_DOCX_FIDELITY_MATRIX.md](./PHASE_10_DOCX_FIDELITY_MATRIX.md).

## 1. Objective and non-negotiable constraints

Phase 10 investigates whether modern Word `.docx` files can be converted to PDF with acceptable layout fidelity entirely in the browser.

- Legacy binary `.doc` is out of scope.
- Document bytes, extracted text, rendered pages, and metadata must remain on the user's device. No remote conversion API or server upload.
- DOCX/PDF must remain in the document-processing layer. Do not add them to the raster image capability registry.
- Do not claim Microsoft Word-equivalent output without repeatable visual evidence.
- Do not ship a screenshot-based HTML workaround as a substitute for a document layout engine.
- This phase is a Go/No-Go research gate. A successful PDF file alone is not evidence of acceptable conversion quality.

## 2. Initial candidate review

This is desk research only. None of the candidates has been installed, integrated, or validated inside Images Format Converter.

| Candidate | What it provides | Initial assessment |
|---|---|---|
| LibreOffice WebAssembly — [eze-paz/libreoffice-wasm](https://github.com/eze-paz/libreoffice-wasm) | Runs headless `soffice --convert-to` in the browser and returns PDF bytes. The project reports approximately 80 MB compressed runtime, JSPI requirement, sequential jobs, and up to roughly 1 GB WebAssembly memory per job. | **Strongest first prototype candidate.** It uses the full LibreOffice import/layout/export engine and keeps the document local. Major risks: large first download, high peak memory, JSPI browser support, new/early project maturity, and deployment/cache strategy. The repository describes its glue code as MIT; LibreOffice binaries and bundled fonts retain their own licenses, including MPL-2.0 and third-party notices. |
| [@matbee/libreoffice-converter](https://www.npmjs.com/package/@matbee/libreoffice-converter) | Browser LibreOffice runtime with a Worker-based wrapper. Its published demo describes roughly 235 MB of WASM/data assets and SharedArrayBuffer/cross-origin-isolation requirements. | Technically relevant, but the larger runtime and COOP/COEP requirements make it less attractive for the current localhost/static-app deployment. Keep as a comparison, not the first implementation target. |
| [office-wasm-viewer](https://github.com/unestgroup/office-wasm-viewer) | Browser-local Office preview and PDF export using x2t WebAssembly plus the ONLYOFFICE/Euro-Office layout/viewer stack. | Potentially interesting for layout fidelity. The project is licensed AGPL-3.0-or-later and has a more involved viewer/iframe/asset integration. Requires a deliberate license review and a focused prototype before consideration. |
| [docx-preview](https://github.com/VolodymyrBaydalka/docxjs) | Parses DOCX and renders its content into HTML/CSS in the browser. | Useful for preview experiments, but it is not a faithful Word layout engine. Pagination relies on source-declared page breaks/last-rendered breaks; live re-pagination and field evaluation are limited. It does not provide a production DOCX-to-PDF engine. |
| [Mammoth.js](https://github.com/mwilliamson/mammoth.js) | Extracts semantic DOCX content into clean HTML. | Useful for semantic text extraction, not visual conversion. It intentionally ignores much formatting and warns that complex documents may not convert perfectly. It also does not sanitize source content. Do not use it as the PDF rendering engine. |
| [ONLYOFFICE Docs](https://api.onlyoffice.com/docs/docs-api/get-started/how-it-works) | Full document conversion service within the Docs server architecture. | Standard deployment requires server-side document services and is incompatible with the current no-upload/local-only requirement. Do not use a hosted conversion API. |

### Preliminary findings

1. A full office layout engine compiled to WebAssembly is the most promising architecture for fidelity. LibreOffice WASM is the first candidate to prototype because it exposes a direct `convert(..., 'pdf')` API and is designed to run without a document server.
2. The current `eze-paz/libreoffice-wasm` README reports JSPI support requirements and a large runtime. Current platform support information lists JSPI in Chrome/Edge 137+, Firefox 153+, and Safari 27+, but this does not replace testing the exact runtime on our supported browsers.
3. The LibreOffice WASM project's reported 3–6 second job time and memory use are author-reported figures, not measurements from our application or target devices.
4. The `office-wasm-viewer` route may be worth a separate comparison if LibreOffice output does not meet the agreed fidelity threshold, but AGPL-3.0-or-later implications must be resolved before code adoption.
5. HTML renderers remain useful for preview or semantic extraction, but cannot be promoted to the production conversion engine without evidence that their pagination and layout model meets the project's requirements.

## 3. Required fixture corpus

Build a repeatable set of representative DOCX files. Use synthetic or anonymized content; do not commit personal or confidential documents.

| Fixture | Required content | What to inspect |
|---|---|---|
| F01 — Basic text | Title, headings, paragraphs, bold/italic, alignment, spacing | Font metrics, paragraph spacing, line wrapping |
| F02 — Lists | Nested bullets and numbering, multilevel numbering | Indentation, numbering continuity, list spacing |
| F03 — Tables | Borders, shading, merged cells, repeating header row, long table across pages | Column widths, row heights, cell padding, page splitting |
| F04 — Images | Inline and anchored images, captions, text wrapping | Image dimensions, anchoring, wrapping, clipping |
| F05 — Headers and fields | Header/footer, page number, total pages, footnotes/endnotes, TOC fields | Field evaluation, repeated content, page numbering |
| F06 — Sections and pagination | Manual page breaks, section breaks, portrait/landscape, custom paper size, margins | Page count, section layout, orientation, pagination |
| F07 — Fonts and scripts | Arial/Calibri-like fonts, installed/custom fonts, Indonesian, Unicode, CJK, RTL sample | Font substitution, glyph coverage, text direction, line metrics |
| F08 — Complex content | Hyperlinks, text boxes, shapes, charts, embedded objects | Feature retention, warnings, missing content, graceful degradation |

For each fixture, retain:
- The source DOCX.
- A reference PDF exported from the chosen reference application (prefer Microsoft Word when available; LibreOffice may be used as a separately labelled reference).
- Renderer/version and font environment.
- Output PDF from the browser prototype.
- Page count, page dimensions, conversion time, peak-memory observations, and a visual comparison record.

A LibreOffice-generated reference is useful for verifying that the WASM build matches the same LibreOffice engine. It does not, by itself, prove Microsoft Word equivalence.

## 4. Prototype plan

### P0 — Runtime feasibility

- Pin a specific LibreOffice WASM source revision/release and record all binary/font licenses.
- Verify how the runtime binaries are obtained, hosted, cached, and versioned. Do not fetch executable conversion assets from an undocumented third-party CDN at runtime.
- Load the runtime only on demand; keep it out of the initial application bundle.
- Confirm JSPI support with feature detection and define a clear unsupported-browser state.
- Run one conversion at a time. Measure initialization, conversion, memory growth, and cleanup.
- Verify that the DOCX bytes are passed only to the local runtime and never leave the browser.

### P1 — Minimal conversion harness

Create an isolated test harness, not a production UI:
- Select one DOCX file.
- Convert it to PDF using the candidate runtime.
- Download the resulting PDF.
- Display runtime support, initialization time, conversion time, output size, and errors.
- Support cancellation/cleanup where the runtime API permits it.
- Keep the harness and large binary assets out of the production entry bundle.

### P2 — Fidelity evaluation

- Run the complete fixture corpus.
- Compare page count, page size, text flow, image placement, tables, headers/footers, and pagination against reference PDFs.
- Record unsupported features and font substitutions.
- Repeat on supported desktop browsers and at least one lower-memory/mobile-class environment.
- Test malformed or adversarial DOCX archives, oversized input, and failure cleanup.


### P0 source and release verification — 2026-12-08

This checkpoint verifies the upstream source, release metadata, runtime wrapper, and browser prerequisite. It is source review only. The WASM binaries have not been downloaded or executed in this project, and no conversion, memory, or fidelity measurement is claimed.

**Pinned prototype reference**
- Upstream project: https://github.com/eze-paz/libreoffice-wasm
- Prototype release: `v0.2.0`
- Upstream tag commit: `f01a1827a39d4d9edede31a3512b9c9151ca31b9`
- LibreOffice core revision reported by the release: `7528c0d406012e10c6ce34c3f24bf277302ec695` (27.2 alpha).
- Emscripten version: `4.0.10`.
- Included modules: Writer, Calc, and Impress in headless mode.
- The upstream repository's `main` had a later commit (`18e5ca261d6649fcbf29955453eb429f66d91f66`) after the `v0.2.0` release. The prototype reference is pinned to the published release rather than moving `main`, so source and binary assets remain reproducible. Re-evaluate newer releases before any production decision.

**Release asset inventory**
The four compressed runtime assets total 80,429,391 bytes (about 80.4 MB decimal / 76.7 MiB), before any browser cache or runtime memory overhead.

| Asset | Compressed bytes | SHA-256 |
|---|---:|---|
| `soffice.wasm.gz` | 52,721,317 | `e1c64d5c9b6064165c5db990f4ec7906c33808dab7e1e54a77e1f77d7f4b91d4` |
| `soffice.data.gz` | 27,545,260 | `853808776c063a5a9d3268edeef8b935c2e8642cb1b39f69136b1c75f72876eb` |
| `soffice.js.gz` | 135,829 | `edac977a054d0368bcb888dde14dd0316dd7b3239b893f1477996d8f44ea1fb6` |
| `soffice.data.js.metadata.gz` | 26,985 | `3fd87295c32661396afe619810b604761520c1c56061f7a90d1690546c587c30` |

The release also publishes `SHA256SUMS`. Any local asset-fetch script must verify these checksums. Do not commit the large binaries to Git. The upstream instructions say GitHub release asset URLs do not provide CORS headers; serve the runtime files from the same origin as the app (or a deliberately configured CORS-enabled asset host). For the local-first app, same-origin hosting is the simplest prototype path.

**Runtime API and operational constraints confirmed from source**
- The public API is `convert([{ name, bytes }], 'pdf')`; it returns an array of output files containing `name` and `bytes`.
- The wrapper loads `engine.html` in a hidden same-origin iframe. The engine loads `coop.js` and the four files from its sibling `bin/` directory.
- Each conversion starts a fresh runtime. Jobs are queued serially. Upstream documents approximately 1 GB of WASM memory while a job runs.
- The default wrapper timeout is 10 minutes. The public `convert()` API does not expose an AbortSignal or a user cancellation method. Removing the iframe occurs on completion or timeout, but that is not equivalent to verified memory reclamation.
- The convenience `convert()` function throws when no output file is returned. It does not itself validate PDF signature/MIME, output size, or a non-zero process exit code when some output exists. The harness must validate the returned file independently and use one input per job.
- Runtime feature detection in the upstream engine checks `WebAssembly.Suspending`. The cooperative runtime also uses JSPI's `WebAssembly.promising`. The harness should require both APIs before starting and show a clear unsupported-browser message.
- The runtime uses same-origin iframe realms to emulate cooperative pthreads, so it avoids COOP/COEP and cross-origin isolation. This behavior still needs a real localhost browser test.

**Licensing and maturity**
- The upstream JavaScript glue and wrapper are MIT.
- The released LibreOffice binaries are not covered by that MIT license. The release identifies LibreOffice under MPL-2.0 with third-party components under their own licenses. Bundled fonts carry separate licenses and notices.
- The runtime is built from LibreOffice 27.2 alpha. This is a material maturity risk, even though the wrapper exposes a useful prototype API. Preserve upstream license/notice files and perform a redistribution review before shipping any binaries.
- No project dependency or production architecture is approved by this source review.

**Updated P0 assessment**
LibreOffice WASM remains the best candidate for a controlled prototype because it uses the full LibreOffice document layout/export engine and does not require cross-origin isolation. It is not production-ready by evidence currently available. The alpha LibreOffice core, roughly 80.4 MB initial runtime download, approximately 1 GB reported per-job WASM memory, and lack of an explicit cancellation API are open blockers.

**Next P0/P1 actions**
1. [x] Build a separate browser harness that loads the pinned `v0.2.0` runtime from same-origin local assets; keep it out of the production entry point.
2. [x] Add a checksum-verifying asset-fetch script and retain upstream license/notice files outside the application bundle.
3. [x] Run an initial real DOCX-to-PDF localhost smoke test. The owner confirmed that the PDF was generated and opened successfully on 2026-12-08. Browser/version and fixture details were not recorded. [ ] Repeat and record the browser/version, then test Firefox and Safari only where available.
4. [ ] Record runtime-boot/conversion time, output size, browser console errors, peak-memory observations, and whether the runtime releases resources after success and failure.
5. [x] Add PDF signature/output validation to the harness. A tested cancellation/timeout strategy remains open because the upstream public API has no cancellation method.

**P0 status:** source/release review complete and one owner-reported localhost conversion smoke test passed. Runtime behavior across browsers, privacy/network inspection, performance, memory, cleanup, and fidelity measurements remain pending. No application dependency, production source code, or UI has been changed.

## 5. Go/No-Go decision

Proceed to a production engine/API contract only when all of the following are demonstrated:

- Conversion runs locally with no document upload or remote conversion request.
- The runtime can be distributed and cached in a maintainable way without bloating the initial app load.
- Browser compatibility is explicit, feature-detected, and acceptable for the project's target users.
- Peak memory, conversion time, and UI responsiveness are acceptable on representative devices.
- The fixture corpus reaches a fidelity threshold explicitly agreed by the project owner and UI owner.
- Missing or unsupported content is detected or documented. No silent screenshot fallback.
- License obligations for runtime code, LibreOffice binaries, fonts, and any alternative candidate are understood and documented.

If no candidate passes, record a No-Go decision and defer DOCX-to-PDF. Do not add DOCX to the supported-format list.

## 6. External references

- LibreOffice WASM prototype: https://github.com/eze-paz/libreoffice-wasm
- LibreOffice WASM runtime demo/asset notes: https://erseco.github.io/libreoffice-document-converter/
- ONLYOFFICE/Euro-Office WASM viewer: https://github.com/unestgroup/office-wasm-viewer
- docx-preview: https://github.com/VolodymyrBaydalka/docxjs
- Mammoth.js: https://github.com/mwilliamson/mammoth.js
- ONLYOFFICE conversion architecture: https://api.onlyoffice.com/docs/docs-api/get-started/how-it-works
- JSPI browser support: https://caniuse.com/wf-wasm-jspi

## 7. Current status

- [x] Read the current roadmap, technical specification, project context, development log, and repository instructions.
- [x] Confirm Phase 9 is integrated into `main` through PR #16; the owner-reported 12-category browser QA is recorded.
- [x] Create the Phase 10 engine research branch from `main`.
- [x] Perform initial desk research and identify candidates.
- [x] Pin and verify the LibreOffice WASM v0.2.0 source/release metadata, asset checksums, and license-notice locations.
- [x] Add an isolated browser harness and checksum-verifying runtime fetch script; the downloaded runtime remains outside Git.
- [x] Execute the browser harness with a real DOCX; owner confirmed the generated PDF opens successfully (2026-12-08). [ ] Record browser/version, runtime timing, memory, privacy/network, and cleanup observations.
- [ ] Obtain/build the representative DOCX fixture corpus and reference PDFs.
- [ ] Run the LibreOffice WASM feasibility harness on the target browser/device.
- [ ] Compare a second full-layout candidate if needed.
- [ ] Agree on the visual-fidelity threshold.
- [ ] Record the Go/No-Go decision before production implementation.

**No application dependency, production source code, or production UI has been changed by this research checkpoint.** The isolated harness and its runtime download script are research tooling only. Their browser execution remains pending.


### 2026-12-28 — Phase 10 fixture/reference-PDF test deferred
- Status: Deferred by owner due to an unresolved local testing obstacle.
- The Word-exported reference-PDF and fixture fidelity comparison step is paused. No fixture fidelity result or Word-equivalence claim is made.
- This pause does not change the LibreOffice WASM candidate's research status and does not constitute a Go/No-Go decision.
- Continue work that does not depend on reference PDFs, including API contract refinement and independent runtime feasibility checks.
