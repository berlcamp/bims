"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Role } from "@/lib/db-types";

type ActionResult = { error?: string; ok?: boolean };

async function requireAdmin(): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, active")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin" || !profile.active) {
    return { ok: false, error: "Admin access required." };
  }
  return { ok: true };
}

export async function inviteUser(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return { error: guard.error };

  const email = formData.get("email")?.toString().trim();
  const fullName = formData.get("full_name")?.toString().trim() || null;
  const role = (formData.get("role")?.toString() || "staff") as Role;
  if (!email) return { error: "Email is required." };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  });
  if (error) return { error: error.message };
  if (data.user) {
    await admin
      .from("profiles")
      .update({ full_name: fullName, role })
      .eq("id", data.user.id);
  }
  revalidatePath("/users");
  return { ok: true };
}

export async function updateProfile(
  id: string,
  values: { full_name?: string | null; role?: Role; active?: boolean },
): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return { error: guard.error };
  const admin = createAdminClient();
  const { error } = await admin.from("profiles").update(values).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/users");
  return { ok: true };
}
