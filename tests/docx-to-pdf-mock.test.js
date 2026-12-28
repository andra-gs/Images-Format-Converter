import test from "node:test";
import assert from "node:assert/strict";
import {
  convertDocxToPdf,
  DocxConversionError,
  DOCX_CONVERSION_STAGES
} from "../src/js/documents/docx-to-pdf-mock.js";

const makeDocx = (name = "sample.docx", bytes = [0x50, 0x4b, 0x03, 0x04, 0x00]) =>
  new File([new Uint8Array(bytes)], name, {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });

test("mock validates a local non-empty DOCX file and returns the proposed result shape", async () => {
  const result = await convertDocxToPdf(makeDocx());

  assert.ok(result.blob instanceof Blob);
  assert.equal(result.blob.type, "application/pdf");
  assert.ok(result.blob.size > 0);
  const pdfText = await result.blob.text();
  assert.ok(pdfText.startsWith("%PDF-1.4"));
  assert.match(pdfText, /\/Type \/Catalog/);
  assert.match(pdfText, /\/Count 1/);
  assert.match(pdfText, /SYNTHETIC PDF PREVIEW/);
  assert.match(pdfText, /xref/);
  assert.ok(pdfText.endsWith("%%EOF"));
  assert.equal(result.fileName, "sample.pdf");
  assert.deepEqual(result.input, { fileName: "sample.docx", size: 5 });
  assert.equal(result.output.size, result.blob.size);
  assert.equal(result.engine.version, "phase-10.1");
  assert.ok(Number.isFinite(result.durationMs));
  assert.ok(result.durationMs >= 0);
});

test("mock reports the agreed indeterminate progress stages in order", async () => {
  const events = [];
  await convertDocxToPdf(makeDocx(), { onProgress: (event) => events.push(event) });

  assert.deepEqual(events.map((event) => event.stage), DOCX_CONVERSION_STAGES);
  assert.ok(events.every((event) => event.progress === null));
  assert.ok(events.every((event) => typeof event.message === "string" && event.message.length > 0));
});

test("progress callback exceptions do not interrupt the mock operation", async () => {
  const result = await convertDocxToPdf(makeDocx(), {
    onProgress() {
      throw new Error("consumer callback failure");
    }
  });

  assert.equal(result.blob.type, "application/pdf");
});

test("async progress callback rejection does not interrupt the mock operation", async () => {
  const result = await convertDocxToPdf(makeDocx(), {
    async onProgress() {
      throw new Error("consumer callback rejection");
    }
  });

  assert.equal(result.blob.type, "application/pdf");
});

test("mock rejects a non-File input", async () => {
  await assert.rejects(
    convertDocxToPdf(new Blob(["not a file"])),
    (error) => error instanceof DocxConversionError
      && error.code === "INVALID_FILE"
      && error.stage === "validating-input"
  );
});

test("mock rejects empty files, wrong extensions, and invalid ZIP signatures", async () => {
  await assert.rejects(convertDocxToPdf(makeDocx("empty.docx", [])), {
    name: "DocxConversionError",
    code: "INVALID_FILE",
    stage: "validating-input"
  });
  await assert.rejects(convertDocxToPdf(makeDocx("notes.doc")), {
    name: "DocxConversionError",
    code: "INVALID_FILE",
    stage: "validating-input"
  });
  await assert.rejects(convertDocxToPdf(makeDocx("broken.docx", [0x00, 0x01, 0x02, 0x03])), {
    name: "DocxConversionError",
    code: "INVALID_FILE",
    stage: "validating-input"
  });
});

test("mock rejects unsupported options and invalid progress callbacks", async () => {
  await assert.rejects(convertDocxToPdf(makeDocx(), { signal: new AbortController().signal }), {
    name: "DocxConversionError",
    code: "INVALID_FILE"
  });
  await assert.rejects(convertDocxToPdf(makeDocx(), { onProgress: true }), {
    name: "DocxConversionError",
    code: "INVALID_FILE"
  });
});

test("mock returns a safe PDF basename for path-like source names", async () => {
  const result = await convertDocxToPdf(makeDocx("../private/report.docx"));
  assert.equal(result.fileName, "report.pdf");
  assert.equal(result.input.fileName, "report.docx");
});
