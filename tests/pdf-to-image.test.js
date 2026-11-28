import test from "node:test";
import assert from "node:assert/strict";
import {
  createPdfToImageEngine,
  PdfToImageError
} from "../src/js/documents/pdf-to-image.js";

function makePdfFile({ size = 12, header = "%PDF-1.7" } = {}) {
  return new Blob([header, " ".repeat(Math.max(0, size - header.length))], {
    type: "application/pdf"
  });
}

function makeDocument({ numPages = 2, width = 612, height = 792, rotation = 0, render } = {}) {
  const renderCalls = [];
  let destroyCalls = 0;
  const document = {
    numPages,
    fingerprints: ["test-fingerprint"],
    async getPage(pageNumber) {
      return {
        rotate: rotation,
        getViewport({ scale }) {
          const rotated = Math.abs(rotation % 180) === 90;
          return {
            width: (rotated ? height : width) * scale,
            height: (rotated ? width : height) * scale,
            rotation
          };
        },
        render(args) {
          renderCalls.push({ pageNumber, ...args });
          return render
            ? render(pageNumber, args)
            : { promise: Promise.resolve(), cancel() {} };
        },
        cleanup() {}
      };
    },
    async destroy() {
      destroyCalls += 1;
    }
  };
  return {
    document,
    renderCalls,
    get destroyCalls() { return destroyCalls; }
  };
}

function makePdfJs(document, { beforeResolve } = {}) {
  let loadingTask;
  const pdfjs = {
    PasswordResponses: { NEED_PASSWORD: 1, INCORRECT_PASSWORD: 2 },
    getDocument(params) {
      loadingTask = {
        onProgress: null,
        onPassword: null,
        promise: new Promise((resolve, reject) => {
          queueMicrotask(async () => {
            try {
              loadingTask.onProgress?.({ loaded: 8, total: 12 });
              await beforeResolve?.(loadingTask, params);
              resolve(document);
            } catch (error) {
              reject(error);
            }
          });
        }),
        async destroy() {}
      };
      return loadingTask;
    }
  };
  return {
    pdfjs,
    get loadingTask() { return loadingTask; }
  };
}

function makeCanvasFactory() {
  const canvases = [];
  const factory = (width, height) => {
    const canvas = {
      width,
      height
    };
    const context = {
      getImageData(x, y, requestedWidth, requestedHeight) {
        return {
          width: requestedWidth,
          height: requestedHeight,
          data: new Uint8ClampedArray(requestedWidth * requestedHeight * 4)
        };
      }
    };
    canvases.push(canvas);
    return { canvas, context };
  };
  factory.createdCanvases = canvases;
  return factory;
}

test("opens a local PDF Blob and exposes page count and fingerprint", async () => {
  const mock = makeDocument();
  const { pdfjs } = makePdfJs(mock.document);
  const session = await createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile());

  assert.equal(session.numPages, 2);
  assert.equal(session.fingerprint, "test-fingerprint");
  await session.destroy();
});

test("rejects non-Blob, empty, invalid-header, and oversized inputs", async () => {
  const { pdfjs } = makePdfJs(makeDocument().document);
  const open = createPdfToImageEngine({
    pdfjs,
    limits: { maxFileBytes: 10 }
  }).openPdfDocument;

  await assert.rejects(open("not a Blob"), { code: "INVALID_INPUT" });
  await assert.rejects(open(new Blob([])), { code: "INVALID_INPUT" });
  await assert.rejects(open(makePdfFile({ header: "not a PDF!" })), { code: "LIMIT_EXCEEDED" });
});

test("rejects a PDF with an invalid signature before calling PDF.js", async () => {
  let called = false;
  const pdfjs = { getDocument() { called = true; throw new Error("should not run"); } };
  const open = createPdfToImageEngine({ pdfjs }).openPdfDocument;
  await assert.rejects(open(makePdfFile({ header: "NOPE!" })), { code: "INVALID_PDF" });
  assert.equal(called, false);
});

test("returns page metadata with intrinsic rotation applied to dimensions", async () => {
  const mock = makeDocument({ width: 612, height: 792, rotation: 90 });
  const { pdfjs } = makePdfJs(mock.document);
  const session = await createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile());

  assert.deepEqual(await session.getPageInfo(1), {
    pageNumber: 1,
    widthPt: 792,
    heightPt: 612,
    rotation: 90
  });
  await session.destroy();
});

test("rejects invalid page numbers", async () => {
  const { pdfjs } = makePdfJs(makeDocument().document);
  const session = await createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile());
  await assert.rejects(session.getPageInfo(0), { code: "INVALID_PAGE" });
  await assert.rejects(session.renderPage(3), { code: "INVALID_PAGE" });
  await session.destroy();
});

