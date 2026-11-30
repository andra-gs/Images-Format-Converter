# Phase 10 — DOCX to PDF Research

**Status:** Initial technical research in progress. No conversion engine or dependency has been approved.  
**Owner:** `andra-gs` — document engine evaluation, prototype, validation, and core tests.  
**UI owner:** `FarrelPtrv` — workflow UI and browser/UI QA after an engine contract is agreed.  
**Branch:** `phase-10-docx-engine`  
**Date:** 2026-11-30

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
- [ ] Obtain/build the representative DOCX fixture corpus and reference PDFs.
- [ ] Run the LibreOffice WASM feasibility harness on the target browser/device.
- [ ] Compare a second full-layout candidate if needed.
- [ ] Agree on the visual-fidelity threshold.
- [ ] Record the Go/No-Go decision before production implementation.

**No application dependency, production source code, or production UI has been changed by this research checkpoint.**
