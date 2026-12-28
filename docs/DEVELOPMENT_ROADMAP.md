# Development Roadmap

The project will be developed in phases. Complete and test a phase before treating the next phase as active.

## Phase 0: Project foundation

Tasks:
- [x] Create GitHub repository.
- [x] Initialize Vite with Vanilla JavaScript.
- [x] Add initial package scripts.
- [x] Create a maintainable initial source structure.
- [x] Add base CSS variables and reset.
- [x] Decide styling approach: plain CSS.
- [x] Add Lucide through NPM.
- [x] Install dependencies and confirm package-lock.json is committed (verified in the GitHub repository).
- [x] Confirm the application runs on localhost (user-confirmed).
- [x] Verify the production build with `npm run build` (user-confirmed on 2026-11-17).

Deliverable: a working project skeleton.

## Phase 1: UI development

Tasks:
- [x] Navbar and application branding.
- [x] Hero section and local-processing explanation.
- [x] Upload workspace.
- [x] File picker interaction.
- [x] Drag-and-drop interaction.
- [x] File queue layout.
- [x] Preview component.
- [x] Conversion settings panel (interface only)
- [x] Custom accessible output-format dropdown with controlled option spacing
- [x] Startup skeleton to prevent unstyled content flash.
- [x] Results component (empty state only).
- [x] Light theme.
- [x] Dark theme.
- [x] Theme persistence preference, if implemented.
- [x] Responsive desktop and mobile layouts (user-confirmed).
- [x] Basic accessibility and keyboard interaction (user-confirmed).
- [x] Verify settings/results visibility and custom format selection on desktop and mobile (user-confirmed).
- [x] Verify quality slider visibility and value updates (user-confirmed).
- [x] Verify custom dropdown mouse and keyboard interactions (user-confirmed).
- [x] Verify startup skeleton prevents an unstyled-content flash (user-confirmed).
- [x] Verify startup skeleton follows the selected light/dark theme (owner-confirmed on 2026-12-08).
- [x] Verify both panels disappear after clearing the file queue (user-confirmed).
- [x] Run a fresh production build after the latest UI changes (user-confirmed).

Deliverable: complete interface with file-selection and conversion-settings controls. Conversion execution remains in Phase 2.

## Phase 2: Core conversion engine (MVP)

Tasks:
- [x] File validation and signature detection (implementation exists; full manual verification remains part of QA).
- [x] Capability registry separating input decoding from output encoding (automated tests passed; user-confirmed).
- [x] Browser image decoding for PNG, JPEG, WebP, and BMP (user-confirmed successful real-file tests).
- [x] PNG output (encoder, conversion service, and UI flow; user verified PNG, JPEG, WebP, and BMP inputs convert successfully, output opens as PNG, dimensions and PNG transparency are preserved, filenames use .png, downloads work, and multiple files convert independently).
- [x] JPEG output (encoder, conversion service, quality control, white compositing for transparency, and main-interface download; user verified real-file conversion).
- [x] WebP output (encoder, conversion service, quality control, and main-interface download; user verified PNG, JPEG, WebP, and BMP inputs, transparency, MIME type, dimensions, preview, download, and unsupported-browser error handling).
- [x] BMP encoder (user verified PNG, JPEG, WebP, and BMP inputs; output opens, dimensions match, and transparent pixels become white).
- [x] Blob result generation for PNG, JPEG, WebP, and BMP output.
- [x] Output signature validation, reopening/decoding, and dimension checks for implemented formats.
- [x] Individual downloads for implemented output formats.
- [x] Per-file conversion error results.

Deliverable: reliable local conversion for implemented and tested formats.

## Phase 3: Batch processing

Status: Complete. The user verified batch queue behavior, worker execution, progress, cancellation, failure isolation, large-image responsiveness, cleanup, individual downloads, ZIP download, archive extraction, and image integrity.

Tasks:
- [x] Multiple-file queue (existing UI queue and independent per-file conversion).
- [x] Queue job states: pending, processing, completed, failed, and cancelled.
- [x] Per-file status and indeterminate processing indicator, plus batch completion progress.
- [x] Web Worker conversion for supported browsers.
- [x] OffscreenCanvas and createImageBitmap feature detection with main-thread HTML API fallback.
- [x] Concurrency limit of one conversion job at a time to control memory usage.
- [x] Cancel remaining queued files after the active file finishes.
- [x] Quality adjustment for JPEG and WebP.
- [x] Verify ZIP download using JSZip (user-confirmed archive extraction and image integrity).
- [x] Resource cleanup for decoded images, output object URLs, and worker shutdown.

Deliverable: batch conversion without freezing the UI under normal test loads. Batch processing, worker execution, cancellation, cleanup, and ZIP export are user-verified.

## Phase 4: Advanced format support

Status: Complete (2026-11-20). HEIC/HEIF, TIFF, SVG, raster-to-SVG, GIF first-frame input, animated GIF-to-GIF, and static-image-to-GIF paths are implemented and user-verified. Lockfile synchronization, automated tests, production build, and real-browser checks have passed.

Tasks:
- [x] Evaluate and integrate HEIC/HEIF decoder adapter using heic-to (real-file decoder, conversion, and Worker tests user-confirmed).
- [x] Test real HEIC and HEIF fixtures in the browser, main conversion pipeline, and Web Worker (user-confirmed).
- [x] Integrate a UTIF2-based TIFF decoder adapter that renders the first page to Canvas.
- [x] Test real TIFF fixtures, including single-page/multi-page files and representative compression variants, in the browser and conversion pipeline (user-confirmed).
- [x] Evaluate TIFF encoder separately and select the existing UTIF2 encoder for baseline uncompressed TIFF output.
- [x] Integrate baseline uncompressed TIFF output in the main conversion pipeline and Web Worker.
- [x] Verify generated TIFF files with real files, independent viewers, dimensions, pixel data, and downloads (user-confirmed).
- [x] Implement a restricted SVG sanitizer and browser rasterization path without live-DOM insertion or external resource loading.
- [x] Verify SVG sanitization, browser rasterization, dimensions, and conversion to PNG, JPEG, WebP, BMP, and TIFF in the main application (user-confirmed on 2026-11-19).
- [x] Define raster-to-SVG behavior as an SVG wrapper containing an embedded PNG, clearly distinguished from true vectorization.
- [x] Implement the PNG-embedding SVG encoder, strict sanitizer support for embedded PNG data, main-thread conversion pipeline, and UI labeling.
- [x] Verify raster-to-SVG output in the real browser, including transparent and opaque sources, re-decoding, dimensions, individual downloads, and ZIP export (user-confirmed; `npm test` and `npm run build` also passed).
- [x] Implement and verify GIF first-frame decoding for raster conversion in the browser decoder and main application (user-confirmed).
- [x] Evaluate animated GIF decoder and encoder candidates; select modern-gif 2.1.0 (MIT) alongside the existing gifuct-js first-frame path.
- [x] Implement animated GIF-to-GIF frame decoding/re-encoding, frame delay and looping metadata handling, and single-frame GIF output from static images.
- [x] Add GIF-specific frame, dimension, and total-pixel limits plus user-facing compatibility notes.
- [x] Synchronize the npm lockfile and pass automated tests and production build in GitHub Actions.
- [x] Verify animated GIF behavior in the real browser: timing, looping, transparency, frame order, batch processing, individual downloads, and ZIP export (user-confirmed).
- [x] Update the GitHub Actions workflow to use current Node 24-compatible action versions while running the project on Node.js 22.