test("renders one page at the requested DPI and releases its temporary canvas", async () => {
  const mock = makeDocument();
  const { pdfjs } = makePdfJs(mock.document);
  const canvases = makeCanvasFactory();
  const session = await createPdfToImageEngine({
    pdfjs,
    canvasFactory: canvases
  }).openPdfDocument(makePdfFile());

  const rendered = await session.renderPage(2, { dpi: 72 }).catch((error) => {
    console.error("PDF_RENDER_DEBUG", error.cause?.stack || error.cause || error.stack);
    throw error;
  });
  assert.equal(rendered.pageNumber, 2);
  assert.equal(rendered.dpi, 72);
  assert.equal(rendered.width, 612);
  assert.equal(rendered.height, 792);
  assert.equal(rendered.imageData.width, 612);
  assert.equal(canvases.createdCanvases[0].width, 0);
  assert.equal(canvases.createdCanvases[0].height, 0);
  assert.equal(mock.renderCalls.length, 1);
  await session.destroy();
});

test("rejects invalid DPI and resource-limit violations before canvas allocation", async () => {
  const { pdfjs } = makePdfJs(makeDocument({ width: 2000, height: 2000 }).document);
  const canvases = makeCanvasFactory();
  const session = await createPdfToImageEngine({
    pdfjs,
    canvasFactory: canvases
  }).openPdfDocument(makePdfFile());

  await assert.rejects(session.renderPage(1, { dpi: 601 }), { code: "INVALID_OPTIONS" });
  await assert.rejects(session.renderPage(1, { dpi: 300 }), { code: "LIMIT_EXCEEDED" });
  assert.equal(canvases.createdCanvases.length, 0);
  await session.destroy();
});

test("maps password prompts to the callback and retries with the returned password", async () => {
  const mock = makeDocument();
  const { pdfjs } = makePdfJs(mock.document, {
    beforeResolve: async (task, params) => {
      assert.equal(params.password, undefined);
      task.onPassword((password) => {
        assert.equal(password, "secret");
      }, 1);
    }
  });
  let request;
  const session = await createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile(), {
    onPassword: async (value) => {
      request = value;
      return "secret";
    }
  });
  assert.deepEqual(request, { reason: "required" });
  await session.destroy();
});

test("rejects a password prompt when no callback is supplied", async () => {
  const { pdfjs } = makePdfJs(makeDocument().document, {
    beforeResolve: async (task) => task.onPassword(() => {}, 1)
  });
  await assert.rejects(
    createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile()),
    { code: "PASSWORD_REQUIRED" }
  );
});

test("cancels an active page render and maps it to ABORTED", async () => {
  const mock = makeDocument({
    render: () => {
      let reject;
      const promise = new Promise((_, rejectPromise) => { reject = rejectPromise; });
      return {
        promise,
        cancel() {
          const error = new Error("cancelled");
          error.name = "RenderingCancelledException";
          reject(error);
        }
      };
    }
  });
  const { pdfjs } = makePdfJs(mock.document);
  const session = await createPdfToImageEngine({
    pdfjs,
    canvasFactory: makeCanvasFactory()
  }).openPdfDocument(makePdfFile());
  const controller = new AbortController();
  const rendering = session.renderPage(1, { signal: controller.signal });
  setTimeout(() => controller.abort(), 0);
  await assert.rejects(rendering, { code: "ABORTED" });
  await session.destroy();
});

test("destroy is idempotent and prevents further page operations", async () => {
  const mock = makeDocument();
  const { pdfjs } = makePdfJs(mock.document);
  const session = await createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile());
  const first = session.destroy();
  const second = session.destroy();
  assert.equal(first, second);
  await first;
  assert.equal(mock.destroyCalls, 1);
  await assert.rejects(session.getPageInfo(1), { code: "INVALID_INPUT" });
});

test("progress callback exceptions do not interrupt PDF loading", async () => {
  const { pdfjs } = makePdfJs(makeDocument().document);
  const session = await createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile(), {
    onProgress() {
      throw new Error("UI callback failed");
    }
  });
  assert.equal(session.numPages, 2);
  await session.destroy();
});

test("rejects opening an already-aborted operation", async () => {
  const { pdfjs } = makePdfJs(makeDocument().document);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    createPdfToImageEngine({ pdfjs }).openPdfDocument(makePdfFile(), { signal: controller.signal }),
    (error) => error instanceof PdfToImageError && error.code === "ABORTED"
  );
});


test("prevents concurrent page renders in the same document session", async () => {
  const mock = makeDocument({
    render: () => {
      let reject;
      const promise = new Promise((_, rejectPromise) => { reject = rejectPromise; });
      return {
        promise,
        cancel() {
          const error = new Error("cancelled");
          error.name = "RenderingCancelledException";
          reject(error);
        }
      };
    }
  });
  const { pdfjs } = makePdfJs(mock.document);
  const session = await createPdfToImageEngine({
    pdfjs,
    canvasFactory: makeCanvasFactory()
  }).openPdfDocument(makePdfFile());
  const controller = new AbortController();
  const firstRender = session.renderPage(1, { signal: controller.signal });

  await assert.rejects(session.renderPage(2), { code: "INVALID_OPTIONS" });
  controller.abort();
  await assert.rejects(firstRender, { code: "ABORTED" });
  await session.destroy();
});
