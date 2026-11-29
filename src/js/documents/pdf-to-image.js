import { calculatePdfRasterDimensions, PDF_RASTER_DEFAULT_LIMITS } from "./pdf-raster-geometry.js";

const DEFAULT_LIMITS = Object.freeze({
  maxFileBytes: 50 * 1024 * 1024,
  maxPageCount: 200,
  ...PDF_RASTER_DEFAULT_LIMITS
});

const PASSWORD_REQUIRED = 1;
const INCORRECT_PASSWORD = 2;

export class PdfToImageError extends Error {
  constructor(code, message, { pageNumber = null, cause } = {}) {
    super(message);
    this.name = "PdfToImageError";
    this.code = code;
    this.pageNumber = pageNumber;
    if (cause !== undefined) this.cause = cause;
  }
}

function reportProgress(callback, snapshot) {
  try {
    callback?.(snapshot);
  } catch {
    // Consumer progress handlers must not interrupt document processing.
  }
}

function abortError() {
  return new PdfToImageError("ABORTED", "PDF processing was cancelled.");
}

function throwIfAborted(signal) {
  if (signal?.aborted) throw abortError();
}

function normalizeLimits(limits = {}) {
  if (!limits || typeof limits !== "object" || Array.isArray(limits)) {
    throw new TypeError("PDF limits must be an object.");
  }
  const result = { ...DEFAULT_LIMITS, ...limits };
  for (const key of ["maxFileBytes", "maxPageCount", "minDpi", "maxDpi", "maxDimension", "maxPixels"]) {
    if (!Number.isFinite(result[key]) || result[key] <= 0) {
      throw new TypeError(`PDF limit ${key} must be a positive finite number.`);
    }
  }
  if (result.minDpi > result.maxDpi) throw new TypeError("Minimum DPI cannot exceed maximum DPI.");
  return Object.freeze(result);
}

async function validatePdfBlob(file, limits) {
  if (!(file instanceof Blob)) {
    throw new PdfToImageError("INVALID_INPUT", "Select a valid PDF File or Blob.");
  }
  if (file.size === 0) {
    throw new PdfToImageError("INVALID_INPUT", "The selected PDF is empty.");
  }
  if (file.size > limits.maxFileBytes) {
    throw new PdfToImageError("LIMIT_EXCEEDED", "The PDF exceeds the 50 MiB input limit.");
  }

  const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const signature = new TextDecoder("latin1").decode(header);
  if (!signature.includes("%PDF-")) {
    throw new PdfToImageError("INVALID_PDF", "The selected file does not contain a valid PDF header.");
  }
}

function normalizePdfError(error, pdfjs) {
  if (error instanceof PdfToImageError) return error;
  const passwordResponses = pdfjs?.PasswordResponses || {};
  if (error?.name === "PasswordException") {
    const code = error.code === (passwordResponses.INCORRECT_PASSWORD ?? INCORRECT_PASSWORD)
      ? "INCORRECT_PASSWORD"
      : "PASSWORD_REQUIRED";
    return new PdfToImageError(code, code === "INCORRECT_PASSWORD"
      ? "The PDF password is incorrect."
      : "This PDF requires a password.", { cause: error });
  }
  if (error?.name === "AbortException" || error?.name === "RenderingCancelledException") {
    return abortError();
  }
  return new PdfToImageError("INVALID_PDF", "PDF.js could not open or parse this PDF.", { cause: error });
}

function createBrowserCanvas(width, height) {
  let canvas;
  if (typeof globalThis.OffscreenCanvas === "function") {
    canvas = new globalThis.OffscreenCanvas(width, height);
  } else if (typeof document !== "undefined" && typeof document.createElement === "function") {
    canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
  } else {
    throw new Error("Canvas is not available in this browser.");
  }

  const context = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
  if (!context) {
    canvas.width = 0;
    canvas.height = 0;
    throw new Error("A 2D Canvas context is not available.");
  }
  return { canvas, context };
}

function validatePageNumber(pageNumber, numPages) {
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > numPages) {
    throw new PdfToImageError("INVALID_PAGE", `Page number must be an integer between 1 and ${numPages}.`, {
      pageNumber: Number.isInteger(pageNumber) ? pageNumber : null
    });
  }
}

function validateRenderOptions(options = {}) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new PdfToImageError("INVALID_OPTIONS", "Render options must be an object.");
  }
  if (Object.keys(options).some((key) => !["dpi", "signal", "onProgress"].includes(key))) {
    throw new PdfToImageError("INVALID_OPTIONS", "An unsupported PDF render option was provided.");
  }
}

