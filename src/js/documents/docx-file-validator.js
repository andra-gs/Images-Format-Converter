/**
 * Shared local-only DOCX selection validation.
 * A ZIP signature does not prove that a package is valid OOXML.
 */
export async function inspectDocxFile(file) {
  if (!(file instanceof Blob) || typeof file.name !== "string") {
    return { valid: false, code: "INVALID_FILE", message: "Choose a DOCX file to continue." };
  }
  if (!file.name.toLowerCase().endsWith(".docx")) {
    return { valid: false, code: "INVALID_FILE", message: "Only modern .docx documents are supported. Legacy .doc files are not supported." };
  }
  if (file.size === 0) {
    return { valid: false, code: "INVALID_FILE", message: "The selected DOCX file is empty." };
  }

  let header;
  try {
    header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  } catch {
    return { valid: false, code: "INVALID_FILE", message: "The selected file could not be read locally." };
  }

  const isZipContainer = header.length === 4
    && header[0] === 0x50 && header[1] === 0x4b
    && header[2] === 0x03 && header[3] === 0x04;
  if (!isZipContainer) {
    return { valid: false, code: "INVALID_FILE", message: "The file does not have the expected DOCX ZIP-container signature." };
  }

  return {
    valid: true,
    fileName: file.name,
    size: file.size,
    mimeType: file.type || null
  };
}
