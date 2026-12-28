# Phase 10.6 — Error Handling and UI Refinement

**Owner:** Andra (andra-gs), taking over the experimental workflow UI workstream.  
**Branch:** `phase-10-docx-ui`  
**Status:** Initial implementation committed; GitHub Actions automated tests and production build passed. Browser QA is pending.  
**Scope:** Development-only UI prototype using the local mock API. No real DOCX conversion or production integration.

## Objective

Make the mock workflow's error behavior consistent with the working API contract. Keep user-facing messages safe, make failed progress stages visible, and improve keyboard access to the file drop area.

## Implemented changes

- Added a centralized mapping for all 11 proposed `DocxConversionError` codes.
- Unknown error codes fall back to a generic message.
- The UI no longer displays arbitrary `error.message` text from an exception. This prevents untrusted upstream text from being copied into user-facing status.
- The progress stage list marks the failing stage as failed and leaves later stages pending.
- Error stage values are accepted only from the known stage list and never treated as `completed`.
- The file drop area can receive keyboard focus and opens the file picker with Enter or Space.
- Added a visible failure style and focus indicator.
- The mock now isolates rejected asynchronous `onProgress` callbacks as well as synchronous callback exceptions.
- The mock returns a sanitized source basename in `result.input.fileName` and a safe PDF output basename.

## Validation and tests

- The shared local DOCX validator now checks the ZIP package for both `[Content_Types].xml` and `word/document.xml`, in addition to requiring a browser `File`, a `.docx` extension, and non-empty content.
- MIME type remains advisory.
- The validator does not extract or display document text. This package check is a structural sanity check, not a complete security or compatibility guarantee.
- Added tests for the complete error-message mapping, unknown-code fallback, valid/missing DOCX package entries, malformed ZIP data, and asynchronous progress callback rejection.

## Files changed

- `src/js/documents/docx-conversion-error-messages.js`
- `src/js/documents/docx-file-validator.js`
- `src/js/documents/docx-to-pdf-mock.js`
- `src/js/ui/docx-to-pdf-prototype.js`
- `src/styles/docx-to-pdf-prototype.css`
- `tests/docx-conversion-error-messages.test.js`
- `tests/docx-file-validator.test.js`
- `tests/docx-to-pdf-mock.test.js`

CI evidence: run #1 on commit `a41cb5b5498acaa7c133a3b594686a22d4dbf226`, 2026-12-28. All 246 tests passed and the Vite production build succeeded. The build retains the existing large-chunk advisory for HEIC/PDF-related assets. Browser QA remains pending.

## Verification checklist

- [x] `npm test` — GitHub Actions run #1 passed, 246/246 tests.
- [x] `npm run build` — GitHub Actions run #1 succeeded.
- [ ] Run the development-only DOCX workspace in a browser.
- [ ] Verify every known error code displays its mapped user-facing message.
- [ ] Verify an unknown error displays only the generic fallback and does not expose exception text.
- [ ] Verify the failed stage is marked and no `completed` stage is shown after failure.
- [ ] Verify keyboard focus, Enter, and Space on the drop area.
- [ ] Verify drag/drop and file picker still work.
- [ ] Verify a valid DOCX package passes and a renamed non-DOCX ZIP is rejected.
- [ ] Verify the async progress callback rejection does not interrupt the mock workflow.
- [ ] Verify preview/download Object URL cleanup remains correct.
- [ ] Verify existing production workspaces remain unaffected and no DOCX production entry is exposed.
- [ ] Check browser console for new errors.

## Boundary

The mock still returns a synthetic PDF fixture. The prototype does not convert DOCX content, does not establish layout fidelity, and does not approve LibreOffice WASM. No Cancel action, production navigation, supported-format registry change, or production engine dependency is included.
