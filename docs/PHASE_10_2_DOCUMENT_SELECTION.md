# Phase 10.2 — Document Selection and Basic Validation

**Owner:** Andra (andra-gs), following UI workstream handover.  
**Branch:** `phase-10-docx-ui`  
**Status:** Complete — owner-reported automated tests, production build, and browser QA passed on 2026-12-11.  
**Scope:** Isolated experimental prototype only. No production navigation or real DOCX conversion.

## Objective

Provide a small browser-only workflow for selecting one modern DOCX document and giving clear feedback when the selected file does not meet the basic input requirements.

## Implemented behavior

- Select one file through the file picker or drag-and-drop.
- Display the selected filename, file size, DOCX label, and MIME type when available.
- Remove the selected document or replace it with another selection.
- Show local validation progress and readable validation feedback.
- Prevent a stale asynchronous validation result from replacing a newer selection.
- Keep the prototype out of production navigation. During local Vite development, access it through a development-only `DOCX to PDF` workspace option on the normal application home page. The option is omitted from production builds.

## Validation contract

The shared `inspectDocxFile(file)` helper checks:

1. Input is a Blob/File-like browser object with a filename.
2. Filename ends in `.docx` (case-insensitive).
3. File size is greater than zero.
4. The ZIP package contains `[Content_Types].xml` and `word/document.xml`.
5. MIME type is informational only because browsers may report it as empty or generic.

Legacy `.doc` files are rejected. The required-entry check is a structural sanity check. It does not prove that the full OOXML package is valid, complete, safe, or supported. Full validation remains the responsibility of the eventual engine adapter.

## Files

- `src/js/documents/docx-file-validator.js`
- `src/js/ui/docx-to-pdf-prototype.js`
- `src/styles/docx-to-pdf-prototype.css`
- `tests/docx-to-pdf-prototype.html`
- `tests/docx-file-validator.test.js`
- `src/js/documents/docx-to-pdf-mock.js` now reuses the shared validator.

## Verification checklist

- [x] `npm test` — owner-reported passing, 0 failed.
- [x] `npm run build` — owner-reported successful.
- [x] Open the normal development app at `http://localhost:5173` and select the development-only DOCX to PDF workspace.
- [x] Select a valid DOCX and confirm filename, size, and package-validation success appear.
- [x] Drop a valid DOCX and confirm the same behavior.
- [x] Select a `.doc` file and confirm it is rejected.
- [x] Select a ZIP file renamed to `.docx` without the required DOCX package entries and confirm it is rejected.
- [x] Select an empty `.docx` file and confirm it is rejected.
- [x] Confirm an empty or generic MIME type does not reject a valid DOCX.
- [x] Replace a selected file and confirm only the latest valid selection is shown.
- [x] Remove the selected document and confirm the selected-file card clears.
- [x] Confirm no document contents are sent over the network.
- [x] Confirm the production app has no DOCX navigation or conversion entry point.

## Boundary

No PDF preview, conversion progress, output Blob, download, or real conversion engine is part of 10.2. These belong to later prototype subphases and remain mock-only until the research gate is passed.
