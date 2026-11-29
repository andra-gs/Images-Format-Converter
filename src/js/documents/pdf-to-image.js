/**
 * Phase 9.6 UI adapter.
 *
 * Keep the production engine out of the UI-only phase. Phase 9.7 replaces this
 * adapter with the PDF.js implementation after the engine branch is synchronized.
 */
export { openPdfDocument, PdfToImageError } from "./pdf-to-image-mock.js";
