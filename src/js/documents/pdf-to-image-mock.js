/**
 * Phase 9 UI-only mock for the PDF-to-Image engine.
 *
 * Keep this module isolated from production engine code. The UI imports the
 * adapter at ../documents/pdf-to-image.js; Phase 9.7 replaces the adapter's
 * mock re-export with Andra's PDF.js engine.
 * The mock intentionally reports a fixed three-page document; it does not
 * parse or render the supplied PDF bytes. Encrypted test fixtures may use the
 * explicit marker documented below; this is not real PDF encryption support.
 */

export class PdfToImageError extends Error {
  constructor(code, message, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = "PdfToImageError";
    this.code = code;
    this.pageNumber = options.pageNumber ?? null;
  }
}

const throwIfAborted = (signal) => {
  if (signal?.aborted) {
    throw new PdfToImageError("ABORTED", "The PDF operation was cancelled.");
  }
};

const notify = (callback, snapshot) => {
  try {
    callback?.(snapshot);
  } catch {
    // Progress callbacks must not interrupt the mock session.
  }
};

const PAGE_SIZES = [
  { widthPt: 595.28, heightPt: 841.89, rotation: 0 },
  { widthPt: 841.89, heightPt: 595.28, rotation: 0 },
  { widthPt: 612, heightPt: 792, rotation: 90 }
];

/**
 * Mock implementation of the agreed openPdfDocument(file, options) contract.
 * It is for UI development only and must never be used as a production engine.
 */
export async function openPdfDocument(file, options = {}) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new PdfToImageError("INVALID_OPTIONS", "PDF loading options must be an object.");
  }
  if (Object.keys(options).some((key) => !["password", "onPassword", "signal", "onProgress"].includes(key))) {
    throw new PdfToImageError("INVALID_OPTIONS", "An unsupported PDF loading option was provided.");
  }
  if (options.password !== undefined && typeof options.password !== "string") {
    throw new PdfToImageError("INVALID_OPTIONS", "The PDF password must be a string.");
  }
  if (options.onPassword !== undefined && typeof options.onPassword !== "function") {
    throw new PdfToImageError("INVALID_OPTIONS", "onPassword must be a function.");
  }

  const { signal, onProgress, onPassword } = options;
  throwIfAborted(signal);

  if (!(file instanceof Blob) || file.size === 0) {
    throw new PdfToImageError("INVALID_INPUT", "Choose a non-empty PDF file.");
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new PdfToImageError("LIMIT_EXCEEDED", "The PDF exceeds the 50 MiB mock limit.");
  }

  notify(onProgress, { phase: "loading", loaded: 0, total: file.size });
  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  throwIfAborted(signal);
  const signature = String.fromCharCode(...header);
  if (signature !== "%PDF-") {
    throw new PdfToImageError("INVALID_PDF", "The selected file does not have a PDF signature.");
  }

  // UI-only fixture format: add "%MOCK-ENCRYPTED:PASSWORD=<value>" after
  // the PDF header. This marker is deliberately not a real encryption parser.
  const fixtureText = await file.slice(0, Math.min(file.size, 2048)).text();
  const passwordMarker = fixtureText.match(/^%MOCK-ENCRYPTED:PASSWORD=(.*)$/m);
  if (passwordMarker) {
    const expectedPassword = passwordMarker[1].replace(/\r$/, "");
    let suppliedPassword = options.password;
    let reason = suppliedPassword === undefined ? "required" : "incorrect";
    while (suppliedPassword !== expectedPassword) {
      throwIfAborted(signal);
      if (typeof onPassword !== "function") {
        throw new PdfToImageError(reason === "incorrect" ? "INCORRECT_PASSWORD" : "PASSWORD_REQUIRED",
          reason === "incorrect" ? "The PDF password is incorrect." : "This PDF requires a password.");
      }
      let nextPassword;
      try {
        nextPassword = await onPassword({ reason });
      } catch (error) {
        throw new PdfToImageError("INVALID_OPTIONS", "The password callback failed.", { cause: error });
      }
      if (nextPassword === null || nextPassword === undefined) {
        throw new PdfToImageError(reason === "incorrect" ? "INCORRECT_PASSWORD" : "PASSWORD_REQUIRED",
          "The password request was cancelled.");
      }
      if (typeof nextPassword !== "string") {
        throw new PdfToImageError("INVALID_OPTIONS", "The password callback must return a string or null.");
      }
      suppliedPassword = nextPassword;
      reason = "incorrect";
    }
  }
  throwIfAborted(signal);
  notify(onProgress, { phase: "loading", loaded: file.size, total: file.size });

  let destroyed = false;

  const assertActive = () => {
    if (destroyed) {
      throw new PdfToImageError("INVALID_INPUT", "The mock PDF session has been destroyed.");
    }
  };

  return {
    numPages: PAGE_SIZES.length,
    fingerprint: "phase-9-ui-mock",
    async getPageInfo(pageNumber) {
      assertActive();
      if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > PAGE_SIZES.length) {
        throw new PdfToImageError("INVALID_PAGE", "The requested page does not exist.");
      }
      return { pageNumber, ...PAGE_SIZES[pageNumber - 1] };
    },
    async renderPage(pageNumber, renderOptions = {}) {
      assertActive();
      const { dpi = 150, signal: renderSignal, onProgress: onRenderProgress } = renderOptions;
      throwIfAborted(renderSignal);
      if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > PAGE_SIZES.length) {
        throw new PdfToImageError("INVALID_PAGE", "The requested page does not exist.", { pageNumber });
      }
      if (!Number.isFinite(dpi) || dpi < 72 || dpi > 600) {
        throw new PdfToImageError("INVALID_OPTIONS", "DPI must be between 72 and 600.", { pageNumber });
      }

      const page = PAGE_SIZES[pageNumber - 1];
      const rotated = page.rotation % 180 !== 0;
      const width = Math.ceil((rotated ? page.heightPt : page.widthPt) * dpi / 72);
      const height = Math.ceil((rotated ? page.widthPt : page.heightPt) * dpi / 72);
      if (width > 8192 || height > 8192 || width * height > 16_000_000) {
        throw new PdfToImageError("LIMIT_EXCEEDED", "The requested raster exceeds mock limits.", { pageNumber });
      }

      notify(onRenderProgress, { phase: "rendering", pageNumber });
      throwIfAborted(renderSignal);
      const imageData = new ImageData(width, height);
      imageData.data.fill(255);
      const left = Math.floor(width * 0.15);
      const availableWidth = Math.floor(width * 0.7);
      const lineHeight = Math.max(2, Math.round(dpi / 36));
      const lineGap = Math.max(12, Math.round(dpi / 5));
      let lineIndex = 0;
      for (let y = Math.floor(height * 0.18); y < height * 0.82; y += lineGap) {
        const lineWidth = Math.floor(availableWidth * (0.58 + (lineIndex % 4) * 0.1));
        for (let row = y; row < Math.min(y + lineHeight, height); row += 1) {
          for (let x = left; x < left + lineWidth; x += 1) {
            const offset = (row * width + x) * 4;
            imageData.data[offset] = 205;
            imageData.data[offset + 1] = 210;
            imageData.data[offset + 2] = 220;
            imageData.data[offset + 3] = 255;
          }
        }
        lineIndex += 1;
      }
      return { pageNumber, dpi, width, height, rotation: page.rotation, imageData };
    },
    async destroy() {
      destroyed = true;
    }
  };
}
