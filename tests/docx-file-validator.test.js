import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { inspectDocxFile } from "../src/js/documents/docx-file-validator.js";

const makeZipFile = async (name, entries = {}, type = "") => {
  const zip = new JSZip();
  for (const [path, content] of Object.entries(entries)) zip.file(path, content);
  const bytes = await zip.generateAsync({ type: "uint8array" });
  return new File([bytes], name, { type });
};

const makeDocx = (name = "report.docx", type = "") => makeZipFile(name, {
  "[Content_Types].xml": '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
  "word/document.xml": '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>'
}, type);

test("accepts a structurally recognizable DOCX package when MIME type is empty", async () => {
  const file = await makeDocx("report.DOCX");
  const result = await inspectDocxFile(file);
  assert.deepEqual(result, {
    valid: true, fileName: "report.DOCX", size: file.size, mimeType: null
  });
});

test("does not rely on the browser-provided MIME type", async () => {
  const file = await makeDocx("report.docx", "application/octet-stream");
  assert.equal((await inspectDocxFile(file)).valid, true);
});

test("rejects non-File and unnamed input", async () => {
  assert.equal((await inspectDocxFile(null)).valid, false);
  assert.equal((await inspectDocxFile(new Blob(["data"]))).valid, false);
  assert.equal((await inspectDocxFile({ name: "report.docx", size: 10 })).valid, false);
});

test("rejects legacy DOC and other extensions", async () => {
  const legacy = await makeDocx("report.doc");
  const text = await makeDocx("report.txt");
  assert.match((await inspectDocxFile(legacy)).message, /legacy .doc/i);
  assert.equal((await inspectDocxFile(text)).valid, false);
});

test("rejects an empty DOCX", async () => {
  const file = new File([], "empty.docx");
  assert.match((await inspectDocxFile(file)).message, /empty/i);
});

test("rejects an archive without the required DOCX package entries", async () => {
  const file = await makeZipFile("not-docx.docx", { "readme.txt": "not a Word document" });
  assert.match((await inspectDocxFile(file)).message, /required DOCX package/i);
});

test("rejects malformed ZIP data even when the filename ends in .docx", async () => {
  const file = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00])], "broken.docx");
  assert.match((await inspectDocxFile(file)).message, /readable DOCX ZIP/i);
});

test("returns only basic file metadata and never reads document text", async () => {
  const file = await makeDocx("sample.docx");
  const result = await inspectDocxFile(file);
  assert.deepEqual(Object.keys(result).sort(), ["fileName", "mimeType", "size", "valid"]);
});
