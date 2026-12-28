# Phase 10.4 — Synthetic PDF Preview

**Owner:** FarrelPtrv  
**Branch:** `phase-10-docx-ui`  
**Status:** Complete; owner confirmed automated tests, production build, and browser QA passed.  
**Scope:** Development-only DOCX prototype using the local mock API. No production DOCX conversion.

## Objective

Display the PDF Blob returned by the Phase 10.1–10.3 mock workflow inside the experimental workspace. The preview must make it unmistakable that the PDF is a synthetic fixture and not a rendering of the selected DOCX.

## Implemented behavior

- Upgrade the mock fixture to a small, structurally valid, one-page PDF with visible synthetic-preview text and a correct cross-reference table.
- Validate the returned result in the UI before previewing: non-empty Blob, `application/pdf` MIME type, and `%PDF-` signature.
- Display the PDF in an embedded browser PDF viewer with an accessible iframe title.
- Provide an "open in new tab" fallback if the embedded viewer is unavailable.
- Label the preview as a synthetic fixture and explain that it contains no content from the selected DOCX.
- Keep preview hidden until the mock workflow succeeds. Hide and clear it when a new valid file is selected, a new simulation begins, or the selected document is removed.
- Revoke the temporary preview Object URL when the preview is cleared or the page is left. Recreate it if the page returns from the back-forward cache.
- Do not add a PDF download action in this subphase; result/download management belongs to Phase 10.5.

## Prototype boundary

The PDF is generated entirely by the local mock. It is not converted from, derived from, or populated with the selected DOCX content. No document content is uploaded or sent to a remote service. This preview does not demonstrate DOCX layout fidelity or engine capability.

## Files

- `src/js/ui/docx-to-pdf-prototype.js`
- `src/styles/docx-to-pdf-prototype.css`
- `src/js/documents/docx-to-pdf-mock.js`
- `tests/docx-to-pdf-mock.test.js`

## Verification checklist

- [x] `npm test`
- [x] `npm run build`
- [x] Run `npm run dev` and open the normal app home page.
- [x] Open the development-only DOCX to PDF workspace.
- [x] Select a valid DOCX and complete the mock workflow.
- [x] Confirm the embedded preview displays the one-page synthetic PDF.
- [x] Confirm the page visibly says "SYNTHETIC PDF PREVIEW" and does not display DOCX content.
- [x] Confirm the preview is not visible before a successful simulation.
- [x] Confirm starting another simulation clears the previous preview before the new result appears.
- [x] Confirm selecting a different valid DOCX clears the previous preview.
- [x] Confirm removing the selected DOCX clears the preview.
- [x] Confirm the "open in a new tab" fallback points to the same synthetic PDF.
- [x] Confirm no download control has been added prematurely.
- [x] Confirm no new browser-console errors and existing workspaces remain functional.

## Exit criteria

Phase 10.4 is complete only after owner-run automated tests, production build, and browser QA pass. PR #18 was closed unmerged on 2026-12-28; a new PR will be created after Phase 10.7 and final QA until Phase 10.7 and the complete UI QA gate are finished.
