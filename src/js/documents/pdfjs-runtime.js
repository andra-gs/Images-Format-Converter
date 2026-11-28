import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Keep the worker local and version-matched with the installed PDF.js package.
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export function getPdfJsRuntime() {
  return pdfjsLib;
}
