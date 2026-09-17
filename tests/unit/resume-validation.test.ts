import { describe, expect, it } from "vitest";
import { validateResumeBytes } from "@/features/resumes/validation";

const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
const docx = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);

describe("resume upload validation", () => {
  it("accepts a PDF with matching content and metadata", () => {
    expect(validateResumeBytes("resume.pdf", "application/pdf", 1000, pdf)).toBeNull();
  });

  it("accepts a DOCX with matching content and metadata", () => {
    expect(validateResumeBytes("resume.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", 1000, docx)).toBeNull();
  });

  it("rejects a disguised executable", () => {
    expect(validateResumeBytes("resume.pdf", "application/pdf", 1000, new Uint8Array([0x4d, 0x5a]))).toMatch(/file does not match/i);
  });

  it("rejects files over 5 MB", () => {
    expect(validateResumeBytes("resume.pdf", "application/pdf", 5 * 1024 * 1024 + 1, pdf)).toMatch(/5 MB/i);
  });
});
