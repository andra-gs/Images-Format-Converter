# Phase 10.1 — Workflow UI Foundation and Mock API

**Owner:** FarrelPtrv  
**Branch:** `phase-10-docx-ui`  
**Status:** Implementation and owner-reported local verification complete on `phase-10-docx-ui`; PR #18 was closed unmerged on 2026-12-28; a new PR will be created after Phase 10.7 and final QA until the complete 10.1–10.7 prototype workstream is ready.  
**Scope:** Experimental UI prototype only. No production navigation, supported-format registry, DOCX engine, or real document conversion.

## Objective

Establish a stable mock API for the DOCX-to-PDF workflow so later UI work can be developed independently from Andra's engine feasibility research.

## Implementation

- Add `src/js/documents/docx-to-pdf-mock.js` with the proposed `convertDocxToPdf(file, options)` API.
- Validate that input is a non-empty local `.docx` File and has a ZIP-container signature.
- Emit the agreed ordered progress stages with `progress: null`; callback exceptions are isolated.
- Return a synthetic `application/pdf` Blob with input/output metadata, safe output filename, mock engine identity, and elapsed duration.
- Expose the proposed typed error name, code, and stage.
- Add focused Node tests for result shape, progress ordering, callback isolation, invalid input/options, and safe filenames.

## Important prototype boundary

The mock does not inspect DOCX XML, render document content, or produce a faithful PDF. The synthetic Blob is only a UI fixture. Its presence is not evidence that DOCX-to-PDF conversion works. The mock engine identity deliberately differs from LibreOffice WASM so the UI cannot mistake it for the production engine.

## Verification checklist

- [x] `npm test` — 235/235 tests passed, 0 failed.
- [x] `npm run build` — production build succeeded. Vite emitted a large-chunk advisory for existing HEIC assets; this did not fail the build.
- [x] Confirm the Phase 10.1 change set does not modify production navigation or the supported-format registry; the mock remains isolated from production workflows.
- [x] Confirm the mock implementation does not introduce a remote conversion request; it returns a synthetic local PDF fixture only.
- [ ] Review API alignment with the final jointly approved Phase 10 contract before production integration. This remains pending until Andra's feasibility work and the joint contract review are complete.

**Owner-reported browser smoke checks:** existing Image Converter, Images to PDF, and PDF to Image workflows remain functional; no DOCX entry is exposed in production navigation; no new browser-console issue was observed.

**Review status:** implementation, automated tests, build, and Phase 10.1 smoke checks are complete. PR #18 was closed unmerged on 2026-12-28; a new PR will be created after Phase 10.7 and final QA and no review has been requested; the single Phase 10 PR will be reviewed after 10.1–10.7 and final browser QA are complete. Full mock-workflow browser QA is part of Phase 10.2–10.7.

## Exit criteria

Phase 10.1 implementation and local verification are complete: automated tests and production build pass, and the owner-reported smoke checks confirm existing production workflows remain unaffected. The branch review and merge are intentionally deferred until the complete Phase 10.1–10.7 prototype is ready; do not describe this work as integrated into `main`. Full mock-workflow browser checks belong to later UI phases.
