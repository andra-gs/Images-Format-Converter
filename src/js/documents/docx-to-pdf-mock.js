/**
 * Phase 10.1 UI-only mock for the DOCX-to-PDF workflow.
 *
 * This module does not convert DOCX content. It emits a small synthetic PDF
 * solely so the workflow UI can be developed against a stable result shape.
 * Keep it out of production navigation and never describe its output as a
 * real document conversion.
 */

export const DOCX_CONVERSION_STAGES = Object.freeze([
  "validating-input",
  "checking-runtime",
  "loading-engine",
  "converting",
  "validating-output",
  "completed"
]);

export const DOCX_CONVERSION_ERROR_CODES = Object.freeze([
  "INVALID_FILE",
  "UNSUPPORTED_BROWSER",
  "RUNTIME_ASSET_MISSING",
  "RUNTIME_INIT_FAILED",
  "CONVERSION_FAILED",
  "OUTPUT_MISSING",
  "INVALID_PDF_OUTPUT",
  "TIMEOUT",
  "RESOURCE_EXHAUSTED",
  "ENGINE_BUSY",
  "INTERNAL_ERROR"
]);

export class DocxConversionError extends Error {
  constructor(code, stage, message, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = "DocxConversionError";
    this.code = code;
    this.stage = stage;
  }
}

const emitProgress = (callback, stage, message) => {
  try {
    callback?.({ stage, message, progress: null });
  } catch {
    // Consumer progress callbacks must never interrupt conversion.
  }
};

const safePdfFileName = (sourceName) => {
  const basename = String(sourceName || "")
    .split(/[\\/]/)
    .pop()
    .replace(/\.docx$/i, "")
    .replace(/[<>:"|?*\u0000-\u001f]/g, "_")
    .trim();

  return `${basename || "converted-document"}.pdf`;
};

const validateInput = async (file) => {
  if (!(file instanceof Blob) || typeof file.name !== "string") {
    throw new DocxConversionError(
      "INVALID_FILE",
      "validating-input",
      "Choose a DOCX file to continue."
    );
  }

  if (!file.name.toLowerCase().endsWith(".docx") || file.size === 0) {
    throw new DocxConversionError(
      "INVALID_FILE",
      "validating-input",
      "The selected file must be a non-empty DOCX document."
    );
  }

  const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isZipContainer = header.length === 4
    && header[0] === 0x50
    && header[1] === 0x4b
    && header[2] === 0x03
    && header[3] === 0x04;

  if (!isZipContainer) {
    throw new DocxConversionError(
      "INVALID_FILE",
      "validating-input",
      "The selected file does not have a valid DOCX ZIP-container signature."
    );
  }
};

const createSyntheticPdf = () => new Blob(
  [
    "%PDF-1.4\n",
    "% UI prototype fixture only; not a real DOCX conversion.\n",
    "1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n",
    "2 0 obj<</Type/Pages/Count 0/Kids[]>>endobj\n",
    "trailer<</Root 1 0 R>>\n%%EOF"
  ],
  { type: "application/pdf" }
);

/**
 * UI-only implementation of the proposed convertDocxToPdf(file, options)
 * API. It validates a few basic input signals and returns a synthetic PDF.
 *
 * @param {File} file A local .docx File.
 * @param {{ onProgress?: (event: { stage: string, message: string, progress: null }) => void }} options
 */
export async function convertDocxToPdf(file, options = {}) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new DocxConversionError(
      "INVALID_FILE",
      "validating-input",
      "Conversion options must be an object."
    );
  }

  if (Object.keys(options).some((key) => key !== "onProgress")) {
    throw new DocxConversionError(
      "INVALID_FILE",
      "validating-input",
      "An unsupported conversion option was provided."
    );
  }

  if (options.onProgress !== undefined && typeof options.onProgress !== "function") {
    throw new DocxConversionError(
      "INVALID_FILE",
      "validating-input",
      "onProgress must be a function."
    );
  }

  const startedAt = globalThis.performance?.now?.() ?? Date.now();
  let stage = "validating-input";
  emitProgress(options.onProgress, stage, "Validating the selected DOCX file.");
  await validateInput(file);

  stage = "checking-runtime";
  emitProgress(options.onProgress, stage, "Checking browser runtime support.");
  await Promise.resolve();

  stage = "loading-engine";
  emitProgress(options.onProgress, stage, "Preparing the UI prototype mock.");
  await Promise.resolve();

  stage = "converting";
  emitProgress(options.onProgress, stage, "Simulating DOCX-to-PDF conversion.");
  await Promise.resolve();

  stage = "validating-output";
  emitProgress(options.onProgress, stage, "Checking the simulated PDF output.");
  const blob = createSyntheticPdf();
  const signature = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
  if (blob.size === 0 || String.fromCharCode(...signature) !== "%PDF-") {
    throw new DocxConversionError(
      "INVALID_PDF_OUTPUT",
      stage,
      "The mock did not produce a PDF-like output."
    );
  }

  const durationMs = Math.max(
    0,
    Math.round((globalThis.performance?.now?.() ?? Date.now()) - startedAt)
  );
  const fileName = safePdfFileName(file.name);

  stage = "completed";
  emitProgress(options.onProgress, stage, "Prototype conversion simulation completed.");

  return {
    blob,
    fileName,
    input: {
      fileName: file.name,
      size: file.size
    },
    output: {
      size: blob.size
    },
    engine: {
      name: "UI mock (not a conversion engine)",
      version: "phase-10.1"
    },
    durationMs
  };
}
