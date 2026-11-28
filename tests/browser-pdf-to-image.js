import { openPdfDocument } from "../src/js/documents/pdf-to-image.js";
import { convertImageDataToFormat } from "../src/js/core/conversion-service.js";

const elements = {
  file: document.querySelector("#pdf-file"),
  page: document.querySelector("#page-number"),
  dpi: document.querySelector("#dpi"),
  format: document.querySelector("#format"),
  quality: document.querySelector("#quality"),
  qualityValue: document.querySelector("#quality-value"),
  qualityLabel: document.querySelector("#quality-label"),
  metadata: document.querySelector("#metadata"),
  status: document.querySelector("#status"),
  preview: document.querySelector("#preview"),
  render: document.querySelector("#render"),
  cancel: document.querySelector("#cancel"),
  download: document.querySelector("#download")
};

let session = null;
let operationController = null;
let outputUrl = null;
let outputBlob = null;
let outputFilename = null;

function setStatus(message) {
  elements.status.textContent = message;
}

function clearOutput() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = null;
  outputBlob = null;
  outputFilename = null;
  elements.preview.removeAttribute("src");
  elements.preview.hidden = true;
  elements.download.disabled = true;
}

function setSessionControls(enabled) {
  elements.page.disabled = !enabled;
  elements.dpi.disabled = !enabled;
  elements.format.disabled = !enabled;
  elements.render.disabled = !enabled;
  elements.page.max = enabled ? String(session.numPages) : "1";
}

function setBusy(busy) {
  elements.file.disabled = busy;
  elements.render.disabled = busy || !session;
  elements.cancel.disabled = !busy;
  elements.dpi.disabled = busy || !session;
  elements.page.disabled = busy || !session;
  elements.format.disabled = busy || !session;
  elements.quality.disabled = busy || !session || elements.format.value === "png";
}

function updateQualityVisibility() {
  const isLossy = elements.format.value !== "png";
  elements.qualityLabel.hidden = !isLossy;
  elements.quality.disabled = !session || !isLossy || Boolean(operationController);
}

function reportProgress(snapshot) {
  if (snapshot.phase === "loading") {
    const total = snapshot.total > 0 ? ` / ${snapshot.total} bytes` : " bytes";
    setStatus(`Loading PDF: ${snapshot.loaded}${total}`);
  } else if (snapshot.phase === "rendering") {
    setStatus(`Rendering page ${snapshot.pageNumber}...`);
  }
}

async function closeSession() {
  if (operationController) operationController.abort();
  operationController = null;
  if (session) {
    const current = session;
    session = null;
    await current.destroy();
  }
  setSessionControls(false);
  clearOutput();
}

async function loadPdf(file) {
  await closeSession();
  if (!file) {
    elements.metadata.textContent = "No PDF loaded.";
    setStatus("Choose a PDF file to begin.");
    return;
  }

  operationController = new AbortController();
  setBusy(true);
  setStatus("Reading the selected PDF locally...");

  try {
    session = await openPdfDocument(file, {
      signal: operationController.signal,
      onProgress: reportProgress,
      onPassword: async ({ reason }) => {
        const message = reason === "incorrect"
          ? "Incorrect password. Enter the PDF password again:"
          : "This PDF is password-protected. Enter its password:";
        return window.prompt(message);
      }
    });

    const firstPage = await session.getPageInfo(1);
    elements.page.value = "1";
    elements.metadata.textContent = [
      `File: ${file.name}`,
      `Size: ${(file.size / 1024 / 1024).toFixed(2)} MiB`,
      `Pages: ${session.numPages}`,
      `Page 1: ${firstPage.widthPt.toFixed(2)} × ${firstPage.heightPt.toFixed(2)} pt`,
      `Rotation: ${firstPage.rotation}°`,
      `Fingerprint: ${session.fingerprint || "not provided"}`
    ].join("\n");
    setSessionControls(true);
    setStatus("PDF loaded. Choose a page, DPI, and output format.");
  } catch (error) {
    elements.metadata.textContent = "PDF could not be opened.";
    setStatus(`${error.code || error.name}: ${error.message}`);
  } finally {
    operationController = null;
    setBusy(false);
    updateQualityVisibility();
  }
}

async function renderSelectedPage() {
  if (!session) return;
  clearOutput();
  operationController = new AbortController();
  setBusy(true);

  let rendered = null;
  try {
    const pageNumber = Number(elements.page.value);
    const dpi = Number(elements.dpi.value);
    const format = elements.format.value;
    const quality = Number(elements.quality.value) / 100;

    const pageInfo = await session.getPageInfo(pageNumber);
    setStatus(`Preparing page ${pageNumber} (${pageInfo.widthPt.toFixed(1)} × ${pageInfo.heightPt.toFixed(1)} pt)...`);

    rendered = await session.renderPage(pageNumber, {
      dpi,
      signal: operationController.signal,
      onProgress: reportProgress
    });

    const result = await convertImageDataToFormat(rendered.imageData, format, {
      ...(format === "jpeg" || format === "webp" ? { quality } : {}),
      ...(format === "jpeg" ? { backgroundColor: "#ffffff" } : {})
    });

    outputBlob = result.blob;
    outputFilename = `pdf-page-${pageNumber}-${dpi}dpi.${format === "jpeg" ? "jpg" : format}`;
    outputUrl = URL.createObjectURL(outputBlob);
    elements.preview.src = outputUrl;
    elements.preview.hidden = false;
    elements.download.disabled = false;
    setStatus([
      `Rendered page ${pageNumber} successfully.`,
      `Output: ${result.width} × ${result.height} px`,
      `Format: ${format.toUpperCase()}`,
      `Size: ${(outputBlob.size / 1024).toFixed(1)} KiB`
    ].join("\n"));
  } catch (error) {
    setStatus(`${error.code || error.name}: ${error.message}`);
  } finally {
    // The UI owns ImageData and drops its reference immediately after encoding.
    rendered = null;
    operationController = null;
    setBusy(false);
    updateQualityVisibility();
  }
}

elements.file.addEventListener("change", () => loadPdf(elements.file.files?.[0]));
elements.render.addEventListener("click", renderSelectedPage);
elements.cancel.addEventListener("click", () => operationController?.abort());
elements.format.addEventListener("change", updateQualityVisibility);
elements.quality.addEventListener("input", () => {
  elements.qualityValue.value = `${elements.quality.value}%`;
  elements.qualityValue.textContent = `${elements.quality.value}%`;
});
elements.download.addEventListener("click", () => {
  if (!outputBlob || !outputUrl || !outputFilename) return;
  const anchor = document.createElement("a");
  anchor.href = outputUrl;
  anchor.download = outputFilename;
  anchor.click();
});
window.addEventListener("pagehide", () => {
  if (operationController) operationController.abort();
  if (session) void session.destroy();
  clearOutput();
});

updateQualityVisibility();
