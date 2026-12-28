import test from "node:test";
import assert from "node:assert/strict";
import {
  getDocxConversionErrorMessage,
  DOCX_CONVERSION_ERROR_CODES
} from "../src/js/documents/docx-conversion-error-messages.js";

test("provides a non-empty user-facing message for every contract error code", () => {
  assert.equal(DOCX_CONVERSION_ERROR_CODES.length, 11);
  for (const code of DOCX_CONVERSION_ERROR_CODES) {
    assert.equal(typeof getDocxConversionErrorMessage(code), "string");
    assert.ok(getDocxConversionErrorMessage(code).length > 0);
  }
});

test("unknown error codes use a generic message without exposing exception text", () => {
  const message = getDocxConversionErrorMessage("UNTRUSTED_EXCEPTION");
  assert.match(message, /unexpected error/i);
  assert.doesNotMatch(message, /UNTRUSTED_EXCEPTION/);
});
