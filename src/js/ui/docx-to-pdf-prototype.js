import { createIcons, FileText, CloudUpload, ShieldCheck } from "lucide";
import "../../styles/main.css";
import "../../styles/docx-to-pdf-prototype.css";
import { inspectDocxFile } from "../documents/docx-file-validator.js";

const root = document.querySelector("#docx-prototype-root");
if (!root) throw new Error("DOCX prototype root was not found.");

root.innerHTML = \`
  <section class="docx-prototype" aria-labelledby="docx-prototype-title">
    <header class="docx-prototype-header">
      <div>
        <span class="docx-prototype-eyebrow">EXPERIMENTAL · PHASE 10</span>
        <h1 id="docx-prototype-title">DOCX to PDF</h1>
        <p>Select one modern Word document. File checks run locally in this browser.</p>
      </div>
      <span class="docx-prototype-tag">UI prototype only</span>
    </header>
    <input id="docx-file-input" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden>
    <div class="docx-upload" id="docx-dropzone" role="button" tabindex="0" aria-label="Choose a DOCX document or drop it here">
      <i data-lucide="cloud-upload" aria-hidden="true"></i>
      <strong>Drop a DOCX document here</strong>
      <span>or browse your device · One document at a time</span>
      <button class="docx-browse-button" id="docx-browse" type="button">Choose DOCX file</button>
    </div>
    <p class="docx-feedback" id="docx-feedback" role="status" aria-live="polite" hidden></p>
    <section class="docx-file-card" id="docx-file-card" aria-label="Selected document" hidden>
      <span class="docx-file-icon"><i data-lucide="file-text" aria-hidden="true"></i></span>
      <span class="docx-file-copy">
        <strong id="docx-file-name"></strong>
        <small id="docx-file-meta"></small>
        <span class="docx-validation-state"><i data-lucide="shield-check" aria-hidden="true"></i> Basic file checks passed</span>
      </span>
      <button class="docx-remove-button" id="docx-remove" type="button">Remove document</button>
    </section>
    <p class="docx-prototype-note">
      <strong>Prototype boundary:</strong> this step checks the file extension, non-empty size, and ZIP-container signature only. It does not inspect the full OOXML package or convert the document. Legacy <code>.doc</code> files are not supported. No document content is uploaded.
    </p>
  </section>
\`;

const icons = { FileText, CloudUpload, ShieldCheck };
const renderIcons = () => createIcons({ icons, attrs: { "aria-hidden": "true" }, root });
const $ = (selector) => root.querySelector(selector);
const input = $("#docx-file-input");
const dropzone = $("#docx-dropzone");
const browse = $("#docx-browse");
const feedback = $("#docx-feedback");
const fileCard = $("#docx-file-card");
const remove = $("#docx-remove");
let selectedFile = null;
let validationToken = 0;
let validating = false;

const formatBytes = (bytes) => {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1024 ** 2).toFixed(2) + " MB";
};

const showFeedback = (message, state = "info") => {
  feedback.textContent = message;
  feedback.dataset.state = state;
  feedback.hidden = !message;
};

const updateControls = () => {
  browse.disabled = validating;
  remove.disabled = validating || !selectedFile;
  dropzone.setAttribute("aria-busy", String(validating));
};

const clearSelection = () => {
  validationToken += 1;
  selectedFile = null;
  fileCard.hidden = true;
  input.value = "";
  showFeedback("");
  updateControls();
};

const selectFile = async (file) => {
  if (!file) return;
  const token = ++validationToken;
  selectedFile = null;
  fileCard.hidden = true;
  validating = true;
  updateControls();
  showFeedback("Checking the selected file locally…");

  try {
    const result = await inspectDocxFile(file);
    if (token !== validationToken) return;
    if (!result.valid) {
      showFeedback(result.message, "error");
      return;
    }

    selectedFile = file;
    $("#docx-file-name").textContent = result.fileName;
    const mimeLabel = result.mimeType || "MIME type unavailable";
    $("#docx-file-meta").textContent = formatBytes(result.size) + " · DOCX · " + mimeLabel;
    fileCard.hidden = false;
    showFeedback("The document passed the basic local file checks. Full DOCX package validation belongs to a later engine stage.", "success");
    renderIcons();
  } catch {
    if (token === validationToken) showFeedback("The selected file could not be checked. Please choose it again.", "error");
  } finally {
    if (token === validationToken) {
      validating = false;
      updateControls();
    }
  }
};

browse.addEventListener("click", () => input.click());
dropzone.addEventListener("click", (event) => {
  if (!event.target.closest("button")) input.click();
});
dropzone.addEventListener("keydown", (event) => {
  if (event.target !== dropzone) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    input.click();
  }
});
input.addEventListener("change", () => {
  const files = [...(input.files || [])];
  if (files.length > 1) showFeedback("Select one DOCX document at a time.", "error");
  else void selectFile(files[0]);
  input.value = "";
});

for (const eventName of ["dragenter", "dragover"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragging");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragging");
  });
}
dropzone.addEventListener("drop", (event) => {
  const files = [...(event.dataTransfer?.files || [])];
  if (files.length !== 1) {
    showFeedback(files.length > 1 ? "Select one DOCX document at a time." : "Drop a DOCX document to begin.", "error");
    return;
  }
  void selectFile(files[0]);
});
remove.addEventListener("click", clearSelection);

updateControls();
renderIcons();
