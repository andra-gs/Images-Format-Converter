/**
 * Runtime compatibility for PDF.js on browsers whose Map implementation
 * does not yet include Map.prototype.getOrInsertComputed().
 *
 * PDF.js 6.x uses this proposal-stage collection method internally.
 */
export function installPdfJsCompatibility(MapConstructor = globalThis.Map) {
  const prototype = MapConstructor?.prototype;
  if (!prototype || typeof prototype.getOrInsertComputed === "function") {
    return false;
  }

  Object.defineProperty(prototype, "getOrInsertComputed", {
    configurable: true,
    enumerable: false,
    writable: true,
    value(key, callback) {
      if (typeof callback !== "function") {
        throw new TypeError("Map.prototype.getOrInsertComputed callback must be a function.");
      }

      if (this.has(key)) {
        return this.get(key);
      }

      const value = callback(key);
      this.set(key, value);
      return value;
    }
  });

  return true;
}

// This module is imported before PDF.js so the method exists during its
// module initialization and later page-render operations.
installPdfJsCompatibility();
