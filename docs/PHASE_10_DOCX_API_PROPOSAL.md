# Phase 10 — DOCX-to-PDF API Proposal

**Status:** Draft for Andra/Farrel review. This is a UI integration proposal, not an approved production API.
**Branch:** `phase-10-docx-engine`
**Engine candidate:** LibreOffice WASM `v0.2.0`
**Scope:** One local `.docx` file to one local PDF Blob. Legacy `.doc` is unsupported.

## 1. Contract goals

- Keep the input document, converted bytes, and output PDF on the user's device.
- Keep the DOCX engine separate from the raster image conversion registry.
- Give Farrel a stable shape for building the workflow UI against a mock.
- Do not expose behavior that the current upstream runtime cannot guarantee.
- Keep engine-specific details behind the document adapter so the candidate can be replaced after the Go/No-Go gate.

This proposal does not approve LibreOffice WASM for production. The runtime remains a research candidate.

## 2. Proposed public API

```js
const result = await convertDocxToPdf(file, {
  onProgress(event) {
    // Update the workflow status from event.stage and event.message.
  }
});
```

### Input

- `file`: one browser `File` object.
- The first version accepts one `.docx` file per operation.
- Validate the filename extension and non-empty content. MIME type may be empty or unreliable, so it must not be the only validation signal.
- Enforce a maximum input size only after representative-device measurements establish a defensible limit. Until then, the UI must not invent or advertise a numeric limit.
- Do not accept a remote URL, server identifier, or upload destination.

### Options

| Option | Type | Required | Meaning |
|---|---|---:|---|
| `onProgress` | `(event) => void` | No | Receives coarse workflow-stage updates. Callback exceptions must not fail conversion. |

No `AbortSignal` or cancellation option is proposed for the first adapter. The pinned upstream `convert()` API has no cancellation method. Removing its iframe is not yet proven to reclaim memory safely. The UI must not show a working Cancel action until a tested cancellation strategy exists.

### Progress event

```ts
type DocxConversionStage =
  | "validating-input"
  | "checking-runtime"
  | "loading-engine"
  | "converting"
  | "validating-output"
  | "completed";

type DocxConversionProgress = {
  stage: DocxConversionStage;
  message: string;
  progress: null;
};
```

Progress is intentionally indeterminate. The current upstream wrapper does not expose reliable conversion percentages. The UI should show a spinner or indeterminate progress indicator and the current stage. Do not fabricate percentages.

### Successful result

```ts
type DocxConversionResult = {
  blob: Blob; // type: "application/pdf"
  fileName: string; // source basename with .pdf extension
  input: {
    fileName: string;
    size: number;
  };
  output: {
    size: number;
  };
  engine: {
    name: "LibreOffice WASM";
    version: "v0.2.0";
  };
  durationMs: number;
};
```

The engine returns a Blob, not an object URL. The UI owns preview/download URLs and must revoke them when the result is replaced, removed, or the workflow is destroyed. Page count is intentionally omitted until a verified PDF metadata step is part of the engine contract.

## 3. Error contract

Expose a typed `DocxConversionError` with:

```ts
type DocxConversionErrorCode =
  | "INVALID_FILE"
  | "UNSUPPORTED_BROWSER"
  | "RUNTIME_ASSET_MISSING"
  | "RUNTIME_INIT_FAILED"
  | "CONVERSION_FAILED"
  | "OUTPUT_MISSING"
  | "INVALID_PDF_OUTPUT"
  | "TIMEOUT"
  | "RESOURCE_EXHAUSTED"
  | "ENGINE_BUSY"
  | "INTERNAL_ERROR";

type DocxConversionError = Error & {
  name: "DocxConversionError";
  code: DocxConversionErrorCode;
  stage: DocxConversionStage;
};
```

UI behavior:
- Map each known code to a concise user-facing message.
- Keep technical details in diagnostics/console output, not in the main error message.
- Never display document text or document contents in logs.
- A failed operation must not leave a stale preview or download URL.
- Treat unknown exceptions as `INTERNAL_ERROR` at the adapter boundary.

The exact code mapping can be refined after the harness records real failure modes.

## 4. Runtime behavior and limits

- Feature-detect both `WebAssembly.Suspending` and `WebAssembly.promising` before initializing the pinned runtime.
- Load the runtime on demand from same-origin local assets. Do not include the large WASM assets in the initial application bundle.
- Pass one input to the upstream adapter: `convert([{ name, bytes }], "pdf")`.
- Permit one active conversion job at a time. The UI should disable starting another job while one is active.
- Validate that an output exists, has non-zero bytes, and begins with the PDF signature `%PDF-`. Set the resulting Blob MIME type to `application/pdf`.
- Surface the upstream timeout as `TIMEOUT`. The pinned wrapper's documented default timeout is 10 minutes; this is not a recommended user wait target and must be revisited after measurement.
- Do not claim a hard memory limit or guaranteed cleanup until measured on target browsers/devices.
- Do not claim cancellation. A page/workspace close must not be presented as proof that the underlying runtime stopped.

## 5. UI integration responsibilities

Farrel can build the workflow UI against a mock implementing this proposal:

1. File selection and drag/drop for a single DOCX.
2. File validation state and unsupported-file feedback.
3. Loading and conversion states using indeterminate progress.
4. Success state with PDF preview and local download.
5. Typed error states.
6. Replacement/removal behavior that revokes UI-owned object URLs.
7. Responsive, keyboard-accessible, light/dark UI.

The UI prototype must be visibly marked as experimental and must not be connected to the production navigation or supported-format registry before a Go decision.

Andra owns:
- Runtime adapter and feature detection.
- Input/output validation and typed engine errors.
- Runtime lifecycle and serialization.
- Fixture corpus, reference PDFs, fidelity evaluation, performance/memory/privacy checks.
- Final Go/No-Go recommendation and updates to this contract based on measured behavior.

## 6. Questions to resolve before approval

- What input-size ceiling is safe on the lowest supported device?
- What browser/version matrix will the project support?
- What fidelity threshold is acceptable for each fixture category?
- Does the runtime release memory after success, timeout, and failure?
- Is there a safe, testable cancellation strategy? If not, cancellation remains unavailable.
- Are runtime redistribution and bundled-font license obligations acceptable?
- Does Farrel agree with the proposed progress stages, result shape, and error codes?

## 7. Approval and integration sequence

1. Farrel reviews this proposal and records requested changes.
2. Andra completes the runtime and fixture feasibility checks.
3. Both owners agree on the final contract and fidelity threshold.
4. Andra implements/tests the engine adapter only if the Go gate passes.
5. Merge the engine PR first.
6. Farrel updates the UI branch from latest `main`, replaces the mock with the approved engine API, and completes UI/browser QA.
7. Do not add DOCX-to-PDF to the supported-format list until the complete release gate passes.

## 8. Current limitations

This proposal is based on the pinned LibreOffice WASM `v0.2.0` source review. The release uses a LibreOffice 27.2 alpha core, contains about 80.4 MB of compressed runtime assets, and has an upstream-reported memory footprint of roughly 1 GB per active job. Those are source/release findings and upstream-reported figures, not measurements from this application. The current project has one owner-reported localhost smoke test, but browser compatibility, performance, memory, privacy/network behavior, cleanup, and visual fidelity remain unverified.
