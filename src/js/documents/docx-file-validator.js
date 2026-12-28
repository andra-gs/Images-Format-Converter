import JSZip from "jszip";

/**
 * Local-only DOCX package sanity check.
 * Required package entries are checked without extracting document text.
 * This does not prove that the document is safe, complete, or fully supported.
 */
export async function inspectDocxFile(file) {
  if (typeof File === "undefined" || !(file instanceof File)) {
    return { valid: false, code: "INVALID_FILE", message: "Choose a DOCX file to continue." };
  }
  if (!file.name.toLowerCase().endsWith(".docx")) {
    return { valid: false, code: "INVALID_FILE", message: "Only modern .docx documents are supported. Legacy .doc files are not supported." };
  }
  if (file.size === 0) {
    return { valid: false, code: "INVALID_FILE", message: "The selected DOCX file is empty." };
  }

  try {
    const zip = await JSZip.loadAsync(file, { checkCRC32: false });
    const hasContentTypes = Boolean(zip.file("[Content_Types].xml"));
    const hasDocumentXml = Boolean(zip.file("word/document.xml"));

    if (!hasContentTypes || !hasDocumentXml) {
      return {
        valid: false,
        code: "INVALID_FILE",
        message: "The ZIP archive is missing required DOCX package components."
      };
    }
  } catch {
    return {
      valid: false,
      code: "INVALID_FILE",
      message: "The selected file is not a readable DOCX ZIP package."
    };
  }

  return {
    valid: true,
    fileName: file.name,
    size: file.size,
    mimeType: file.type || null
  };
}