export function createPdfToImageEngine({
  pdfjs,
  canvasFactory = createBrowserCanvas,
  limits
} = {}) {
  if (!pdfjs || typeof pdfjs.getDocument !== "function") {
    throw new TypeError("A PDF.js adapter with getDocument() is required.");
  }
  const configuredLimits = normalizeLimits(limits);

  async function openPdfDocument(file, options = {}) {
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

    const { signal, onProgress } = options;
    throwIfAborted(signal);
    await validatePdfBlob(file, configuredLimits);
    throwIfAborted(signal);

    let bytes;
    try {
      bytes = new Uint8Array(await file.arrayBuffer());
    } catch (error) {
      throw new PdfToImageError("INVALID_INPUT", "The PDF file could not be read.", { cause: error });
    }
    throwIfAborted(signal);

    let loadingTask;
    let passwordReject;
    let abortReject;
    let settled = false;
    const passwordFailure = new Promise((_, reject) => { passwordReject = reject; });
    const abortFailure = new Promise((_, reject) => { abortReject = reject; });
    const onAbort = () => {
      abortReject(abortError());
      try { void loadingTask?.destroy?.(); } catch { /* best-effort cleanup */ }
    };

    try {
      loadingTask = pdfjs.getDocument({
        data: bytes,
        ...(options.password !== undefined ? { password: options.password } : {})
      });

      loadingTask.onProgress = (progress = {}) => {
        reportProgress(onProgress, {
          phase: "loading",
          loaded: Number.isFinite(progress.loaded) ? progress.loaded : 0,
          total: Number.isFinite(progress.total) ? progress.total : 0
        });
      };

      loadingTask.onPassword = (updatePassword, reason) => {
        const code = reason === (pdfjs.PasswordResponses?.INCORRECT_PASSWORD ?? INCORRECT_PASSWORD)
          ? "INCORRECT_PASSWORD"
          : "PASSWORD_REQUIRED";
        const request = { reason: code === "INCORRECT_PASSWORD" ? "incorrect" : "required" };

        if (typeof options.onPassword !== "function") {
          passwordReject(new PdfToImageError(code, code === "INCORRECT_PASSWORD"
            ? "The PDF password is incorrect."
            : "This PDF requires a password."));
          return;
        }

        Promise.resolve()
          .then(() => options.onPassword(request))
          .then((password) => {
            if (password === null || password === undefined) {
              passwordReject(new PdfToImageError(code, "The password request was cancelled."));
              return;
            }
            if (typeof password !== "string") {
              passwordReject(new PdfToImageError("INVALID_OPTIONS", "The password callback must return a non-empty string or null."));
              return;
            }
            updatePassword(password);
          })
          .catch((error) => {
            passwordReject(error instanceof PdfToImageError
              ? error
              : new PdfToImageError("INVALID_OPTIONS", "The password callback failed.", { cause: error }));
          });
      };

      if (signal) {
        if (signal.aborted) onAbort();
        else signal.addEventListener("abort", onAbort, { once: true });
      }

      const pdfDocument = await Promise.race([
        loadingTask.promise,
        passwordFailure,
        abortFailure
      ]);
      settled = true;
      throwIfAborted(signal);

      if (!Number.isInteger(pdfDocument.numPages) || pdfDocument.numPages < 1) {
        throw new PdfToImageError("INVALID_PDF", "The PDF does not contain any readable pages.");
      }
      if (pdfDocument.numPages > configuredLimits.maxPageCount) {
        throw new PdfToImageError("LIMIT_EXCEEDED", "The PDF exceeds the 200-page limit.");
      }

      return createDocumentSession(pdfDocument, loadingTask, configuredLimits, canvasFactory);
    } catch (error) {
      try { await loadingTask?.destroy?.(); } catch { /* preserve the original error */ }
      throw normalizePdfError(error, pdfjs);
    } finally {
      if (signal) signal.removeEventListener("abort", onAbort);
      // Keep the rejection promises observed if loading succeeds before a password callback fires.
      if (settled) {
        passwordFailure.catch(() => {});
        abortFailure.catch(() => {});
      }
    }
  }

  return Object.freeze({ openPdfDocument });
}

