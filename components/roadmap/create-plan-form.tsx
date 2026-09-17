"use client";

import { useActionState } from "react";
import { createWeekPlan } from "@/features/roadmap/actions";

export function CreatePlanForm() {
  const [state, action, pending] = useActionState(createWeekPlan, { message: "" });
  return <form action={action} className="create-plan-form">{state.message && <p role="alert" className="form-error">{state.message}</p>}<button className="button" type="submit" disabled={pending}>{pending ? "Creating your plan…" : "Create my seven-day plan"} <span aria-hidden="true">→</span></button></form>;
}