Deliverable: tested advanced-format pipelines. Complete. Limitations remain documented; do not imply animated GIF-to-WebP/APNG, multi-page TIFF output, or true raster vectorization is supported.

## Phase 5: Image manipulation

Status: Complete. The Editor integration was merged into `main` through PR #5 on 2026-11-22. The PR reported 98/98 automated tests passing, a successful production build, and real-browser verification of the Editor, HEIC/TIFF previews, Apply behavior, and existing conversion regressions. The project owner also reported post-merge `npm test` and `npm run dev` checks passing on 2026-11-23. Animated GIF remains on the original File-based conversion path to preserve animation.

### Team ownership

| GitHub account | Responsibility | Branch |
|---|---|---|
| `andra-gs` | Image Transformation | `phase-5-transformation` |
| `Adit1945-web` | Image Adjustment | `phase-5-adjustment` |
| `FarrelPtrv` | Editor UI and Integration | `phase-5-editor-ui` |

### 5.1 `andra-gs`: Image Transformation

Objective: implement image geometry and orientation operations. These operations change the image's dimensions, visible area, or orientation before the edited image is passed to the existing conversion service.

Tasks:

- [x] Implement image resizing with explicit output width and height.
- [x] Support keeping the original aspect ratio while resizing.
- [x] Support unlocking the aspect ratio when the user wants independent width and height values.
- [x] Validate width and height values. Reject zero, negative, non-finite, or excessive dimensions using project limits.
- [x] Implement cropping by a defined selection rectangle.
- [x] Validate crop coordinates and crop dimensions against the source image boundaries.
- [x] Implement rotation by 90, 180, and 270 degrees.
- [x] Implement horizontal flipping.
- [x] Implement vertical flipping.
- [x] Ensure output dimensions are correct after resizing, cropping, and rotation.
- [x] Handle transparent pixels without introducing an unintended background during transformations, using premultiplied-alpha interpolation during resize.
- [x] Keep the processing module free of DOM, Canvas, and ImageBitmap dependencies. It allocates only its output pixel buffer and leaves input ownership with the caller.
- [x] Add automated tests for resize, aspect-ratio behavior, crop bounds, rotation, flipping, output dimensions, invalid input, and error paths.
- [x] Document the module's public interface and the agreed input/output contract for the editor integration.

Primary implementation file:

```text
src/js/core/image-transformer.js
tests/image-transformer.test.js
```

The team has agreed on the shared sRGB ImageData representation and the `applyImageTransformations(imageData, transformations)` API. The function returns `{ imageData, width, height }`. See `docs/TECHNICAL_SPECIFICATION.md` for the final parameter behavior, output shape, limits, and ownership contract. Do not independently introduce a second editing data model.

Completion criteria:

- Automated unit tests and the production build pass (user-confirmed on 2026-11-21).
- The user confirmed real-image verification through `/tests/browser-transformer.html` with representative local files.
- All listed transformations work with representative real images.
- Aspect ratio and output dimensions match the selected operation.
- Crop selections outside the source bounds are rejected or safely constrained according to the agreed contract.
- Transparency behaves as documented.
- Automated tests pass.
- The module can be called by the editor integration without changing the existing conversion service's established behavior.

### 5.2 `Adit1945-web`: Image Adjustment

Objective: implement pixel appearance and color adjustments. These operations modify the visual appearance of the image without changing its geometric dimensions.

Status: The standalone Image Adjuster, focused unit tests, and real-image browser verification were complete on `phase-5-adjustment`. The Editor integration and complete editing-to-conversion workflow were subsequently completed and merged through PR #5. The PR reported 98 passing automated tests and a successful production build.

Tasks:

