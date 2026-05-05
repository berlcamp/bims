import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { CaseForm } from "../_components/case-form";

export default async function NewCasePage() {
  const supabase = await createClient();
  const { data: constituents } = await supabase
    .from("constituents")
    .select("id, first_name, middle_name, last_name, suffix")
    .order("last_name");
  return (
    <div className="space-y-6">
      <PageHeader title="File a new case" description="Record a blotter or complaint." />
      <CaseForm constituents={constituents ?? []} />
    </div>
  );
}
