import test from "node:test";
import assert from "node:assert/strict";
import { validatePdfFile } from "../src/js/documents/pdf-file-validation.js";

const makeFile = (name, type, content = "%PDF-1.7") => {
  const blob = new Blob([content], { type });
  Object.defineProperty(blob, "name", { value: name });
  return blob;
};

test("accepts PDF extension when browser MIME type is empty or generic", () => {
  assert.equal(validatePdfFile(makeFile("document.pdf", "")).valid, true);
  assert.equal(validatePdfFile(makeFile("document.pdf", "application/octet-stream")).valid, true);
});

test("accepts a PDF MIME type even when the filename has no extension", () => {
  assert.equal(validatePdfFile(makeFile("document", "application/pdf")).valid, true);
  assert.equal(validatePdfFile(makeFile("document", "application/x-pdf")).valid, true);
});

test("rejects empty and non-Blob input", () => {
  assert.equal(validatePdfFile(null).code, "INVALID_INPUT");
  assert.equal(validatePdfFile(new Blob([])).code, "INVALID_INPUT");
});

test("rejects files that are neither named nor identified as PDF", () => {
  assert.equal(validatePdfFile(makeFile("document.txt", "text/plain")).code, "INVALID_INPUT");
  assert.equal(validatePdfFile(makeFile("document.pdf", "text/plain")).code, "INVALID_INPUT");
});

test("rejects files above the configured size limit", () => {
  assert.equal(validatePdfFile(makeFile("document.pdf", "application/pdf", "12345"), {
    maxBytes: 4
  }).code, "LIMIT_EXCEEDED");
});

test("rejects invalid size-limit configuration", () => {
  assert.throws(() => validatePdfFile(makeFile("document.pdf", "application/pdf"), {
    maxBytes: 0
  }), TypeError);
});
