/**
 * UI-side PDF file validation shared by picker and drag-and-drop entry points.
 * The document engine still performs authoritative PDF signature/content checks.
 */

const MAX_PDF_BYTES = 50 * 1024 * 1024;
const ACCEPTED_PDF_MIME_TYPES = new Set([
  "",
  "application/pdf",
  "application/x-pdf",
  "application/octet-stream"
]);

export function validatePdfFile(file, { maxBytes = MAX_PDF_BYTES } = {}) {
  if (!(file instanceof Blob)) {
    return { valid: false, code: "INVALID_INPUT", message: "Choose a valid PDF file." };
  }
  if (file.size === 0) {
    return { valid: false, code: "INVALID_INPUT", message: "The file is empty." };
  }
  if (!Number.isFinite(maxBytes) || maxBytes <= 0) {
    throw new TypeError("maxBytes must be a positive finite number.");
  }
  if (file.size > maxBytes) {
    return { valid: false, code: "LIMIT_EXCEEDED", message: "The file exceeds the 50 MiB PDF limit." };
  }

  const name = typeof file.name === "string" ? file.name : "";
  const hasPdfExtension = name.toLowerCase().endsWith(".pdf");
  const mimeType = (file.type || "").toLowerCase();
  const hasPdfMimeType = mimeType === "application/pdf" || mimeType === "application/x-pdf";

  if (!hasPdfExtension && !hasPdfMimeType) {
    return { valid: false, code: "INVALID_INPUT", message: "Only PDF files are supported." };
  }
  if (mimeType && !ACCEPTED_PDF_MIME_TYPES.has(mimeType)) {
    return { valid: false, code: "INVALID_INPUT", message: "The selected file is not identified as a PDF." };
  }

  return { valid: true, code: null, message: "" };
}
