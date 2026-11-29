import test from "node:test";
import assert from "node:assert/strict";
import { openPdfDocument, PdfToImageError } from "../src/js/documents/pdf-to-image-mock.js";

const makePdf = () => new Blob(["%PDF-1.7\nmock document"], { type: "application/pdf" });
const makeProtectedPdf = (password = "correct horse") => new Blob([
  `%PDF-1.7\n%MOCK-ENCRYPTED:PASSWORD=${password}\nmock document`
], { type: "application/pdf" });

class TestImageData {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
  }
}

test("mock rejects empty and non-Blob input", async () => {
  await assert.rejects(openPdfDocument(null), { code: "INVALID_INPUT" });
  await assert.rejects(openPdfDocument(new Blob([])), { code: "INVALID_INPUT" });
});

test("mock rejects a file without the PDF signature", async () => {
  await assert.rejects(
    openPdfDocument(new Blob(["not a PDF"])),
    { code: "INVALID_PDF" }
  );
});

test("mock exposes the agreed page metadata and one-based page numbering", async () => {
  const session = await openPdfDocument(makePdf());

  assert.equal(session.numPages, 3);
  assert.equal((await session.getPageInfo(1)).pageNumber, 1);
  assert.deepEqual(await session.getPageInfo(2), {
    pageNumber: 2,
    widthPt: 841.89,
    heightPt: 595.28,
    rotation: 0
  });
  assert.deepEqual(await session.getPageInfo(3), {
    pageNumber: 3,
    widthPt: 612,
    heightPt: 792,
    rotation: 90
  });

  await session.destroy();
});

test("mock rejects invalid page numbers", async () => {
  const session = await openPdfDocument(makePdf());

  await assert.rejects(session.getPageInfo(0), { code: "INVALID_PAGE" });
  await assert.rejects(session.getPageInfo(4), { code: "INVALID_PAGE" });
  await assert.rejects(session.renderPage(0), { code: "INVALID_PAGE" });

  await session.destroy();
});

test("mock rendering returns ImageData with DPI-scaled dimensions", async () => {
  const previousImageData = globalThis.ImageData;
  globalThis.ImageData = TestImageData;

  try {
    const session = await openPdfDocument(makePdf());
    const rendered = await session.renderPage(1, { dpi: 72 });

    assert.equal(rendered.pageNumber, 1);
    assert.equal(rendered.dpi, 72);
    assert.equal(rendered.width, 596);
    assert.equal(rendered.height, 842);
    assert.equal(rendered.imageData.width, rendered.width);
    assert.equal(rendered.imageData.height, rendered.height);

    await session.destroy();
  } finally {
    if (previousImageData === undefined) delete globalThis.ImageData;
    else globalThis.ImageData = previousImageData;
  }
});

test("mock reports rendering progress without allowing callback errors to interrupt it", async () => {
  const previousImageData = globalThis.ImageData;
  globalThis.ImageData = TestImageData;

  try {
    const session = await openPdfDocument(makePdf());
    const rendered = await session.renderPage(2, {
      dpi: 72,
      onProgress() {
        throw new Error("consumer callback failure");
      }
    });

    assert.equal(rendered.pageNumber, 2);
    await session.destroy();
  } finally {
    if (previousImageData === undefined) delete globalThis.ImageData;
    else globalThis.ImageData = previousImageData;
  }
});

test("mock honors an already-aborted loading signal", async () => {
  const controller = new AbortController();
  controller.abort();

  await assert.rejects(
    openPdfDocument(makePdf(), { signal: controller.signal }),
    { code: "ABORTED" }
  );
});

test("destroy is idempotent and prevents later session work", async () => {
  const session = await openPdfDocument(makePdf());

  await session.destroy();
  await session.destroy();

  await assert.rejects(session.getPageInfo(1), {
    name: "PdfToImageError",
    code: "INVALID_INPUT"
  });
  assert.ok(PdfToImageError);
});


test("mock requests the password for an explicitly marked protected fixture", async () => {
  const requests = [];
  const session = await openPdfDocument(makeProtectedPdf(), {
    onPassword({ reason }) {
      requests.push(reason);
      return "correct horse";
    }
  });

  assert.deepEqual(requests, ["required"]);
  assert.equal(session.numPages, 3);
  await session.destroy();
});

test("mock retries an incorrect password and opens after the correct password", async () => {
  const requests = [];
  const answers = ["wrong password", "correct horse"];
  const session = await openPdfDocument(makeProtectedPdf(), {
    onPassword({ reason }) {
      requests.push(reason);
      return answers.shift();
    }
  });

  assert.deepEqual(requests, ["required", "incorrect"]);
  await session.destroy();
});

test("mock reports PASSWORD_REQUIRED when password entry is cancelled", async () => {
  await assert.rejects(
    openPdfDocument(makeProtectedPdf(), { onPassword: () => null }),
    { name: "PdfToImageError", code: "PASSWORD_REQUIRED" }
  );
});

test("mock reports INCORRECT_PASSWORD when a retry is cancelled", async () => {
  let calls = 0;
  await assert.rejects(
    openPdfDocument(makeProtectedPdf(), {
      onPassword() {
        calls += 1;
        return calls === 1 ? "wrong password" : null;
      }
    }),
    { name: "PdfToImageError", code: "INCORRECT_PASSWORD" }
  );
  assert.equal(calls, 2);
});

test("mock rejects invalid password callback options", async () => {
  await assert.rejects(
    openPdfDocument(makeProtectedPdf(), { onPassword: "not a callback" }),
    { name: "PdfToImageError", code: "INVALID_OPTIONS" }
  );
});