- [x] Implement brightness adjustment.
- [x] Implement contrast adjustment.
- [x] Implement saturation adjustment.
- [x] Implement grayscale conversion.
- [x] Implement sepia adjustment.
- [x] Implement blur adjustment.
- [x] Define and enforce valid minimum, maximum, and default values for each numeric adjustment.
- [x] Ensure adjustment values outside the accepted range are rejected or clamped consistently with the agreed API contract.
- [x] Ensure image dimensions remain unchanged by color and appearance adjustments.
- [x] Define how alpha transparency is handled by each adjustment, and preserve transparency where the operation allows it.
- [x] Ensure adjustments can be combined in a deterministic order.
- [x] Avoid mutating the original uploaded File or the original source image data.
- [x] Release temporary pixel buffers and canvases after processing.
- [x] Add automated tests for default values, boundary values, brightness, contrast, saturation, grayscale, sepia, blur, transparency, dimensions, combined adjustments, and invalid input.
- [x] Document the module's public interface and the agreed input/output contract for the editor integration.
- [x] Verify all adjustments with representative real image files in the browser test harness (user-confirmed).
- [x] Verify the Transform → Adjust pipeline through the integrated editor after both processing modules are merged (PR #5 integration and browser checks reported complete).

Primary implementation file:

```text
src/js/core/image-adjuster.js
tests/image-adjuster.test.js
```

The exact exported function names, adjustment ranges, and argument shapes must be agreed with `FarrelPtrv` before implementation. Do not create a UI-specific state model inside this processing module.

Completion criteria:

- Every listed adjustment produces the expected visual change.
- Adjustment values stay within documented ranges.
- Dimensions remain unchanged.
- Transparency behaves as documented.
- Multiple adjustments produce deterministic results.
- Automated tests pass.
- The module can be called by the editor integration using the shared contract.

### 5.3 `FarrelPtrv`: Editor UI and Integration

Objective: build the image-editing workspace and connect the transformation and adjustment modules to the application. This member owns the editor-facing UI and the integration flow, not the internal implementation of the transformation or adjustment algorithms.

Tasks:

- [x] Design and implement an editing workspace that fits the existing application layout and design system.
- [x] Add an image preview area for the currently selected image.
- [x] Add width and height controls for resizing.
- [x] Add an aspect-ratio lock/unlock control.
- [x] Add crop selection controls and a clear way to apply or cancel a crop.
- [x] Add rotation controls for 90, 180, and 270 degrees.
- [x] Add horizontal and vertical flip controls.
- [x] Add brightness, contrast, saturation, and blur controls.
- [x] Add grayscale and sepia controls.
- [x] Show the current values of numeric adjustment controls.
- [x] Update the preview when the user changes editing controls, while avoiding unnecessary repeated processing that would make the interface unresponsive.
- [x] Add a Reset action that restores the editing settings to their initial state.
- [x] Add an Apply action that confirms the edited result for subsequent conversion.
- [x] Define and coordinate the shared editing state and module contracts with `andra-gs` and `Adit1945-web` before connecting their modules.
- [x] Connect the editor to the transformation and adjustment modules after their interfaces are agreed.
- [x] Pass the resulting edited image into the existing conversion service without duplicating or replacing the established decoders and encoders.
- [x] Ensure the original uploaded file remains available for reset or re-editing according to the agreed editing-state design.
- [x] Handle processing, invalid input, and error states visibly.
- [x] Ensure the editor works in light and dark themes.
- [x] Ensure the editor is responsive on desktop and mobile.
- [x] Preserve keyboard accessibility, focus behavior, and clear control labels.
- [x] Add UI and integration tests for the editing workflow, reset, apply, preview updates, errors, themes, and conversion handoff.

Primary implementation files:

```text
src/js/ui/image-editor.js
src/styles/editor.css
tests/image-editor.test.js
```

The file list is a starting ownership boundary. If the current repository structure requires a different location, document the change and coordinate it before editing files owned by another module.

Completion criteria:

- A user can select an image, edit it, preview the changes, reset them, and apply the edited result.
- Transformation and adjustment controls call the corresponding processing modules.
- The edited result can be converted using the existing conversion formats and download flow.
- Existing upload, batch conversion, Worker behavior, ZIP export, and theme behavior continue to work.
- Automated tests, browser checks, and production build pass.

### Phase 5 integration order

1. All three members agree on the editing data model, module contracts, error handling, and resource ownership before implementation.
2. `andra-gs` and `Adit1945-web` implement their independent processing modules and tests.
3. Their Pull Requests are reviewed and merged into `main` one at a time.
4. `FarrelPtrv` updates `phase-5-editor-ui` from the latest `main`, connects the merged modules, and completes the editor integration. This integration has been implemented and locally verified on the feature branch.
5. Review and merge the Editor Pull Request into `main`.
6. After merge, rerun the complete automated test suite and production build, then repeat the editing-to-conversion browser regression checks.

Deliverable: an image editor that supports geometric transformation and visual adjustment before conversion, integrated with the existing conversion engine.

## Phase 6: Image optimization and export workflow

Status: Complete. The Image Optimization Engine was merged through PR #7 and the production Export UI integration was merged through PR #9 on 2026-11-25. PR #9 reports 156/156 automated tests passing, a successful production build, successful integrated browser checks, and passing GitHub Actions. The build retains a non-fatal Vite chunk-size advisory for the HEIC-related bundles (~3.2 MB each). Metadata Management remains deferred to a future backlog item.

### Team ownership

| GitHub account | Responsibility | Branch |
|---|---|---|
| `andra-gs` | Image Optimization Engine | `phase-6-optimization` |
| `FarrelPtrv` | Export Presets and UI Integration | `phase-6-export-ui` |

### Phase objectives

- Reduce output file size where the selected encoder supports meaningful optimization.
- Provide clear quality presets without pretending quality values are equivalent across formats.
- Report actual source and output file sizes, including the size difference and percentage change.
- Integrate optimization settings with individual downloads and ZIP export.
- Preserve the existing browser-local conversion architecture, decoders, encoders, and conversion service.
- Keep unsupported options hidden or clearly unavailable.

### 6.1 `andra-gs`: Image Optimization Engine

Objective: implement the core optimization module and accurate file-size measurement. The optimizer must use the existing encoder/conversion pipeline rather than creating a parallel conversion system.

Tasks:

- [x] Inspect existing encoders and identify which formats expose meaningful optimization controls.
- [x] Define a supported-format and capability matrix for optimization.
- [x] Implement `src/js/core/image-optimizer.js`.
- [x] Add Low, Medium, and High quality presets for formats where the encoder supports them.
- [x] Map presets to documented, format-specific encoder settings. Do not assume the same quality number produces equivalent results across formats.
- [x] Implement target-file-size behavior only for formats where repeated encoding and quality adjustment are technically feasible. Start with JPEG and WebP if the current encoder path supports the required controls.
- [x] Do not promise an exact target size. Return the achieved size and clearly report when the requested target cannot be reached.
- [x] Measure source and output sizes from actual File/Blob data.
- [x] Calculate byte difference and percentage reduction or increase accurately, including cases where output is larger.
- [x] Ensure optimization never silently changes the selected output format.
- [x] Validate output MIME type and file signature using the existing conversion validation path.
- [x] Reopen or decode generated output where the current pipeline supports that verification.
- [x] Test visual quality using representative photographs, graphics, and transparent images where supported.
- [x] Document format-specific behavior and unsupported optimization options.
- [x] Add automated tests for preset mapping, format capability checks, target-size iteration and failure behavior, actual size calculations, invalid values, and output validation.

Primary files:

```text
src/js/core/image-optimizer.js
tests/image-optimizer.test.js
docs/PHASE_6_OPTIMIZATION.md
```

Final API contract: approved and implemented in [`PHASE_6_OPTIMIZATION_API.md`](./PHASE_6_OPTIMIZATION_API.md). The public API is `optimizeImage(source, options)` with `IMAGE_OPTIMIZATION_CAPABILITIES`; it accepts File/Blob or `{ file, imageData }` sources and returns a validated Blob with actual size and optimization metadata.

Completion criteria:

- Presets produce valid output for every format explicitly marked as supported.
- Source and output sizes come from actual file data, not estimates presented as exact values.
- Target-size behavior is offered only where feasible and reports the achieved result honestly.
- Visual quality, transparency, and format integrity are tested.
- The module integrates with the existing conversion service without duplicating decoders or encoders.
- Focused tests, full test suite, and production build pass.

### 6.2 `FarrelPtrv`: Export Presets and UI Integration

Objective: implement the export settings interface and connect it to the Image Optimizer and existing download workflow.

Tasks:

- [x] Design an Export Settings panel consistent with the existing application design system.
- [x] Add Low, Medium, and High preset controls when supported by the selected output format.
- [x] Show format-specific quality controls only when the selected encoder supports them.
- [x] Add a target-file-size control only for formats supported by the agreed optimizer contract.
- [x] Display the actual source file size.
- [x] Display the actual generated output size.
- [x] Display the byte difference and percentage reduction or increase.
- [x] Make clear when optimization is unavailable for the selected format.
- [x] Integrate the panel with `image-optimizer.js` using the agreed API.
- [x] Apply the selected settings to individual downloads.
- [x] Apply the selected settings to ZIP export so each successful item uses its own selected output settings.
- [x] Keep per-file optimization failures isolated so one failed item does not unnecessarily cancel unrelated batch items.
- [x] Preserve existing conversion, validation, queue, Worker, and ZIP behavior.
- [x] Support light and dark themes.
- [x] Ensure responsive desktop/mobile layout and keyboard accessibility.
- [x] Add UI and integration tests for presets, capability-dependent controls, size reporting, individual downloads, ZIP export, error states, and theme behavior.
- [x] Document the UI behavior and integration contract in `docs/PHASE_6_EXPORT_UI.md`.

Primary files:

```text
src/js/ui/export-panel.js
src/styles/export-panel.css
tests/export-panel.test.js
docs/PHASE_6_EXPORT_UI.md
```

The file list is an initial ownership boundary. Coordinate changes to shared files, especially the conversion service, queue orchestration, and ZIP export, before editing them.

Completion criteria:

- Users can select a supported optimization preset before export.
- Settings reach the optimizer correctly for each file.
- Actual size information is accurate and understandable.
- Individual downloads and ZIP export use the selected settings.
- Unsupported options are hidden or clearly disabled with an explanation.
- Existing conversion and batch behavior remains functional.
- Focused tests, full test suite, browser checks, and production build pass.

### Verified optimization capability matrix

The following behavior is implemented and covered by the merged optimizer and Export UI integration:

| Output format | Verified export optimization behavior |
|---|---|
| JPEG | Low/Medium/High presets and best-effort Target Size; target search uses up to 7 validated candidates in the quality range 0.10–0.95 |
| WebP | Low/Medium/High presets and best-effort Target Size; target search uses up to 7 validated candidates in the quality range 0.10–0.95 |
| PNG | `mode: none`; existing PNG encoder path |
| BMP | `mode: none`; existing dedicated 24-bit BMP encoder |
| TIFF | `mode: none`; existing baseline uncompressed TIFF encoder |
| GIF | `mode: none`; preserve animated GIF through the existing File-based path |
| SVG | `mode: none`; SVG wrapper continues to embed PNG and is not vector optimization |
| HEIC/HEIF | Input decoding only; no output encoder in the current capability registry |

### Phase 6 integration order and completion evidence

1. [x] Complete Phase 5 post-merge checks before starting Phase 6.
2. [x] Create `phase-6-optimization` and `phase-6-export-ui` from the appropriate `main` history.
3. [x] Approve the shared optimizer API, preset mapping, capability matrix, error behavior, size-reporting shape, and resource ownership.
4. [x] Implement and merge the Image Optimization Engine through [PR #7](https://github.com/andra-gs/Images-Format-Converter/pull/7).
5. [x] Synchronize the Export UI branch with the merged optimizer and integrate the real optimizer into the production conversion flow.
6. [x] Integrate per-file settings, edited ImageData handling, sequential queue behavior, individual downloads, and ZIP reuse.
7. [x] Review and merge the production Export UI integration through [PR #9](https://github.com/andra-gs/Images-Format-Converter/pull/9) on 2026-11-25.
8. [x] Run the integrated test suite and production build, then complete real-browser verification of presets, Target Size reached/not-reached, unsupported-format `none` mode, animated GIF, edited images, mixed batches, failure isolation, individual downloads, ZIP integrity, and existing conversion/Editor regressions.

Verification reported for PR #9:
- `npm test`: 156/156 passed, 0 failed.
- `npm run build`: successful.
- GitHub Actions: all checks passed.
- Integrated browser checks: contributor-reported as completed successfully.
- Existing non-fatal Vite chunk-size advisory remains for HEIC-related bundles (~3.2 MB each).

These results were reported in the PR and were not independently rerun during this documentation update.

### Deferred backlog: Metadata Management

Metadata Management is intentionally excluded from Phase 6 to keep the two-person scope focused. It may be proposed as a separate future phase after the export workflow is stable.

Potential future scope:

- Evaluate a browser-compatible metadata reader and document license, bundle impact, and supported formats.
- Detect metadata availability without assuming every image contains EXIF.
- Read a documented subset of EXIF fields, such as camera make/model and orientation when present.
- Handle missing, malformed, unsupported, and partially readable metadata without breaking conversion.
- Investigate metadata removal for exported formats where the encoder can reliably omit metadata.
- Distinguish reading, removing, and preserving metadata. Do not claim preservation when an encoder discards metadata.
- Verify behavior separately for each output format.
- Ensure metadata operations never modify the original uploaded file.
- Add tests and document privacy implications and format-specific limitations.

No owner, branch, API, or delivery date is assigned to this deferred work yet.

## Phase 7: Testing and documentation

Status: Complete and released (2026-11-26). The project owner confirmed completion of Phase 7 testing activities. Git tag `v1.0.0` points to commit `df882784d4bd18854067663191bc4b00dae5c0d5`, and the GitHub release was published on 2026-11-26.

Tasks:

- [x] Cross-browser testing.
- [x] Mobile layout testing.
- [x] Large-image and memory testing.
- [x] Security review, especially SVG handling and image metadata parsing.
- [x] Validate all advertised conversion paths.
- [x] Verify no image upload/network transfer occurs during normal image processing.
- [x] Check production build.
- [x] Complete README installation and usage instructions.
- [x] Add screenshots and a supported-format matrix.
- [x] Document known limitations and browser compatibility.
- [x] Tag and publish release `v1.0.0` on GitHub.

Deliverable: completed QA, synchronized project documentation, and the published first stable release `v1.0.0`. Release notes and the downloadable ZIP are available at https://github.com/andra-gs/Images-Format-Converter/releases/tag/v1.0.0.


## Post-v1.0.0 roadmap: Document conversion

The first stable release focuses on image conversion. The next development track adds document workflows for common academic tasks while preserving the local-first principle. PDF and Word files are document formats, so they must use a document-processing pipeline rather than being forced into the existing raster-image conversion service.

Phase 8 (Image to PDF) and Phase 9 (PDF to Image) are integrated into `main` through PRs #13/#14 and #15/#16 respectively. These are post-`v1.0.0` additions and are not included in the published `v1.0.0` release. Phase 10 remains a research/prototype gate; Phases 11–13 remain planned. Keep the existing image pipeline stable and reusable where appropriate.

### Phase 8: Image to PDF

**Priority: P1. First document feature.**

**Status: Engine and UI integrated into `main` through PR #13 and PR #14.** The production UI calls the real engine APIs and no longer uses the mock implementation.

Objective: let users convert one or more supported images into a single PDF document entirely in the browser.

Implemented scope:
- Accept image input formats supported by the existing decoder and validator, subject to browser capability and engine limits.
- Convert one image into a one-page PDF or combine multiple images into one multi-page PDF.
- Provide a page queue with thumbnails, stable IDs, page ordering, remove, and clear actions.
- Provide A4, A5, Letter, and original-image page sizes.
- Provide portrait, landscape, and auto orientation where applicable, page margins, and Fit/Fill placement.
- Provide a clearly labelled pre-export Layout Preview and a separate Generated PDF Preview for the actual generated document.
- Provide PDF page navigation, output metadata, download, and clear-result controls.
- Keep image decoding, page composition, and PDF generation local to the browser.
- Connect progress, cancellation, typed errors, and generated PDF Object URL cleanup to the production engine.

Engine and integration:
- jsPDF 4.2.1 is pinned and isolated inside `src/js/documents/image-to-pdf.js`.
- The UI calls `calculateImagePdfPageLayout()` and `createImagePdf()`; it does not import jsPDF or duplicate decoding, geometry, or PDF composition.
- The generated preview/download accepts only the non-empty `application/pdf` Blob returned by the engine. No mock PDF or fake download is used.
- The engine implementation was merged through PR #13; the UI integration was merged through PR #14. Both are now part of `main`.

Verification:
- The owner reported `npm test` passing **180/180 tests**, with no failures or cancellations.
- The owner reported `npm run build` succeeding. The existing advisory warning for large HEIC-related chunks is non-fatal.
- The owner confirmed the integrated browser checks behaved as expected.
- These local/browser results are contributor-reported; this documentation update does not independently rerun them.

Remaining gates and constraints:
- Transparent background remains disabled until its separate verification gate passes.
- Production bundle and memory behavior measurements remain follow-up verification items; do not claim these measurements are complete.

### Phase 9: PDF to Image

**Status: Complete on `main`; stable-release publication is pending as a separate release decision.** The production PDF.js engine and Farrel's PDF-to-Image UI were integrated through PR #16 (merge commit `1843e9b`). On 2026-11-30, the project owner reported all 12 manual browser QA categories passed. The PR's GitHub Actions checks also passed, including automated tests, production build, Phase 4/8/9 validation, and CodeQL Advanced. See `docs/PHASE_9_PDF_TO_IMAGE_QA.md` and `docs/DEVELOPMENT_LOG.md`.

**Final implementation decisions and verification:**
- One PDF document may contain up to 200 pages.
- Selected pages are rendered sequentially, with one active page render and a 100 MP total export-job pixel cap.
- Pin `pdfjs-dist@5.4.624`. Version `6.5.438` failed in the tested browser because the renderer required `Map.prototype.getOrInsertComputed`; the downgrade resolved the observed preview failure.
- PDF.js uses one local core worker. No additional renderer worker or remote runtime assets are introduced.
- PDF.js CMaps, standard fonts, ICC profiles, and WASM decoder assets are copied into ignored `public/pdfjs/` at Vite startup.
- Password prompt/retry/cancel is supported; passwords remain in memory only.
- Target-size optimization remains outside Phase 9 scope.
- Owner-reported browser checks passed for multi-page preview and page selection, preview refresh, resolution/format settings, single and multi-page export, preview/export cancellation, document removal/replacement, and browser-console checks.
- The owner reported `npm test` and `npm run build` passed after the PDF.js downgrade. Mobile-device, memory-benchmark, and independent-viewer results are not claimed unless separately recorded.
- Phase 9 implementation, PR review/merge, CI validation, and owner-reported manual browser QA are complete on `main`. Stable-release publication remains a separate release gate.


**Priority: P1.**

Objective: render PDF pages into the image formats already supported by the application.

Planned scope:
- Accept PDF files and inspect page count and page dimensions.
- Render selected pages or all pages to PNG, JPEG, or WebP.
- Provide page selection, output scale or resolution, and output quality controls where supported by the existing encoder and optimizer.
- Preview rendered pages before download.
- Support batch processing of multiple PDF files with per-file and per-page status.
- Reuse the existing image encoders, output validation, optimization capabilities, individual download, and ZIP export where the contracts fit.
- Define explicit page-count, pixel, file-size, and memory limits. Avoid rendering every page at full resolution simultaneously.

Technical evaluation:
- Evaluate Mozilla PDF.js for local PDF parsing and page rendering.
- Review its worker configuration, supported PDF features, font handling, license, bundle size, and browser compatibility.
- Treat malformed, encrypted, password-protected, or unsupported PDFs with explicit error states. Password handling must not send document data to a server.

Completion criteria:
- Selected pages render with correct page order, dimensions, and orientation.
- PNG, JPEG, and WebP outputs pass the existing output signature and decode validation.
- JPEG/WebP quality and optimization settings report actual output sizes.
- Long documents are processed incrementally with bounded memory use and cancellation.
- Unsupported or protected documents fail clearly without breaking unrelated queue items.
- Automated tests, real-browser checks, and production build pass.

### Phase 10: DOCX to PDF

**Priority: P2. Research and prototype gate before full implementation.**

Objective: investigate and, only if quality is acceptable, add browser-local conversion of modern Microsoft Word DOCX documents to PDF.

### FarrelPtrv — experimental UI prototype workstream

The prototype is isolated from production navigation and must not be presented as a supported production conversion feature. It uses the Phase 10.1 mock API until Andra completes feasibility research and the team approves the final API contract.

| Subphase | Scope | Status |
|---|---|---|
| 10.1 | Workflow UI foundation and mock API | [x] Complete — owner-reported tests, build, and smoke checks passed |
| 10.2 | Document selection and basic local validation | [x] Complete — owner-reported automated tests, build, and browser QA passed |
| 10.3 | Conversion workflow and indeterminate progress UI | [x] Complete — owner-reported automated tests, build, and browser QA passed; Lucide icon warnings corrected |
| 10.4 | PDF preview | Implementation committed; owner verification pending |
| 10.5 | Result management and resource cleanup | Planned |
| 10.6 | Error handling and UI refinement | Planned |
| 10.7 | Prototype integration and final UI QA | Planned |

Submit one Pull Request for the complete 10.1–10.7 UI prototype workstream. Do not request review or merge an intermediate subphase. Production engine integration remains blocked on the joint Go decision and approved API contract.

Scope boundary:
- Target DOCX first. Legacy binary DOC is explicitly out of scope for this phase.
- This phase begins with a technical spike and representative-document test corpus. It is not permission to promise Word-compatible rendering.
- Evaluate documents containing headings, paragraphs, lists, tables, images, headers/footers, page numbers, page breaks, custom page sizes, margins, and mixed fonts.
- Assess layout fidelity, font substitution, pagination, RTL and Unicode text, hyperlinks, embedded objects, charts, and unsupported Word features.
- Compare browser-based rendering options and any feasible local runtime. Evaluate licensing, bundle size, performance, memory, browser support, and maintenance.
- Mammoth.js may be evaluated for semantic DOCX-to-HTML extraction, but it must not be treated as a faithful Microsoft Word layout engine.
- docx-preview may be evaluated for browser preview, but preview capability alone does not prove reliable PDF export.
- LibreOffice may be used as a fidelity reference during evaluation. A server-hosted conversion service is not acceptable under the current privacy requirement. A local/WASM approach must be proven feasible before adoption.

Decision gate:
- Produce a written comparison using a repeatable corpus of real DOCX fixtures.
- Record visual differences and unsupported features, not just whether a PDF file was generated.
- Proceed to implementation only if the browser-local solution reaches an explicitly agreed fidelity threshold and acceptable performance.
- If no candidate meets the threshold, keep DOCX-to-PDF deferred and document the limitation. Do not silently fall back to screenshots or claim Word compatibility.

Completion criteria if implementation is approved:
- DOCX content and pagination meet the agreed visual-fidelity threshold across the fixture corpus.
- Unsupported features are detected or documented.
- Fonts, tables, images, headers/footers, and page breaks behave according to the published compatibility matrix.
- Conversion remains local and does not upload document contents.
- Automated tests, visual regression checks, real-browser checks, and production build pass.

### Phase 11: PDF document management

**Priority: P2.**

Objective: provide basic PDF page organization after PDF creation and rendering workflows are stable.

Planned scope:
- Merge multiple PDF files into one document.
- Reorder, rotate, and remove pages.
- Preview page thumbnails and show page count.
- Export the resulting PDF locally.
- Preserve page content where the chosen library supports it. Clearly document any loss of forms, annotations, bookmarks, links, metadata, or interactive elements.
- Consider split/extract-pages as a later extension only after merge and page editing are stable.

Technical evaluation:
- Evaluate pdf-lib or another browser-compatible library for page copying, merging, rotation, and removal.
- Verify behavior with PDFs containing mixed page sizes, rotated pages, annotations, forms, embedded fonts, and large images.
- Define handling for encrypted PDFs and unsupported object types before exposing controls.

Completion criteria:
- Merge order and page operations match the user's selection.
- Output opens in independent PDF readers and retains supported page content.
- Unsupported document structures produce clear warnings or errors.
- Processing uses bounded memory and remains local.
- Automated tests, real-browser checks, and production build pass.

### Recommended implementation order

1. Complete Phase 8 before starting Phase 9. This delivers the most direct campus workflow: images to one PDF.
2. Complete Phase 9 next. It reuses the PDF foundation and the existing image export pipeline.
3. Run Phase 10 as a research/prototype decision gate. Do not commit to full DOCX implementation until rendering fidelity is demonstrated.
4. Start Phase 11 after the PDF creation and rendering foundations are stable.

Metadata Management remains a separate deferred backlog item. It is not implicitly included in these document phases.


## Priority guide

- P0: required for the first working MVP.
- P1: important improvements after core conversion.
- P2: advanced formats and complex format behavior.
- P3: optional enhancements.

## Suggested feature priorities

| Feature | Priority |
|---|---|
| File upload and drag/drop | P0 |
| Preview | P0 |
| PNG/JPEG/WebP conversion | P0 |
| BMP conversion | P0 target, subject to dedicated encoder |
| Individual download | P0 |
| Validation and error handling | P0 |
| Batch conversion | P1 |
| Web Worker processing | P1 |
| Quality controls | P1 |
| ZIP download | P1 |
| HEIC/HEIF | P2 |
| TIFF | P2 |
| SVG | P2 |
| GIF static conversion | P2 |
| GIF animation | P2 |
| Resizing and compression | P1/P2 |
| Metadata viewer | P3 |

## Completion policy

Do not mark a phase complete based on appearance alone. A feature must work with real files and pass relevant tests. Update `DEVELOPMENT_LOG.md` as work progresses. Follow the team ownership, branch, review, and integration rules in the collaboration section below.


## Team collaboration and task ownership

This repository is developed by a three-person team overall. Phase 6 feature work is assigned to two members only. The GitHub account names below are the authoritative task owners. ChatGPT sessions used by any team member must read this section and the Development Roadmap before proposing or changing project files.

| GitHub account | Phase 5 responsibility | Phase 6 responsibility |
|---|---|---|
| `andra-gs` | Image Transformation | Image Optimization Engine |
| `Adit1945-web` | Image Adjustment | Not assigned to Phase 6 |
| `FarrelPtrv` | Editor UI and Integration | Export Presets and UI Integration |

### Mandatory instructions for ChatGPT sessions

1. Read the root-level `AGENTS.md` before taking action.
2. Identify the current developer by their GitHub username. If it is not known, ask the user to provide it before selecting an assigned task.
3. Read `docs/DEVELOPMENT_ROADMAP.md`, this file, `docs/PROJECT_CONTEXT.md`, and `docs/TECHNICAL_SPECIFICATION.md` before making implementation decisions.
4. Work only on the responsibility assigned to the identified GitHub account for the active phase. Do not silently take over another member's module.
4. Do not change the ownership table or reassign tasks unless the project owner explicitly agrees.
5. Preserve the existing architecture: Vanilla JavaScript ES modules, Vite, plain CSS, browser-local image processing, and the existing conversion pipeline.
6. Do not claim a feature is complete until its implementation, automated tests, relevant browser checks, and production build have been verified. Record who performed manual tests and what was tested.
7. Do not push directly to `main`. Work on the assigned feature branch and submit a Pull Request.
8. Keep documentation synchronized with actual implementation. Planned work must remain marked as planned until it exists and passes verification.

### Shared collaboration rules

- Each member owns one feature branch per phase. Create the branch from the latest `main` when the phase begins.
- Do not create or use a shared working branch as a substitute for the member's assigned branch.
- Avoid editing another member's owned module or the same integration files without prior coordination.
- Before implementation, agree on module input/output contracts, error behavior, resource ownership, and how the module connects to the existing application.
- If a task requires a change outside the assigned module, explain the dependency and coordinate it in the team before changing the other member's files.
- Keep commits focused and descriptive. Include tests with the feature implementation.
- Before opening a Pull Request, run `npm test` and `npm run build`, and perform the relevant browser checks.
- Pull Requests target `main`. Review the diff, resolve conflicts, and merge one Pull Request at a time.
- For each phase, merge the processing modules before the UI/integration module. The UI/integration owner must update their branch from the newly merged `main` before final integration.
- After all three Pull Requests are merged, run the full test suite and production build again, then perform end-to-end browser testing.
- Do not force-push over another member's work or overwrite a teammate's commit.

### Branch naming

| Phase | `andra-gs` | `Adit1945-web` | `FarrelPtrv` |
|---|---|---|---|
| Phase 5 | `phase-5-transformation` | `phase-5-adjustment` | `phase-5-editor-ui` |
| Phase 6 | `phase-6-optimization` | Not applicable | `phase-6-export-ui` |

Branch names are the agreed convention. The branches are created when the relevant phase begins; documenting a branch name does not mean that the branch already exists.


## 2026-11-25 - Phase 6 optimizer synchronization update

Historical checkpoint before production Export UI wiring. Its pending integration items are superseded by the later PR #9 completion record below.

The Image Optimization Engine has been merged into `main` through PR #7 and its source, API contract, optimizer tests, and standalone browser harness have been synchronized onto `phase-6-export-ui`. Andra reports that real-browser verification has been completed. This report is owner-confirmed; at that checkpoint, integrated application testing after Export UI production wiring was still required.

Completed synchronization items:
- [x] Bring `src/js/core/image-optimizer.js` onto `phase-6-export-ui`.
- [x] Bring the approved optimizer API contract and implementation notes onto `phase-6-export-ui`.
- [x] Bring the optimizer automated test file and browser harness onto `phase-6-export-ui`.
- [x] Preserve the existing Export UI, adapter, and branch-specific history.
- [ ] Integrate the optimizer into the production conversion flow.
- [ ] Apply per-file settings to individual downloads.
- [ ] Apply per-file settings to ZIP exports while preserving per-file failure isolation.
- [ ] Run the full automated suite, production build, and integrated browser regression checks.

All synchronization commits are targeted at `phase-6-export-ui`. The `main` branch is not modified by this update.


## 2026-11-25 - Export UI production optimizer wiring

Historical checkpoint before final PR review and merge. The pending verification items below were later completed and are superseded by the Phase 6 completion record at the end of this file.

Current branch: `phase-6-export-ui` (head `ba40e1e` at this documentation checkpoint).

Implementation now present:
- `main.js` calls the real optimizer through the validated Export UI adapter.
- Per-file optimization settings are passed independently, with original File or edited `{ file, imageData }` sources.
- Unsupported optimization formats use `mode: "none"`.
- The existing sequential queue, per-file error isolation, progress updates, and between-file cancellation checks are retained.
- Individual downloads and ZIP export reuse the same optimizer result Blob; ZIP does not re-encode.
- Result UI reports source/output sizes, byte and percentage change, MIME type, and Target Size status.

Outstanding at this checkpoint before PR #9:
- [ ] Run `npm test` after production integration.
- [ ] Run `npm run build` after production integration.
- [ ] Test JPEG/WebP presets and Target Size reached/not-reached with real images.
- [ ] Test PNG/BMP/TIFF/SVG no-optimization and animated GIF preservation.
- [ ] Test edited ImageData, mixed-format batch, failure isolation, individual downloads, and ZIP Blob reuse.
- [ ] Repeat existing conversion, Editor, queue progress, cancellation, and theme regression checks in a real browser.
- [ ] Record actual results and limitations in the development log.

## 2026-11-25 - Phase 6 completion and documentation correction

PR #9 merged the production Export UI integration into `main` after the Image Optimization Engine from PR #7 had already been merged. The latest Phase 6 integration report records 156/156 automated tests passing, a successful production build, successful integrated browser checks, and passing GitHub Actions.

The current roadmap now marks Phase 5 and Phase 6 complete. Earlier Phase 6 checkpoints in this file that describe production integration or verification as pending are historical checkpoints and are superseded by this completion record.

Historical note: at this 2026-11-25 checkpoint, the Phase 1 startup-skeleton theme mismatch was still unresolved. The project owner later confirmed that the issue was fixed on 2026-12-08. The current Phase 1 checklist above reflects that later confirmation.


## Post-v1.0.0 execution plan: Phase 8–13

Phase 8 and Phase 9 are complete and integrated into `main`. The following Phase 8–9 task breakdown is retained as historical planning context. Phase 10 is a research/prototype gate; Phases 11–13 remain planned and must pass their implementation and verification gates before release.

### Phase 8: Image to PDF
**Andra (andra-gs), PDF generation engine**
- Evaluate pdf-lib and jsPDF for license, maintenance, browser compatibility, bundle size, memory, image quality, and page layout. Do not install a candidate before evaluation.
- Define the document/page model and PDF creation API.
- Reuse existing image decoder interfaces. Preserve image order and create one PDF page per image.
- Support A4/Letter, portrait/landscape, margins, Fit to Page/Fill Page, transparency, and orientation behavior.
- Define limits and validation errors. Add automated tests and real-file checks.

**Farrel (FarrelPtrv), Image to PDF UI**
- Build the workflow workspace, image thumbnails, reorder/remove controls, page settings, preview, progress, errors, and local PDF download.
- Reuse existing upload/preview patterns. Verify responsive layout, keyboard access, and both themes.

**Gate:** output opens in independent PDF readers, page count/order/layout are correct, and processing remains local.

### Phase 9: PDF to Image
**Andra, PDF rendering engine**
- Evaluate PDF.js including worker setup, licensing, browser support, bundle size, fidelity, and memory.
- Implement PDF loading/validation, page rendering, and a Canvas/ImageData adapter.
- Support page selection, DPI/resolution, PNG/JPEG/WebP output, and explicit adapters to existing image encoders/export contracts.
- Render incrementally or through a bounded queue. Enforce file, page, scale, dimension, pixel, and memory limits.
- Handle malformed, encrypted, and password-protected PDFs. Add automated and real-PDF tests.

**Farrel, PDF to Image UI**
- Add PDF upload/document information, page thumbnails and selection, format/resolution controls, preview, progress, per-page errors, individual downloads, and ZIP export where appropriate.
- Verify mobile/desktop, keyboard, and theme behavior.

**Gate:** selected pages render in correct order/dimensions, outputs open as valid images, resource limits hold, and image-export regressions are absent.

### Phase 10: DOCX to PDF research and prototype

**Andra (andra-gs), engine research and fidelity gate**
- Evaluate the local DOCX rendering candidate and its browser/runtime requirements.
- Build a representative DOCX fixture corpus and reference PDFs covering fonts, margins, headings, tables, images, headers/footers, page breaks, lists, and embedded objects.
- Compare engine output against reference rendering. Record compatibility, bundle size, memory, browser support, performance, local-only behavior, cleanup, and licensing.
- Make the Go/No-Go recommendation from documented feasibility evidence. Farrel's availability or review is not a prerequisite for continuing the experimental UI work. Finalize the production API contract only after the feasibility gate.

**Andra (andra-gs), experimental workflow UI (workstream handover from FarrelPtrv)**
- **10.1 — UI Foundation & Mock API:** **Complete; PR #18 was closed unmerged on 2026-12-28; a new PR will be created after Phase 10.7 and final QA with review deferred until 10.1–10.7 are complete.** Established an isolated mock `convertDocxToPdf()` contract, progress stages, result shape, typed errors, and focused tests. Owner-reported verification: `npm test` 235/235 passed, `npm run build` succeeded, and browser smoke checks confirmed existing production workflows remain unaffected. Not merged into `main`.
- **10.2 — Document Selection & Validation:** **Complete.** Single-file DOCX picker/dropzone, basic validation feedback, replacement, and removal; owner-reported automated tests, build, and browser QA passed.
- **10.3 — Conversion Workflow & Progress:** **Complete.** Stage messaging, indeterminate progress, duplicate-run prevention, and disabled file mutations during conversion. Owner-reported automated tests, build, and browser QA passed; reported Lucide icon warnings were corrected and rechecked. No Cancel control.
- **10.4 — PDF Preview:** **Complete; owner confirmed automated tests, production build, and browser QA passed.** The mock PDF is validated and displayed in an embedded viewer, clearly labeled as synthetic, with an open-in-new-tab fallback and preview Object URL cleanup. No download action or production engine integration was added.
- **10.5 — Result Management & Cleanup:** implementation committed; owner verification pending. Add a download link for the synthetic PDF using the preview Blob URL, a clear-result action that preserves the selected DOCX, and coordinated Object URL cleanup/recreation.
- **10.6 — Error Handling & UI Refinement:** initial implementation committed by Andra. Added a centralized safe error-message map, failed-stage UI state, keyboard access to the drop area, async progress-callback isolation, safe filename metadata, and structural DOCX package checks. Automated tests, build, and browser QA are pending.
- **10.7 — Prototype Integration & UI QA:** QA checklist prepared in `docs/PHASE_10_7_UI_QA.md`; real-browser execution and the QA record remain pending.

**Prototype boundary:** 10.1–10.7 are experimental UI work only. Keep the prototype out of production navigation and the supported-format registry. Do not integrate a real engine, claim document fidelity, or begin production UI integration before the joint Go decision and final API approval.

**Integration after Go**
- **10.8 — Contract approval:** review and approve the final engine/UI API together.
- **10.9 — Production UI preparation:** align the prototype with the approved contract without exposing the feature prematurely.
- **10.10 — Engine/UI integration:** Andra's engine PR merges first; Farrel updates the UI branch from latest `main` and replaces the mock.
- **10.11 — Automated and browser QA:** verify supported browsers, local assets, progress, errors, preview, download, and cleanup.
- **10.12 — Fidelity verification:** compare output against the agreed DOCX fixture corpus and reference PDFs.
- **10.13 — Documentation and release gate:** update limitations, supported-format records, and release documentation only if the joint gate passes.

**Gate:** proceed to production only if local processing, resource behavior, runtime distribution/licensing, and agreed layout fidelity are demonstrated. Otherwise defer DOCX-to-PDF. Legacy `.doc` is out of scope.

### Phase 11: PDF document management
**Andra, PDF manipulation engine**
- Evaluate a browser-compatible library with real files.
- Implement merge, page reorder, rotation, and removal. Add split/extract only after core operations are stable and scope is agreed.
- Define preservation behavior for forms, annotations, bookmarks, links, metadata, fonts, and encryption.
- Test mixed page sizes, rotated pages, malformed files, and unsupported structures. Validate output in independent readers.

**Farrel, PDF management UI**
- Build upload, document information, page thumbnails, drag-and-drop ordering, merge/rotate/remove controls, warnings, preview, progress, errors, and local download.
- Add extract/split controls only if approved. Verify accessibility, responsive layout, and themes.

**Gate:** operations match selections, output remains readable, and preservation limitations are disclosed.

### Phase 12: Unified document workflow
**Andra, document orchestration**
- Consolidate document validation, routing, page/document models, and processing contracts in a separate document layer.
- Define bounded queues, cancellation, progress, error isolation, and resource ownership.
- Integrate workers only where supported and justified. Standardize Blob creation, cleanup, and download handoff.
- Add cross-workflow regression tests for image conversion and all approved document workflows.

**Farrel, unified UI and integration**
- Add navigation between Image Converter and Document Tools.
- Standardize upload, settings, preview, progress, success, and error patterns.
- Integrate approved operations with shared contracts. Maintain themes, responsive behavior, and keyboard accessibility.
- Ensure deferred capabilities are not shown as active.

**Gate:** image and document workflows coexist without regressions, duplicated processing logic, or inconsistent interactions.

### Phase 13: Final QA, documentation, and release
**Andra, engineering QA and release**
- Run unit, integration, and regression tests with representative real files.
- Verify DOCX only if Phase 10 passes and production implementation is complete.
- Audit file/page/pixel limits, memory, cancellation, cleanup, dependency security, and local-only processing.
- Resolve release blockers, run npm test and npm run build, verify CI, and prepare technical release notes.

**Farrel, UI QA and user documentation**
- Test supported desktop/mobile browsers, keyboard/focus, accessibility labels, themes, responsive layouts, and all loading/empty/success/error states.
- Verify upload, preview, page selection/order, progress, and download.
- Update README usage, document workflow guide, screenshots, and known limitations.

**Gate:** all included features pass automated tests, real-file checks, browser QA, production build, and documentation review. Publish v2.0.0 only after the full release scope passes.

### Branch naming
Create branches from latest main when each phase starts. Names are conventions, not existing branches.

| Phase | Andra (andra-gs) | Farrel (FarrelPtrv) |
|---|---|---|
| 8 | phase-8-pdf-engine | phase-8-pdf-ui |
| 9 | phase-9-pdf-engine | phase-9-pdf-ui |
| 10 | phase-10-docx-engine | phase-10-docx-ui |
| 11 | phase-11-pdf-engine | phase-11-pdf-management-ui |
| 12 | phase-12-document-core | phase-12-unified-ui |
| 13 | phase-13-release-qa | phase-13-ui-qa-docs |

### Working agreement
1. Confirm scope, acceptance criteria, branches, and shared files before each phase.
2. Andra owns engines, contracts, validation, resource limits, and core tests. Farrel owns UI, interactions, and UI-engine integration.
3. Andra maintains the working API contract and mock implementation while the experimental UI is developed. Production API behavior remains subject to the feasibility gate.
4. The UI prototype uses the documented mock. Replace it with a real engine only after the Go decision and production contract are approved.
5. Merge engine PR first. Farrel updates the UI branch from latest main before integration.
6. Merge one PR at a time, then rerun full tests, build, and end-to-end browser checks.
7. Keep all document content local. Never upload document bytes, rendered pages, extracted text, or metadata.
8. Planned work remains unchecked until implementation and verification evidence exist.

### Target v2.0.0 scope
- Preserve v1.0.0 image conversion, editing, and optimization.
- Deliver verified Image to PDF, PDF to Image, and PDF merge/reorder/rotate/remove workflows.
- Include DOCX to PDF only if its fidelity gate passes and production implementation is completed.
- Deliver separate local-first document processing, unified navigation, responsive/accessibility QA, resource limits, tests, and documentation.
- Deferred unless separately approved: legacy DOC, OCR, PDF-to-DOCX, cloud storage/synchronization, online collaboration, and advanced metadata management.


## 2026-12-08 - Documentation audit: Phase 1 and Phases 8–9

- The project owner confirmed that the Phase 1 startup-skeleton theme issue is resolved. The Phase 1 checklist is now complete; the earlier 2026-11-25 note remains as historical context.
- Corrected Phase 8 status: engine PR #13 and UI integration PR #14 are both merged into `main`.
- Confirmed Phase 9 status: engine PR #15 and UI integration PR #16 are merged into `main`. The owner-reported 12-category browser QA and PR checks remain recorded in `docs/PHASE_9_PDF_TO_IMAGE_QA.md`.
- Phase 8 and Phase 9 are post-`v1.0.0` additions. Their integration into `main` does not retroactively change the published `v1.0.0` release.
- Remaining Phase 8 limitations: transparent page background remains disabled; production bundle and memory-behavior measurements are not claimed as complete.
- Cross-branch review found older phase branches retain historical documentation snapshots. Those branches were not modified. The unmerged `phase-10-docx-engine` branch is ahead of and behind `main`; its changes remain pending and were not copied into the source-of-truth documentation.
- Documentation-only update. No application tests or production build were run for this entry.
