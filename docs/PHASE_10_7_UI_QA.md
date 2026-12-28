# Phase 10.7 — Complete Mock Workflow UI QA

**Owner:** Andra (andra-gs)  
**Branch:** `phase-10-docx-ui`  
**Status:** QA checklist prepared; real-browser execution is pending.  
**Scope:** Experimental UI prototype only. The PDF is synthetic and does not contain converted DOCX content.

## 1. Prepare the application

- [ ] Check out and pull the latest `phase-10-docx-ui` branch.
- [ ] Run `npm ci`.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Run `npm run dev`.
- [ ] Open the local Vite application.
- [ ] Confirm the development-only DOCX to PDF workspace is available in development.
- [ ] Confirm the production build does not expose DOCX navigation or a supported-format entry.

## 2. Document selection and validation

- [ ] Select a real modern `.docx` file using the file picker.
- [ ] Confirm the selected filename and file size appear.
- [ ] Confirm an empty or generic browser MIME type does not reject an otherwise valid package.
- [ ] Drop a valid DOCX into the drop area and confirm the same validation result.
- [ ] Select a legacy `.doc` file and confirm rejection.
- [ ] Select an empty `.docx` file and confirm rejection.
- [ ] Rename an ordinary ZIP or text file to `.docx` and confirm rejection when required package entries are absent.
- [ ] Replace a valid selected file with an invalid file and confirm the previous valid selection remains.
- [ ] Replace it with another valid DOCX and confirm the latest file is displayed.
- [ ] Remove the selected document and confirm the selection, conversion panel, and previous result clear.
- [ ] Confirm the validator does not display or upload document text.

## 3. Mock conversion workflow

- [ ] Select a valid DOCX and start the mock conversion.
- [ ] Confirm all six stages appear in order: validating input, checking runtime, loading engine, converting, validating output, completed.
- [ ] Confirm progress remains indeterminate and no percentage is fabricated.
- [ ] Confirm the Convert button cannot start a second operation while one is active.
- [ ] Confirm file selection, replacement, and removal are disabled during the operation.
- [ ] Confirm the completed result is clearly described as a simulation.
- [ ] Confirm the UI states that the synthetic PDF does not contain content converted from the selected DOCX.
- [ ] Confirm no Cancel control is displayed.

## 4. Preview, download, and result lifecycle

- [ ] Confirm the PDF preview is hidden before successful mock completion.
- [ ] Confirm the preview displays the synthetic fixture label and synthetic content.
- [ ] Confirm the open-in-new-tab fallback points to the same PDF Blob.
- [ ] Confirm the download link appears only after the mock result passes UI validation.
- [ ] Download the PDF and confirm its filename ends in `.pdf`.
- [ ] Open the downloaded PDF in a PDF viewer and confirm it is a readable one-page synthetic fixture.
- [ ] Confirm the preview, open-in-new-tab fallback, and download link share the same active Object URL.
- [ ] Clear the result and confirm preview and download controls disappear while the selected DOCX remains.
- [ ] Run the simulation again and confirm a new result can be created.
- [ ] Replace or remove the selected DOCX and confirm the previous result is cleared.
- [ ] Start a new simulation and confirm the previous result is cleared before the new result appears.
- [ ] Navigate away and confirm the temporary Object URL is revoked.
- [ ] If the browser restores the page from its back-forward cache, confirm the preview and download links reconnect to a newly created URL.

## 5. Error handling and accessibility

- [ ] Submit an invalid DOCX and confirm the UI displays the mapped `INVALID_FILE` message.
- [ ] Confirm the error display includes a known code but does not expose arbitrary exception text.
- [ ] Confirm the failing stage is visibly marked as failed and later stages remain pending.
- [ ] Confirm no failure path displays `completed`.
- [ ] Confirm all 11 error-code messages and unknown-code fallback pass the automated unit tests.
- [ ] Use Tab to focus the drop area and confirm a visible focus indicator.
- [ ] Press Enter and Space while the drop area is focused and confirm the file picker opens.
- [ ] Confirm the browse and remove buttons have clear keyboard focus indicators.
- [ ] Confirm status and error messages are announced through the live status region.
- [ ] Confirm reduced-motion preferences disable non-essential progress animation.

The mock does not expose a public way to force each runtime error code from the browser. Codes that cannot occur in the mock are covered by the pure message-mapping unit tests; do not add undocumented mock options solely to force UI states.

## 6. Responsive and theme checks

- [ ] Verify the workspace at desktop width.
- [ ] Verify the workspace at a narrow mobile viewport.
- [ ] Confirm the stage list, file card, result actions, and PDF preview do not overflow horizontally.
- [ ] Verify the workflow in light theme.
- [ ] Verify the workflow in dark theme.
- [ ] Switch themes during an idle state and confirm styling remains correct.
- [ ] Confirm the preview and download actions remain usable in both themes.

## 7. Regression and privacy checks

- [ ] Verify Image Format Converter still accepts and converts supported image files.
- [ ] Verify Images to PDF remains functional.
- [ ] Verify PDF to Image remains functional.
- [ ] Check the browser console for new errors or unhandled promise rejections.
- [ ] Inspect the Network panel during DOCX selection and mock conversion. Confirm no DOCX content is sent to a remote endpoint.
- [ ] Confirm no production navigation or supported-format registry was changed.
- [ ] Confirm no LibreOffice WASM runtime is loaded by this UI mock.
- [ ] Confirm no production conversion claim appears in the UI.

## 8. QA record

| Field | Result |
|---|---|
| Test date | Pending |
| Browser/version | Pending |
| Operating system/device | Pending |
| Viewport sizes | Pending |
| Light/dark theme | Pending |
| File selection and validation | Pending |
| Mock progress workflow | Pending |
| Preview and download | Pending |
| Error/accessibility checks | Pending |
| Object URL cleanup | Pending |
| Existing-workspace regression | Pending |
| Network/privacy check | Pending |
| Console result | Pending |
| Overall result | Pending |

## Exit criteria

Phase 10.7 is complete only after all applicable browser checks pass and the QA record is filled with actual observations. A passing mock UI QA does not approve LibreOffice WASM or establish DOCX layout fidelity. The real engine, reference-PDF fidelity, memory, cleanup, browser compatibility, and production release gates remain separate.
