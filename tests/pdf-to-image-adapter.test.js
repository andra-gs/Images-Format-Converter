import test from "node:test";
import assert from "node:assert/strict";
import {
  openPdfDocument,
  PdfToImageError
} from "../src/js/documents/pdf-to-image-mock.js";

test("Phase 9.6 isolated mock module exposes the mock contract", async () => {
  const file = new Blob(["%PDF-1.7\nUI adapter fixture"], {
    type: "application/pdf"
  });
  const session = await openPdfDocument(file);

  assert.equal(session.numPages, 3);
  assert.equal((await session.getPageInfo(1)).pageNumber, 1);
  assert.equal(typeof session.destroy, "function");
  assert.equal(typeof PdfToImageError, "function");

  await session.destroy();
});
