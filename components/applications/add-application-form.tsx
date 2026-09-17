"use client";

import { useActionState } from "react";
import { addApplication } from "@/features/applications/actions";

export function AddApplicationForm() {
  const [state, action, pending] = useActionState(addApplication, { message: "" });
  return <form action={action} className="application-form">
    <div className="field-pair"><div><label htmlFor="company">Company</label><input id="company" name="company" minLength={2} maxLength={160} required placeholder="e.g. Acme" /></div><div><label htmlFor="title">Role</label><input id="title" name="title" minLength={2} maxLength={160} required placeholder="e.g. Data Analyst Intern" /></div></div>
    <div className="field-pair"><div><label htmlFor="sourceUrl">Job link <span className="optional">optional</span></label><input id="sourceUrl" name="sourceUrl" type="url" placeholder="https://company.com/careers/..." /></div><div><label htmlFor="deadline">Deadline <span className="optional">optional</span></label><input id="deadline" name="deadline" type="date" /></div></div>
    <div className="field-pair"><div><label htmlFor="stage">Current stage</label><select id="stage" name="stage" defaultValue="applied"><option value="saved">Saved</option><option value="applied">Applied</option><option value="assessment">Assessment</option><option value="interview">Interview</option><option value="offer">Offer</option><option value="rejected">Rejected</option></select></div><div><label htmlFor="notes">Notes <span className="optional">optional</span></label><textarea id="notes" name="notes" maxLength={2000} rows={3} placeholder="Contact, follow-up, or next step" /></div></div>
    {state.message && <p role="alert" className="form-error">{state.message}</p>}
    <button className="button" type="submit" disabled={pending}>{pending ? "Adding…" : "Add application"} <span aria-hidden="true">→</span></button>
  </form>;
}
