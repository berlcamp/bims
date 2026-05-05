"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ActionResult = { error?: string; ok?: boolean };

export async function updateSettings(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const update = {
    name: formData.get("name")?.toString() ?? "",
    address: formData.get("address")?.toString() || null,
    city: formData.get("city")?.toString() || null,
    province: formData.get("province")?.toString() || null,
    region: formData.get("region")?.toString() || null,
    punong_barangay_name: formData.get("punong_barangay_name")?.toString() || null,
    secretary_name: formData.get("secretary_name")?.toString() || null,
    treasurer_name: formData.get("treasurer_name")?.toString() || null,
    default_clearance_fee: Number(formData.get("default_clearance_fee") ?? 0),
    default_indigency_fee: Number(formData.get("default_indigency_fee") ?? 0),
    default_residency_fee: Number(formData.get("default_residency_fee") ?? 0),
  };
  if (!update.name.trim()) return { error: "Barangay name is required." };
  const supabase = await createClient();
  const { error } = await supabase.from("barangay_settings").update(update).eq("id", 1);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { ok: true };
}
