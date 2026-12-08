# Phase 10 — LibreOffice WASM Runtime Harness QA

**Status:** Initial owner-reported localhost smoke test passed: one DOCX converted and the downloaded PDF opened successfully. Broader runtime, browser, privacy, performance, and fidelity checks remain pending.  
**Branch:** `phase-10-docx-engine`  
**Pinned runtime:** `eze-paz/libreoffice-wasm v0.2.0`

This is an isolated feasibility harness. It is not production UI and does not add DOCX to the application's supported formats.

## 1. Prepare the local runtime

Requirements:
- Node.js version compatible with the repository's Vite toolchain.
- Network access to GitHub release assets for the one-time runtime download.
- A modern browser with WebAssembly JSPI support.

From the repository root:

```bash
node scripts/fetch-docx-runtime.mjs
npm run dev
```

Open:

`http://localhost:5173/tests/browser-docx-to-pdf.html`

The fetch script downloads the pinned upstream wrapper, engine page, cooperative-thread helper, license notices, and four compressed runtime assets. It verifies each compressed binary with its recorded SHA-256 before extraction.

The runtime is placed in `tests/runtime-assets/`, which is ignored by Git and remains outside the production build. Do not commit the extracted binaries. The harness loads them from the same origin as the Vite development server.

## 2. Runtime and browser checks

- [ ] Runtime check reports JSPI support.
- [ ] Runtime check finds all local assets.
- [ ] Unsupported-browser state appears when either `WebAssembly.Suspending` or `WebAssembly.promising` is unavailable.
- [ ] No COOP/COEP or cross-origin-isolation headers are required for the prototype.
- [ ] First run loads the runtime assets successfully.
- [ ] Second run uses browser cache where available.
- [ ] No runtime asset request is made to an undocumented third-party CDN.

## 3. Conversion checks

- [x] Convert one DOCX file to a PDF (owner-reported smoke test, 2026-12-08; fixture details not recorded).
- [x] Harness accepted the output after `%PDF-` signature validation.
- [x] Owner confirmed the downloaded PDF opens successfully.
- [ ] Generated PDF preview loads in the harness.
- [ ] Input DOCX remains usable after conversion.
- [ ] Invalid extension is rejected before conversion.
- [ ] Empty input is rejected.
- [ ] Corrupt DOCX failure is reported without leaving the harness permanently busy.
- [ ] A second conversion works after the first conversion succeeds.
- [ ] A second conversion works after a failed conversion.

## 4. Privacy, performance, and cleanup observations

Use browser DevTools Network and the browser's process/task manager:

- [ ] Confirm the DOCX content is not sent in a network request. Only same-origin runtime assets should be requested.
- [ ] Record input file size, runtime asset transfer sizes, input-read time, and combined runtime-boot/conversion time.
- [ ] Record cold-cache and warm-cache behavior separately.
- [ ] Observe peak browser-process memory during initialization and conversion. The harness does not measure peak WebAssembly memory directly.
- [ ] Observe whether browser memory returns toward baseline after success, failure, and closing the harness.
- [ ] Record console errors, long tasks, and whether the rest of the browser remains responsive.
- [ ] Repeat in a lower-memory device/browser if available.

## 5. Known harness limitations

- The upstream `convert()` API does not expose an AbortSignal or explicit cancellation. The harness intentionally does not display a fake Cancel button.
- Closing/reloading the page terminates the iframe context, but immediate operating-system memory reclamation is not guaranteed.
- The timing displayed as **Runtime boot + conversion** combines both operations because the upstream public API does not expose a separate runtime-ready callback.
- Peak WASM memory is not measured by this harness. Record browser-process observations separately.
- A valid PDF signature and successful download prove only that a PDF container was produced. They do not establish Word layout fidelity.
- This harness currently tests one input per job. Batch conversion is outside the P0 smoke test.
- No production dependency, production UI, or supported-format entry is added.

## 6. Test record

| Field | Result |
|---|---|
| Test date | 2026-12-08 |
| Browser and version | Not recorded |
| Operating system/device | Not recorded |
| DOCX fixture | Not recorded |
| Input size | Not recorded |
| Cold-cache runtime + conversion | Not recorded |
| Warm-cache runtime + conversion | Not recorded |
| Output size | Not recorded |
| Peak memory observation | Not measured |
| Privacy/network check | Not recorded |
| Result / notes | DOCX converted; downloaded PDF opened successfully. This confirms basic conversion only, not layout fidelity. |
