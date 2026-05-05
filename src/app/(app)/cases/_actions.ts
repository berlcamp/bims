"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { caseSchema } from "@/lib/schemas/case";
import { nextDocNumber } from "@/lib/doc-numbers";
import type { CaseStatus } from "@/lib/db-types";

type ActionResult = { error?: string };

const PREFIX: Record<"blotter" | "complaint", string> = {
  blotter: "BLT",
  complaint: "CMP",
};

function parseFormData(formData: FormData) {
  return {
    case_type: formData.get("case_type")?.toString() ?? "",
    complainant_id: formData.get("complainant_id")?.toString() || null,
    complainant_name: formData.get("complainant_name")?.toString() ?? "",
    respondent_id: formData.get("respondent_id")?.toString() || null,
    respondent_name: formData.get("respondent_name")?.toString() ?? "",
    incident_date: formData.get("incident_date")?.toString() || null,
    location: formData.get("location")?.toString() ?? "",
    narrative: formData.get("narrative")?.toString() ?? "",
    status: formData.get("status")?.toString() || "filed",
    resolution: formData.get("resolution")?.toString() ?? "",
  };
}

export async function createCase(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = caseSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const case_no = await nextDocNumber(PREFIX[parsed.data.case_type]);
  const insertPayload = {
    ...parsed.data,
    case_no,
    recorded_by: user?.id ?? null,
  };
  const { data, error } = await supabase
    .from("cases")
    .insert(insertPayload)
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/cases");
  redirect(`/cases/${data.id}`);
}

export async function updateCase(id: string, _: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = caseSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  const supabase = await createClient();
  const update: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.status === "resolved" || parsed.data.status === "dismissed") {
    update.resolved_at = new Date().toISOString();
  } else if (parsed.data.status === "filed" || parsed.data.status === "in_progress") {
    update.resolved_at = null;
  }
  const { error } = await supabase.from("cases").update(update).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/cases");
  revalidatePath(`/cases/${id}`);
  redirect(`/cases/${id}`);
}

export async function transitionStatus(
  id: string,
  status: CaseStatus,
  resolution?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const update: Record<string, unknown> = { status };
  if (status === "resolved" || status === "dismissed" || status === "endorsed") {
    update.resolved_at = new Date().toISOString();
    if (resolution !== undefined) update.resolution = resolution;
  } else {
    update.resolved_at = null;
  }
  const { error } = await supabase.from("cases").update(update).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/cases/${id}`);
  revalidatePath("/cases");
  return {};
}

export async function deleteCase(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("cases").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/cases");
  redirect("/cases");
}