function createDocumentSession(pdfDocument, loadingTask, limits, canvasFactory) {
  const activeRenderTasks = new Set();
  let destroyed = false;
  let destroyPromise = null;
  let renderInProgress = false;

  function assertActive() {
    if (destroyed) {
      throw new PdfToImageError("INVALID_INPUT", "This PDF document session has already been destroyed.");
    }
  }

  async function getPageInfo(pageNumber) {
    assertActive();
    validatePageNumber(pageNumber, pdfDocument.numPages);
    let page;
    try {
      page = await pdfDocument.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      return {
        pageNumber,
        widthPt: viewport.width,
        heightPt: viewport.height,
        rotation: viewport.rotation ?? page.rotate ?? 0
      };
    } catch (error) {
      throw new PdfToImageError("INVALID_PDF", "The PDF page metadata could not be read.", {
        pageNumber,
        cause: error
      });
    } finally {
      page?.cleanup?.();
    }
  }

  async function renderPage(pageNumber, options = {}) {
    assertActive();
    validatePageNumber(pageNumber, pdfDocument.numPages);
    validateRenderOptions(options);

    const dpi = options.dpi ?? 150;
    const signal = options.signal;
    throwIfAborted(signal);

    if (!Number.isFinite(dpi) || dpi < limits.minDpi || dpi > limits.maxDpi) {
      throw new PdfToImageError("INVALID_OPTIONS", `DPI must be between ${limits.minDpi} and ${limits.maxDpi}.`, { pageNumber });
    }
    if (renderInProgress) {
      throw new PdfToImageError("INVALID_OPTIONS", "Only one PDF page may render at a time.", { pageNumber });
    }
    renderInProgress = true;

    let page;
    let canvas;
    let renderTask;
    let abortHandler;
    try {
      page = await pdfDocument.getPage(pageNumber);
      assertActive();
      throwIfAborted(signal);

      const baseViewport = page.getViewport({ scale: 1 });
      const dimensions = calculatePdfRasterDimensions({
        widthPt: baseViewport.width,
        heightPt: baseViewport.height,
        dpi,
        limits
      });
      const viewport = page.getViewport({ scale: dimensions.scale });
      const created = canvasFactory(dimensions.width, dimensions.height);
      canvas = created.canvas;
      const context = created.context;
      if (!canvas || !context || typeof context.getImageData !== "function") {
        throw new Error("The Canvas factory did not provide a readable 2D context.");
      }

      reportProgress(options.onProgress, { phase: "rendering", pageNumber });
      throwIfAborted(signal);
      renderTask = page.render({ canvasContext: context, viewport });
      activeRenderTasks.add(renderTask);

      let abortReject;
      const abortPromise = new Promise((_, reject) => { abortReject = reject; });
      abortHandler = () => {
        try { renderTask.cancel(); } catch { /* render task may already be complete */ }
        abortReject(abortError());
      };
      if (signal) {
        if (signal.aborted) abortHandler();
        else signal.addEventListener("abort", abortHandler, { once: true });
      }

      await Promise.race([renderTask.promise, abortPromise]);
      throwIfAborted(signal);
      const imageData = context.getImageData(0, 0, dimensions.width, dimensions.height);
      if (!imageData || imageData.width !== dimensions.width || imageData.height !== dimensions.height) {
        throw new Error("Canvas returned ImageData with unexpected dimensions.");
      }

      return {
        pageNumber,
        dpi,
        width: dimensions.width,
        height: dimensions.height,
        rotation: baseViewport.rotation ?? page.rotate ?? 0,
        imageData
      };
    } catch (error) {
      if (signal?.aborted) throw abortError();
      if (error instanceof RangeError) {
        throw new PdfToImageError("LIMIT_EXCEEDED", error.message, { pageNumber, cause: error });
      }
      const normalized = normalizePdfError(error, null);
      if (normalized.code === "INVALID_PDF") {
        const causeName = error?.name || "Error";
        const causeMessage = error?.message || "Unknown PDF.js rendering error.";
        console.error("[PDF Render Diagnostic]", {
          pageNumber,
          causeName,
          causeMessage,
          cause: error
        });
        throw new PdfToImageError(
          "RENDER_FAILED",
          `The selected PDF page could not be rendered (${causeName}): ${causeMessage}`,
          { pageNumber, cause: error }
        );
      }
      throw normalized;
    } finally {
      renderInProgress = false;
      if (signal && abortHandler) signal.removeEventListener("abort", abortHandler);
      if (renderTask) activeRenderTasks.delete(renderTask);
      page?.cleanup?.();
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  }

  function destroy() {
    if (destroyPromise) return destroyPromise;
    destroyed = true;
    for (const task of activeRenderTasks) {
      try { task.cancel(); } catch { /* best-effort cancellation */ }
    }
    destroyPromise = Promise.resolve()
      .then(() => pdfDocument.destroy?.() ?? loadingTask?.destroy?.())
      .catch(() => {
        throw new PdfToImageError("RENDER_FAILED", "PDF.js resources could not be released.");
      });
    return destroyPromise;
  }

  return Object.freeze({
    numPages: pdfDocument.numPages,
    fingerprint: pdfDocument.fingerprints?.[0] ?? pdfDocument.fingerprint ?? null,
    getPageInfo,
    renderPage,
    destroy
  });
}

export async function openPdfDocument(file, options = {}) {
  const { getPdfJsRuntime } = await import("./pdfjs-runtime.js");
  const engine = createPdfToImageEngine({ pdfjs: getPdfJsRuntime() });
  return engine.openPdfDocument(file, options);
}
