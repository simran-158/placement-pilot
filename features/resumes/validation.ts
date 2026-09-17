const PDF_TYPE = "application/pdf";
const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MAX_BYTES = 5 * 1024 * 1024;

export function validateResumeBytes(name: string, mimeType: string, size: number, header: Uint8Array): string | null {
  if (size === 0) return "Choose a résumé file to upload.";
  if (size > MAX_BYTES) return "Your résumé must be 5 MB or smaller.";
  const lowerName = name.toLowerCase();
  const isPdf = lowerName.endsWith(".pdf") && mimeType === PDF_TYPE;
  const isDocx = lowerName.endsWith(".docx") && mimeType === DOCX_TYPE;
  if (!isPdf && !isDocx) return "Choose a PDF or DOCX résumé.";
  const pdfMagic = header.length >= 5 && header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46 && header[4] === 0x2d;
  const zipMagic = header.length >= 4 && header[0] === 0x50 && header[1] === 0x4b && header[2] === 0x03 && header[3] === 0x04;
  if ((isPdf && !pdfMagic) || (isDocx && !zipMagic)) return "The file does not match its PDF or DOCX format.";
  return null;
}
