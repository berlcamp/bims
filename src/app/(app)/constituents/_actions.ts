"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { constituentSchema } from "@/lib/schemas/constituent";

type ActionResult = { error?: string };

function parseFormData(formData: FormData) {
  return {
    first_name: formData.get("first_name")?.toString() ?? "",
    middle_name: formData.get("middle_name")?.toString() ?? "",
    last_name: formData.get("last_name")?.toString() ?? "",
    suffix: formData.get("suffix")?.toString() ?? "",
    sex: formData.get("sex")?.toString() ?? "",
    birthdate: formData.get("birthdate")?.toString() ?? "",
    civil_status: formData.get("civil_status")?.toString() || null,
    contact_no: formData.get("contact_no")?.toString() ?? "",
    email: formData.get("email")?.toString() ?? "",
    occupation: formData.get("occupation")?.toString() ?? "",
    citizenship: formData.get("citizenship")?.toString() || "Filipino",
    household_id: formData.get("household_id")?.toString() || null,
    relationship_to_head: formData.get("relationship_to_head")?.toString() || null,
    is_voter: formData.get("is_voter") === "on",
    date_of_residency: formData.get("date_of_residency")?.toString() ?? "",
  };
}

export async function createConstituent(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = constituentSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("constituents")
    .insert(parsed.data)
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/constituents");
  redirect(`/constituents/${data.id}`);
}

export async function updateConstituent(id: string, _: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = constituentSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("constituents").update(parsed.data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/constituents");
  revalidatePath(`/constituents/${id}`);
  redirect(`/constituents/${id}`);
}

export async function deleteConstituent(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("constituents").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/constituents");
  redirect("/constituents");
}
