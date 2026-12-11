import test from "node:test";
import assert from "node:assert/strict";
import { inspectDocxFile } from "../src/js/documents/docx-file-validator.js";

const makeFile = (name, bytes, type = "") => {
  const file = new Blob([Uint8Array.from(bytes)], { type });
  Object.defineProperty(file, "name", { value: name });
  return file;
};

test("accepts a non-empty DOCX ZIP container when MIME type is empty", async () => {
  const file = makeFile("report.DOCX", [0x50, 0x4b, 0x03, 0x04, 0x00]);
  assert.deepEqual(await inspectDocxFile(file), {
    valid: true, fileName: "report.DOCX", size: 5, mimeType: null
  });
});

test("does not rely on the browser-provided MIME type", async () => {
  const file = makeFile("report.docx", [0x50, 0x4b, 0x03, 0x04], "application/octet-stream");
  assert.equal((await inspectDocxFile(file)).valid, true);
});

test("rejects non-Blob and unnamed input", async () => {
  assert.equal((await inspectDocxFile(null)).valid, false);
  assert.equal((await inspectDocxFile({ name: "report.docx", size: 10 })).valid, false);
});

test("rejects legacy DOC and other extensions", async () => {
  const legacy = makeFile("report.doc", [0x50, 0x4b, 0x03, 0x04]);
  const text = makeFile("report.txt", [0x50, 0x4b, 0x03, 0x04]);
  assert.match((await inspectDocxFile(legacy)).message, /\.docx/);
  assert.equal((await inspectDocxFile(text)).valid, false);
});

test("rejects an empty DOCX", async () => {
  const file = makeFile("empty.docx", []);
  assert.match((await inspectDocxFile(file)).message, /empty/i);
});

test("rejects a file without a ZIP local-header signature", async () => {
  const file = makeFile("fake.docx", [0x25, 0x50, 0x44, 0x46]);
  assert.match((await inspectDocxFile(file)).message, /signature/i);
});

test("returns only basic file metadata", async () => {
  const file = makeFile("sample.docx", [0x50, 0x4b, 0x03, 0x04]);
  const result = await inspectDocxFile(file);
  assert.deepEqual(Object.keys(result).sort(), ["fileName", "mimeType", "size", "valid"]);
});
