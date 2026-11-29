# Phase 9.6 — PDF UI-only verification checklist

This checklist applies to branch `phase-9-pdf-ui` before Phase 9.7 production-engine integration.

## Automated checks

Run from the repository root:

- [ ] `npm test`
- [ ] `npm run build`
- [ ] Confirm the test suite includes:
  - `tests/pdf-to-image-mock.test.js`
  - `tests/pdf-file-validation.test.js`
  - `tests/pdf-to-image-adapter.test.js`

The assistant has committed the tests but has not executed them in a local checkout. Do not mark these boxes complete until they are run against the current branch.

## 9.6.1 — Loading and document queue

- [ ] Add a valid unprotected PDF.
- [ ] Add multiple PDFs in one selection.
- [ ] Add files through drag-and-drop.
- [ ] Confirm loading progress is shown and the document queue updates.
- [ ] Remove one document and confirm its pages disappear.
- [ ] Clear all documents and confirm the empty state returns.
- [ ] Confirm **Export configuration** is hidden while the queue is empty.
- [ ] Add a valid PDF and confirm **Export configuration** appears only after it is successfully added.
- [ ] Remove the last queued PDF and confirm **Export configuration** is hidden again.
- [ ] Confirm there is no **Cancel opening** control.
- [ ] Confirm page selection, page reordering, preview cancellation, and export cancellation remain available.

## 9.6.2 — Password-protected PDF flow

The mock-only protected fixture marker is:
`%MOCK-ENCRYPTED:PASSWORD=<value>`

It must appear after the mock PDF header. This marker exists only to test the UI callback; it is not a real encrypted PDF and must never be used as evidence of production decryption support.

- [ ] Add an unprotected PDF and confirm no password dialog appears.
- [ ] Add a mock protected fixture and confirm the password dialog appears.
- [ ] Enter the correct fixture password and confirm the document opens.
- [ ] Enter an incorrect password, then the correct password, and confirm retry works.
- [ ] Choose Cancel and confirm the document is not added.
- [ ] Press Escape and confirm the dialog closes without adding the document.
- [ ] Confirm the password field is cleared after the dialog closes.

## 9.6.3 — Validation and errors

- [ ] Reject empty files.
- [ ] Reject non-PDF files.
- [ ] Reject files above 50 MiB.
- [ ] Reject malformed PDF content even when the extension is `.pdf`.
- [ ] Confirm duplicate selection does not add a second queue entry.
- [ ] Confirm one invalid file does not prevent valid files in the same batch from opening.
- [ ] Confirm error messages identify the affected filename and remain readable.

## 9.6.4 — Lifecycle and resource cleanup

- [ ] Remove a document and confirm its session is destroyed.
- [ ] Clear all documents and confirm all sessions are destroyed.
- [ ] Replace or clear previews and confirm old preview Object URLs are revoked.
- [ ] Clear export results and confirm old export Object URLs are revoked.
- [ ] Cancel preview/export and confirm temporary ImageData references are released.
- [ ] Navigate away and confirm active operations are aborted and remaining sessions/Object URLs are cleaned up.
- [ ] Confirm repeated cleanup does not call a session's destroy method more than once.

## 9.6.5 — Mock integration boundary

- [ ] Confirm `src/js/documents/pdf-to-image.js` exports only the isolated mock during Phase 9.6.
- [ ] Confirm the PDF UI does not import PDF.js directly.
- [ ] Confirm the mock does not claim to render real PDF page content.
- [ ] Confirm no production-engine dependency or integration is introduced during Phase 9.6.

## Phase 9.6 completion gate

Phase 9.6 is complete only after the automated checks and browser checklist above pass on the latest branch. Real encrypted PDFs, real PDF rendering, production limits, and PDF.js behavior belong to Phase 9.7/9.8 after the engine branch is synchronized.
