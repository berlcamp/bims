"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { certificateRequestSchema, CERTIFICATE_PREFIXES } from "@/lib/schemas/certificate";
import { nextDocNumber } from "@/lib/doc-numbers";

type ActionResult = { error?: string };

function parseFormData(formData: FormData) {
  return {
    constituent_id: formData.get("constituent_id")?.toString() ?? "",
    certificate_type: formData.get("certificate_type")?.toString() ?? "",
    purpose: formData.get("purpose")?.toString() ?? "",
    fee_amount: formData.get("fee_amount")?.toString() ?? "0",
    paid: formData.get("paid") === "on",
    remarks: formData.get("remarks")?.toString() ?? "",
  };
}

export async function createRequest(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = certificateRequestSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  const supabase = await createClient();
  const control_no = await nextDocNumber(CERTIFICATE_PREFIXES[parsed.data.certificate_type]);
  const { data, error } = await supabase
    .from("certificate_requests")
    .insert({ control_no, ...parsed.data })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/certificates");
  redirect(`/certificates/${data.id}`);
}

export async function issueRequest(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("certificate_requests")
    .update({
      status: "issued",
      issued_at: new Date().toISOString(),
      issued_by: user?.id ?? null,
    })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/certificates");
  revalidatePath(`/certificates/${id}`);
  return {};
}

export async function denyRequest(id: string, remarks: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("certificate_requests")
    .update({ status: "denied", remarks })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/certificates/${id}`);
  return {};
}

export async function cancelRequest(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("certificate_requests")
    .update({ status: "cancelled" })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/certificates/${id}`);
  return {};
}

export async function markPaid(id: string, paid: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("certificate_requests")
    .update({ paid })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/certificates/${id}`);
  return {};
}
