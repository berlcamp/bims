import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import type { BarangaySettings } from "@/lib/db-types";
import { SettingsForm } from "./_components/settings-form";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") {
    return (
      <div className="space-y-3">
        <PageHeader title="Settings" />
        <p className="text-sm text-destructive">Admin access required.</p>
      </div>
    );
  }

  const { data: settings } = await supabase
    .from("barangay_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Barangay settings"
        description="These details appear on all issued certificates."
      />
      <SettingsForm settings={settings as BarangaySettings} />
    </div>
  );
}
