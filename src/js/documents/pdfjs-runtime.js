// Install required collection-method compatibility before PDF.js is evaluated.
import "./pdfjs-compat.js";
import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Keep the worker local and version-matched with the installed PDF.js package.
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const assetBase = `${import.meta.env.BASE_URL}pdfjs/`;

export function getPdfJsRuntime() {
  return {
    PasswordResponses: pdfjsLib.PasswordResponses,
    getDocument(parameters) {
      return pdfjsLib.getDocument({
        cMapUrl: `${assetBase}cmaps/`,
        cMapPacked: true,
        standardFontDataUrl: `${assetBase}standard_fonts/`,
        wasmUrl: `${assetBase}wasm/`,
        iccUrl: `${assetBase}iccs/`,
        ...parameters
      });
    }
  };
}
