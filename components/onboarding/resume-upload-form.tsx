"use client";

import Link from "next/link";
import { useActionState } from "react";
import { uploadResume } from "@/features/resumes/actions";

export function ResumeUploadForm() {
  const [state, action, pending] = useActionState(uploadResume, { message: "" });
  return <div className="resume-panel"><form action={action} className="resume-form"><label htmlFor="resume">Your résumé</label><p>PDF or DOCX, up to 5 MB. Your file stays private to your account. After upload, you&apos;ll enter the details you want to use.</p><input id="resume" type="file" name="resume" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required />{state.message && <p role="alert" className="form-error">{state.message}</p>}<button className="button" type="submit" disabled={pending}>{pending ? "Uploading…" : "Upload and continue"}<span aria-hidden="true">→</span></button></form><div className="manual-option"><h2>Prefer to skip the file?</h2><p>You can add your skills and projects manually and continue without a résumé.</p><Link href="/onboarding?step=review">Enter details manually <span aria-hidden="true">→</span></Link></div></div>;
}
