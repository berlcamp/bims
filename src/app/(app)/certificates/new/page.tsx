import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { RequestForm } from "../_components/request-form";
import type { BarangaySettings, CertificateType } from "@/lib/db-types";

export default async function NewCertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ constituent_id?: string }>;
}) {
  const { constituent_id } = await searchParams;
  const supabase = await createClient();
  const [{ data: constituents }, { data: settings }] = await Promise.all([
    supabase
      .from("constituents")
      .select("id, first_name, middle_name, last_name, suffix")
      .order("last_name"),
    supabase.from("barangay_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  const s = settings as BarangaySettings | null;
  const fees: Record<CertificateType, number> = {
    clearance: s?.default_clearance_fee ?? 0,
    indigency: s?.default_indigency_fee ?? 0,
    residency: s?.default_residency_fee ?? 0,
  };
  return (
    <div className="space-y-6">
      <PageHeader title="New certificate request" />
      <RequestForm
        constituents={constituents ?? []}
        defaultConstituentId={constituent_id}
        defaultFees={fees}
      />
    </div>
  );
}
