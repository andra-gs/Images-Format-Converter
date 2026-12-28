# Phase 10.3 — Conversion Workflow and Indeterminate Progress UI

**Owner:** FarrelPtrv  
**Branch:** `phase-10-docx-ui`  
**Status:** Complete; owner confirmed automated tests, production build, and browser QA passed.  
**Scope:** Experimental development-only prototype using the local mock API. No production conversion.

## Objective

Connect the validated DOCX selection from Phase 10.2 to a visible conversion workflow. The UI must communicate progress honestly without inventing percentage completion and must prevent overlapping conversion runs.

## Implemented behavior

- Show the `Convert to PDF` action only after a DOCX passes the Phase 10.2 basic checks.
- Invoke the existing `convertDocxToPdf(file, { onProgress })` mock API.
- Display all six agreed stages: validating input, checking runtime, loading engine, converting, validating output, and completed.
- Use an indeterminate progress indicator; no percentage is displayed because the API reports `progress: null`.
- Display the current stage and its explanatory message, with completed/current/pending stage states.
- Disable file selection, replacement, removal, and repeated conversion while a run is active. No Cancel control is provided.
- On mock completion, display a clearly labeled synthetic-result state and output metadata.
- On failure, display the normalized error code, stage, and message and allow retry.
- Keep the existing valid DOCX selection when a replacement file is rejected.

## Prototype boundary

The mock API creates a synthetic PDF fixture and does not convert DOCX content. The completion state is explicitly labeled as a simulation. No PDF preview or download is included in 10.3; preview belongs to 10.4 and result management belongs to 10.5. No document content is uploaded or sent to a remote service. The mock's short stage pacing exists only to make progress states observable during UI development.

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
- [x] Select a valid DOCX and confirm the Convert to PDF button appears.
- [x] Start the simulation and confirm all six stages appear in order.
- [x] Confirm the progress indicator is indeterminate and no percentage is shown.
- [x] Confirm the action cannot be started twice while it is running.
- [x] Confirm file replacement and removal controls are unavailable during the run.
- [x] Confirm the final state clearly says this is a synthetic mock result, not a real conversion.
- [x] Confirm a failed run displays its error code/stage/message and can be retried (where a failure can be induced in the available test harness).
- [x] Confirm existing Image Format Converter, Images to PDF, and PDF to Image workspaces remain functional.
- [x] Confirm no new browser-console errors.

## Exit criteria

Phase 10.3 is complete only after owner-run automated tests, production build, and browser QA pass. PR #18 was closed unmerged on 2026-12-28; a new PR will be created after Phase 10.7 and final QA until Phase 10.7 and final verification are complete.
