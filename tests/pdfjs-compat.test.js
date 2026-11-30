import test from "node:test";
import assert from "node:assert/strict";
import { installPdfJsCompatibility } from "../src/js/documents/pdfjs-compat.js";

test("installs Map.prototype.getOrInsertComputed when it is missing", () => {
  class TestMap extends Map {}
  Object.defineProperty(TestMap.prototype, "getOrInsertComputed", {
    configurable: true,
    writable: true,
    value: undefined
  });

  const installed = installPdfJsCompatibility(TestMap);
  const map = new TestMap();

  assert.equal(installed, true);
  assert.equal(map.getOrInsertComputed("existing", () => "new"), "new");
  assert.equal(map.get("existing"), "new");
  assert.equal(map.getOrInsertComputed("existing", () => "unused"), "new");
});

test("passes the missing key to the computation callback", () => {
  class TestMap extends Map {}
  Object.defineProperty(TestMap.prototype, "getOrInsertComputed", {
    configurable: true,
    writable: true,
    value: undefined
  });
  installPdfJsCompatibility(TestMap);

  const map = new TestMap();
  assert.equal(map.getOrInsertComputed("page", (key) => `value:${key}`), "value:page");
});

test("rejects a non-function computation callback", () => {
  class TestMap extends Map {}
  Object.defineProperty(TestMap.prototype, "getOrInsertComputed", {
    configurable: true,
    writable: true,
    value: undefined
  });
  installPdfJsCompatibility(TestMap);

  assert.throws(
    () => new TestMap().getOrInsertComputed("key", null),
    /callback must be a function/
  );
});

test("does not replace an existing native implementation", () => {
  class TestMap extends Map {}
  const nativeMethod = function nativeMethod() {};
  Object.defineProperty(TestMap.prototype, "getOrInsertComputed", {
    configurable: true,
    value: nativeMethod
  });

  assert.equal(installPdfJsCompatibility(TestMap), false);
  assert.equal(TestMap.prototype.getOrInsertComputed, nativeMethod);
});
