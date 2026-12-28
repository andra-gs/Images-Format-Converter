const DOCX_CONVERSION_ERROR_MESSAGES = Object.freeze({
  INVALID_FILE: "The selected file is not a valid DOCX document. Check the file and try again.",
  UNSUPPORTED_BROWSER: "This browser does not support the required conversion runtime.",
  RUNTIME_ASSET_MISSING: "A required local conversion component is missing.",
  RUNTIME_INIT_FAILED: "The conversion runtime could not be initialized.",
  CONVERSION_FAILED: "The document could not be converted. Try another DOCX file.",
  OUTPUT_MISSING: "The conversion did not produce a PDF file.",
  INVALID_PDF_OUTPUT: "The generated file did not pass PDF validation.",
  TIMEOUT: "The conversion took too long and was stopped by the runtime.",
  RESOURCE_EXHAUSTED: "The browser ran out of resources while processing this document.",
  ENGINE_BUSY: "Another document conversion is already running.",
  INTERNAL_ERROR: "An unexpected error interrupted the operation. Please try again."
});

export function getDocxConversionErrorMessage(code) {
  return DOCX_CONVERSION_ERROR_MESSAGES[code] || DOCX_CONVERSION_ERROR_MESSAGES.INTERNAL_ERROR;
}

export const DOCX_CONVERSION_ERROR_CODES = Object.freeze(
  Object.keys(DOCX_CONVERSION_ERROR_MESSAGES)
);
