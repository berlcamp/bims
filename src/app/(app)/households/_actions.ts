"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { householdSchema } from "@/lib/schemas/household";
import { nextDocNumber } from "@/lib/doc-numbers";

type ActionResult = { error?: string };

function parseFormData(formData: FormData) {
  return {
    address_line: formData.get("address_line")?.toString() ?? "",
    purok_sitio: formData.get("purok_sitio")?.toString() ?? "",
    head_constituent_id: formData.get("head_constituent_id")?.toString() || null,
    notes: formData.get("notes")?.toString() ?? "",
  };
}

export async function createHousehold(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = householdSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join("; ") };
  }
  const supabase = await createClient();
  const household_no = await nextDocNumber("HH");
  const { data, error } = await supabase
    .from("households")
    .insert({ household_no, ...parsed.data })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/households");
  redirect(`/households/${data.id}`);
}

export async function updateHousehold(id: string, _: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = householdSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join("; ") };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("households").update(parsed.data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/households");
  revalidatePath(`/households/${id}`);
  redirect(`/households/${id}`);
}

export async function deleteHousehold(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("households").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/households");
  redirect("/households");
}

export async function addMemberToHousehold(
  householdId: string,
  formData: FormData,
): Promise<ActionResult> {
  const constituentId = formData.get("constituent_id")?.toString();
  const relationship = formData.get("relationship_to_head")?.toString() || null;
  if (!constituentId) return { error: "Select a constituent" };
  const supabase = await createClient();
  const { error } = await supabase
    .from("constituents")
    .update({ household_id: householdId, relationship_to_head: relationship })
    .eq("id", constituentId);
  if (error) return { error: error.message };
  revalidatePath(`/households/${householdId}`);
  return {};
}

export async function removeMemberFromHousehold(
  householdId: string,
  constituentId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  // Clear member's link, and clear head pointer if this person was the head.
  const { error: e1 } = await supabase
    .from("constituents")
    .update({ household_id: null, relationship_to_head: null })
    .eq("id", constituentId);
  if (e1) return { error: e1.message };
  const { error: e2 } = await supabase
    .from("households")
    .update({ head_constituent_id: null })
    .eq("id", householdId)
    .eq("head_constituent_id", constituentId);
  if (e2) return { error: e2.message };
  revalidatePath(`/households/${householdId}`);
  return {};
}

export async function setHouseholdHead(
  householdId: string,
  constituentId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error: e1 } = await supabase
    .from("households")
    .update({ head_constituent_id: constituentId })
    .eq("id", householdId);
  if (e1) return { error: e1.message };
  const { error: e2 } = await supabase
    .from("constituents")
    .update({ relationship_to_head: "head" })
    .eq("id", constituentId);
  if (e2) return { error: e2.message };
  revalidatePath(`/households/${householdId}`);
  return {};
}
