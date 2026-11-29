# Phase 9 PDF to Image Engine QA

Run the harness from the Vite development server:

1. Pull the latest `phase-9-pdf-engine` branch.
2. Run `npm ci`.
3. Run `npm run dev`.
4. Open `http://localhost:5173/tests/browser-pdf-to-image.html`.
5. Open browser DevTools. Keep Console and Network visible.

The harness opens a locally selected PDF, reads page metadata, renders one selected page, and sends its ImageData through the existing PNG/JPEG/WebP conversion service. Password prompts use the browser prompt and are not persisted.

## Required checks

- [ ] Ordinary text/vector PDF opens and renders.
- [ ] Page count and first-page dimensions match a PDF reader.
- [ ] Portrait and landscape pages render in the expected orientation.
- [ ] Mixed-size documents return correct metadata for selected pages.
- [ ] Intrinsically rotated pages render upright with matching dimensions.
- [ ] Scanned/image-only PDF renders.
- [ ] Indonesian and other Unicode text renders correctly.
- [ ] CJK/CID text renders with CMaps.
- [ ] A PDF using standard fonts without embedded fonts renders correctly.
- [ ] Password-protected PDF prompts, accepts a correct password, and retries an incorrect password.
- [ ] Cancelling a password prompt returns a typed error and does not leave a loading session.
- [ ] Corrupt/truncated PDF fails with a clear typed error.
- [ ] High-DPI and large pages respect dimension and pixel limits before Canvas allocation.
- [ ] PNG, JPEG, and WebP output previews and downloads open in independent viewers.
- [ ] JPEG transparency is composited onto white.
- [ ] Cancel stops an active render and the session remains usable for a later render.
- [ ] Replacing the PDF releases the previous document session.
- [ ] Repeated rendering does not accumulate Canvas elements or retained ImageData.

## Worker and local asset checks

- [ ] The Console has no `Setting up fake worker` warning.
- [ ] The PDF worker is loaded from a same-origin Vite asset.
- [ ] Requests to `/pdfjs/cmaps/`, `/pdfjs/standard_fonts/`, `/pdfjs/wasm/`, and `/pdfjs/iccs/` resolve from the local app when the fixture requires them.
- [ ] No PDF bytes, page images, fonts, or metadata are sent to a remote service.
- [ ] Repeat the worker and supporting-asset checks using `npm run build` and `npm run preview`.

## Notes

- Use a representative local fixture set. Include a protected PDF, malformed PDF, CJK/CID sample, scanned PDF, mixed page sizes, rotated pages, and a document with many pages.
- The harness is a manual QA page, not a production UI.
- The provisional 50 MiB, 200-page, 600 DPI, 8192 px, 16 MP/page, and 100 MP/job limits still require real-device memory verification.
