# Phase 10 — DOCX-to-PDF API Proposal

**Status:** Working contract for the experimental UI mock. It is not an approved production API.
**Branch:** `phase-10-docx-engine`
**Engine candidate:** LibreOffice WASM `v0.2.0`
**Scope:** One local `.docx` file to one local PDF Blob. Legacy `.doc` is unsupported.

## 1. Contract goals

- Keep the input document, converted bytes, and output PDF on the user's device.
- Keep the DOCX engine separate from the raster image conversion registry.
- Keep the experimental workflow UI aligned with a stable mock API shape.
- Do not expose behavior that the current upstream runtime cannot guarantee.
- Keep engine-specific details behind the document adapter so the candidate can be replaced after the Go/No-Go gate.

This proposal does not approve LibreOffice WASM for production. The runtime remains a research candidate.

## 2. Proposed public API

```ts
type DocxConversionOptions = {
  onProgress?: (event: DocxConversionProgress) => void;
};

async function convertDocxToPdf(
  file: File,
  options?: DocxConversionOptions
): Promise<DocxConversionResult>;
```

### Input

- `file` must be a browser `File` instance. The first version accepts one `.docx` file per operation; legacy `.doc` is unsupported.
- Reject missing/invalid File objects, empty files, and files whose filename does not end in `.docx` (case-insensitive).
- Do not trust the extension or MIME type alone. Inspect the ZIP container signature and verify that the archive contains the minimum expected DOCX package entries, including `[Content_Types].xml` and `word/document.xml`. This is a structural sanity check, not a complete security or document-validity guarantee.
- MIME type is advisory because browsers may return an empty or inconsistent value.
- Enforce a maximum input size only after representative-device measurements establish a defensible limit. Until then, the UI must not invent or advertise a numeric limit.
- Do not accept a remote URL, server identifier, or upload destination.

### Options

| Option | Type | Required | Meaning |
|---|---|---:|---|
| `onProgress` | `(event: DocxConversionProgress) => void` | No | Receives coarse workflow-stage updates. |

The adapter must isolate progress notification from conversion. If `onProgress` throws or returns a rejected promise, swallow that callback failure and continue conversion. Callback failures must not be converted into `DocxConversionError` and must not replace a conversion result or conversion error.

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

The stage order is fixed and sequential:

1. `validating-input`
2. `checking-runtime`
3. `loading-engine`
4. `converting`
5. `validating-output`
6. `completed`

A stage may be omitted only when the operation fails before reaching it. Do not emit later stages after a failure. Emit `completed` exactly once, and only after the output PDF passes validation and the successful result metadata has been prepared. Progress is intentionally indeterminate. Do not fabricate percentages.

### Successful result

```ts
type DocxConversionResult = {
  blob: Blob; // type: "application/pdf"
  fileName: string; // sanitized source basename with .pdf extension
  input: {
    fileName: string; // sanitized source basename, without a path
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

Filename handling:
- Treat `File.name` as an untrusted display string. Never use a source path or directory component.
- Normalize path separators and take only the final basename, then remove control characters and unsafe path/reserved filename characters.
- Remove the final `.docx` extension case-insensitively and append `.pdf`.
- If sanitization produces an empty basename, use `converted-document.pdf`.
- Do not expose local filesystem paths in the result or diagnostics.

`durationMs` measures the total elapsed wall-clock time from entry into `convertDocxToPdf()` until the output has passed PDF validation and the result is ready to return. It includes input validation, runtime checks/initialization, conversion, and output validation. It excludes later UI preview or download activity.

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

type DocxConversionErrorStage = Exclude<
  DocxConversionStage,
  "completed"
>;

type DocxConversionError = Error & {
  name: "DocxConversionError";
  code: DocxConversionErrorCode;
  stage: DocxConversionErrorStage;
};
```

Error normalization rules:
- Every exception crossing the adapter boundary must be returned as a `DocxConversionError`.
- Preserve an existing `DocxConversionError` without changing its code or stage.
- Map recognized upstream timeout signals to `TIMEOUT`; map explicit memory/resource exhaustion signals to `RESOURCE_EXHAUSTED`. Do not infer resource exhaustion merely from a generic timeout or an unclassified WASM failure.
- Map other upstream conversion exceptions to `CONVERSION_FAILED` when they occur during `converting`.
- Map unclassified exceptions to `INTERNAL_ERROR` at the stage where they occurred.
- The error stage must identify the active operation stage and must never be `completed`.
- Keep the original exception only as an internal diagnostic cause where supported. Do not include DOCX contents, extracted text, document XML, or other document-derived content in the public error message or logs.
- User-facing messages must be selected from the error code, not copied from arbitrary upstream exception text.

UI behavior:
- Map each known code to a concise user-facing message.
- Keep technical details in diagnostics/console output, not in the main error message.
- Never display document text or document contents in logs.
- A failed operation must not leave a stale preview or download URL.

## 4. Runtime behavior and limits

- Feature-detect both `WebAssembly.Suspending` and `WebAssembly.promising` before initializing the pinned runtime.
- Load the runtime on demand from same-origin local assets. Do not include the large WASM assets in the initial application bundle.
- Pass one input to the upstream adapter: `convert([{ name, bytes }], "pdf")`.
- Permit one active conversion job at a time. The UI should disable starting another job while one is active.
- Validate that an output exists and has non-zero bytes. Validate that the PDF can actually be parsed/read by a PDF parser, including a readable document structure and page tree. A MIME type or `%PDF-` signature check alone is insufficient. The result Blob must use `application/pdf`.
- Surface the upstream timeout as `TIMEOUT`. The pinned wrapper documents a default timeout of 10 minutes. This timeout is currently understood as the upstream conversion-call timeout; runtime asset loading and initialization are separate stages and are not included unless the wrapper's implementation proves otherwise. Verify the exact timer boundary against the pinned source and record it in the runtime QA before relying on this behavior.
- `durationMs` is the end-to-end API duration defined in the result contract above; it is distinct from the upstream conversion timeout.
- Do not claim a hard memory limit or guaranteed cleanup until measured on target browsers/devices.
- Cleanup must be checked and recorded separately for success, conversion failure, initialization failure, and timeout. Current cleanup/reclamation behavior is **unverified**. Do not claim that iframe removal or object disposal guarantees WASM memory reclamation until browser measurements support that claim.
- Do not claim cancellation. A page/workspace close must not be presented as proof that the underlying runtime stopped.
## 5. UI integration responsibilities

The experimental workflow UI uses a mock implementing this proposal:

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
- Does the mock implementation remain aligned with the documented progress stages, result shape, and error codes?

## 7. Approval and integration sequence

1. Andra maintains this working contract and updates it when feasibility evidence changes the API requirements.
2. Andra completes the runtime and fixture feasibility checks.
3. The production contract and fidelity threshold are finalized only after the technical feasibility gate passes.
4. Andra implements/tests the engine adapter only if the Go gate passes.
5. Merge the engine PR first.
6. The UI branch is updated from the latest approved engine integration, the mock is replaced with the approved engine API, and UI/browser QA is completed.
7. Do not add DOCX-to-PDF to the supported-format list until the complete release gate passes.

## 8. Current limitations

This proposal is based on the pinned LibreOffice WASM `v0.2.0` source review. The release uses a LibreOffice 27.2 alpha core, contains about 80.4 MB of compressed runtime assets, and has an upstream-reported memory footprint of roughly 1 GB per active job. Those are source/release findings and upstream-reported figures, not measurements from this application. The current project has one owner-reported localhost smoke test, but browser compatibility, performance, memory, privacy/network behavior, cleanup, and visual fidelity remain unverified.
