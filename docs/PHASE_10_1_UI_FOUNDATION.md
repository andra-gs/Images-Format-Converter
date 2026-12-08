# Phase 10.1 — Workflow UI Foundation and Mock API

**Owner:** FarrelPtrv  
**Branch:** `phase-10-docx-ui`  
**Status:** Foundation implementation committed to this branch; local automated tests and production build have not yet been run.  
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

- [ ] `npm test`
- [ ] `npm run build`
- [ ] Confirm the mock remains unreferenced by production navigation and supported-format registry.
- [ ] Confirm no DOCX file bytes or document text are sent over the network.
- [ ] Review API alignment with the latest jointly approved Phase 10 contract before production integration.

## Exit criteria

Phase 10.1 is complete only after automated tests and build pass, the branch is reviewed, and the mock isolation is confirmed. Browser workflow checks belong to later UI phases.
