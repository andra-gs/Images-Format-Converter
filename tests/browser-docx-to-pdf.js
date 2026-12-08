const elements = {
  runtimeStatus: document.querySelector("#runtime-status"),
  file: document.querySelector("#docx-file"),
  convert: document.querySelector("#convert"),
  status: document.querySelector("#status"),
  details: document.querySelector("#details"),
  download: document.querySelector("#download"),
  preview: document.querySelector("#preview")
};

let runtimeAvailable = false;
let outputUrl = null;
let outputBlob = null;
let runtimeModulePromise = null;

function setStatus(message) {
  elements.status.textContent = message;
}

function clearOutput() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = null;
  outputBlob = null;
  elements.download.removeAttribute("href");
  elements.download.hidden = true;
  elements.preview.removeAttribute("src");
  elements.preview.hidden = true;
}

function formatMiB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

function hasJspiSupport() {
  return typeof WebAssembly.Suspending === "function"
    && typeof WebAssembly.promising === "function";
}

async function checkLocalAsset(path) {
  const response = await fetch(path, { method: "HEAD", cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Missing local runtime asset: ${path} (HTTP ${response.status})`);
  }
}

async function checkRuntime() {
  if (!hasJspiSupport()) {
    elements.runtimeStatus.textContent = [
      "Unsupported browser: this runtime requires WebAssembly JSPI.",
      "Required APIs: WebAssembly.Suspending and WebAssembly.promising."
    ].join("\n");
    return;
  }

  try {
    const assets = [
      "/tests/runtime-assets/engine.html",
      "/tests/runtime-assets/coop.js",
      "/tests/runtime-assets/libreoffice.js",
      "/tests/runtime-assets/bin/soffice.js",
      "/tests/runtime-assets/bin/soffice.wasm",
      "/tests/runtime-assets/bin/soffice.data",
      "/tests/runtime-assets/bin/soffice.data.js.metadata"
    ];
    await Promise.all(assets.map(checkLocalAsset));
    runtimeAvailable = true;
    elements.file.disabled = false;
    elements.convert.disabled = false;
    elements.runtimeStatus.textContent = [
      "JSPI support: available.",
      "Runtime assets: found on the same origin.",
      "Pinned runtime: LibreOffice WASM v0.2.0.",
      "No document has been sent to a remote conversion service."
    ].join("\n");
  } catch (error) {
    elements.runtimeStatus.textContent = [
      "Local runtime assets are not ready.",
      error.message,
      "Run: node scripts/fetch-docx-runtime.mjs"
    ].join("\n");
  }
}

async function loadRuntime() {
  if (!runtimeModulePromise) {
    runtimeModulePromise = import("/tests/runtime-assets/libreoffice.js")
      .then((module) => {
        if (typeof module.convert !== "function") {
          throw new Error("The pinned runtime does not expose convert().");
        }
        return module;
      })
      .catch((error) => {
        runtimeModulePromise = null;
        throw error;
      });
  }
  return runtimeModulePromise;
}

function getRuntimeRequests() {
  return performance.getEntriesByType("resource")
    .filter((entry) => new URL(entry.name).pathname.includes("/tests/runtime-assets/bin/"))
    .map((entry) => ({
      path: new URL(entry.name).pathname,
      durationMs: Number(entry.duration.toFixed(1)),
      transferBytes: entry.transferSize || 0
    }));
}

async function convertSelectedFile() {
  const file = elements.file.files?.[0];
  if (!runtimeAvailable || !file) return;

  clearOutput();
  elements.file.disabled = true;
  elements.convert.disabled = true;
  elements.details.textContent = "Conversion running...";
  setStatus("Reading the selected DOCX locally...");

  const inputReadStart = performance.now();
  let inputBytes;

  try {
    if (!file.name.toLowerCase().endsWith(".docx")) {
      throw new Error("Only modern .docx files are accepted in this phase.");
    }
    if (file.size === 0) {
      throw new Error("The selected file is empty.");
    }

    inputBytes = await file.arrayBuffer();
    const inputReadMs = performance.now() - inputReadStart;

    setStatus("Starting LibreOffice WASM. The first run may need to load about 80 MB of runtime assets.");
    const runtime = await loadRuntime();
    const conversionStart = performance.now();
    const outputs = await runtime.convert(
      [{ name: "phase-10-input.docx", bytes: inputBytes }],
      "pdf"
    );
    const runtimeAndConversionMs = performance.now() - conversionStart;

    if (!Array.isArray(outputs) || outputs.length !== 1) {
      throw new Error(`Expected exactly one PDF output, received ${outputs?.length ?? 0} files.`);
    }

    const output = outputs[0];
    const outputBytes = output?.bytes instanceof ArrayBuffer
      ? new Uint8Array(output.bytes)
      : ArrayBuffer.isView(output?.bytes)
        ? new Uint8Array(output.bytes.buffer, output.bytes.byteOffset, output.bytes.byteLength)
        : null;

    if (!outputBytes || outputBytes.length < 5) {
      throw new Error("The runtime returned an empty or invalid output buffer.");
    }

    const signature = new TextDecoder().decode(outputBytes.subarray(0, 5));
    if (signature !== "%PDF-") {
      throw new Error(`Output signature validation failed. Received: ${JSON.stringify(signature)}`);
    }

    const outputName = output.name?.toLowerCase().endsWith(".pdf")
      ? output.name
      : "converted.pdf";
    outputBlob = new Blob([outputBytes], { type: "application/pdf" });
    outputUrl = URL.createObjectURL(outputBlob);
    elements.download.href = outputUrl;
    elements.download.download = outputName;
    elements.download.hidden = false;
    elements.preview.src = outputUrl;
    elements.preview.hidden = false;

    const resourceRequests = getRuntimeRequests();
    elements.details.textContent = [
      `Browser: ${navigator.userAgent}`,
      "JSPI: supported (Suspending + promising)",
      `Input: ${file.name}`,
      `Input size: ${formatMiB(file.size)}`,
      `Input read: ${inputReadMs.toFixed(1)} ms`,
      `Runtime boot + conversion: ${runtimeAndConversionMs.toFixed(1)} ms`,
      `Output: ${outputName}`,
      `Output size: ${formatMiB(outputBlob.size)}`,
      `PDF signature: ${signature}`,
      "Peak WASM memory: not measured by this harness.",
      "Cancellation: not exposed by the upstream convert() API.",
      "Runtime asset requests:",
      ...resourceRequests.map((item) =>
        `- ${item.path}: ${item.durationMs} ms, transferSize ${item.transferBytes} bytes`
      )
    ].join("\n");

    setStatus("Conversion completed. Validate the page layout against a reference PDF before treating this as a successful fidelity test.");
  } catch (error) {
    setStatus(`${error.code || error.name}: ${error.message}`);
    elements.details.textContent = [
      `Browser: ${navigator.userAgent}`,
      `Input: ${file.name}`,
      `Input size: ${formatMiB(file.size)}`,
      `Error: ${error.stack || error.message}`,
      "Peak WASM memory: not measured by this harness."
    ].join("\n");
  } finally {
    inputBytes = null;
    elements.file.disabled = false;
    elements.convert.disabled = !runtimeAvailable;
  }
}

elements.file.addEventListener("change", () => {
  clearOutput();
  const file = elements.file.files?.[0];
  setStatus(file ? `Selected ${file.name} (${formatMiB(file.size)}).` : "Choose one DOCX file.");
});
elements.convert.addEventListener("click", convertSelectedFile);
window.addEventListener("pagehide", clearOutput);

checkRuntime();
