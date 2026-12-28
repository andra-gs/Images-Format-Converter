import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import {
  convertDocxToPdf,
  DocxConversionError,
  DOCX_CONVERSION_STAGES
} from "../src/js/documents/docx-to-pdf-mock.js";

const makeDocx = async (name = "sample.docx") => {
  const zip = new JSZip();
  zip.file("[Content_Types].xml", '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>');
  zip.file("word/document.xml", '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>');
  const bytes = await zip.generateAsync({ type: "uint8array" });
  return new File([bytes], name, {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });
};

test("mock returns the proposed result shape with a synthetic PDF fixture", async () => {
  const file = await makeDocx();
  const result = await convertDocxToPdf(file);

  assert.ok(result.blob instanceof Blob);
  assert.equal(result.blob.type, "application/pdf");
  assert.ok(result.blob.size > 0);
  const pdfText = await result.blob.text();
  assert.ok(pdfText.startsWith("%PDF-1.4"));
  assert.match(pdfText, /\\/Type \\/Catalog/);
  assert.match(pdfText, /\\/Count 1/);
  assert.match(pdfText, /SYNTHETIC PDF PREVIEW/);
  assert.match(pdfText, /xref/);
  assert.ok(pdfText.endsWith("%%EOF"));
  assert.equal(result.fileName, "sample.pdf");
  assert.deepEqual(result.input, { fileName: "sample.docx", size: file.size });
  assert.equal(result.output.size, result.blob.size);
  assert.equal(result.engine.version, "phase-10.1");
  assert.ok(Number.isFinite(result.durationMs));
  assert.ok(result.durationMs >= 0);
});

test("mock reports the agreed indeterminate progress stages in order", async () => {
  const events = [];
  await convertDocxToPdf(await makeDocx(), { onProgress: (event) => events.push(event) });

  assert.deepEqual(events.map((event) => event.stage), DOCX_CONVERSION_STAGES);
  assert.ok(events.every((event) => event.progress === null));
  assert.ok(events.every((event) => typeof event.message === "string" && event.message.length > 0));
});

test("synchronous progress callback exceptions do not interrupt the mock operation", async () => {
  const result = await convertDocxToPdf(await makeDocx(), {
    onProgress() {
      throw new Error("consumer callback failure");
    }
  });

  assert.equal(result.blob.type, "application/pdf");
});

test("async progress callback rejection does not interrupt the mock operation", async () => {
  const result = await convertDocxToPdf(await makeDocx(), {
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

test("mock rejects empty files, wrong extensions, and invalid DOCX packages", async () => {
  await assert.rejects(convertDocxToPdf(new File([], "empty.docx")), {
    name: "DocxConversionError",
    code: "INVALID_FILE",
    stage: "validating-input"
  });
  await assert.rejects(convertDocxToPdf(await makeDocx("notes.doc")), {
    name: "DocxConversionError",
    code: "INVALID_FILE",
    stage: "validating-input"
  });
  const invalidZip = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00])], "broken.docx");
  await assert.rejects(convertDocxToPdf(invalidZip), {
    name: "DocxConversionError",
    code: "INVALID_FILE",
    stage: "validating-input"
  });
});

test("mock rejects unsupported options and invalid progress callbacks", async () => {
  await assert.rejects(convertDocxToPdf(await makeDocx(), { signal: new AbortController().signal }), {
    name: "DocxConversionError",
    code: "INVALID_FILE"
  });
  await assert.rejects(convertDocxToPdf(await makeDocx(), { onProgress: true }), {
    name: "DocxConversionError",
    code: "INVALID_FILE"
  });
});

test("mock returns safe output and input basenames for path-like source names", async () => {
  const result = await convertDocxToPdf(await makeDocx("../private/report.docx"));
  assert.equal(result.fileName, "report.pdf");
  assert.equal(result.input.fileName, "report.docx");
});
