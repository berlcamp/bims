import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { ConstituentForm } from "../_components/constituent-form";

export default async function NewConstituentPage() {
  const supabase = await createClient();
  const { data: households } = await supabase
    .from("households")
    .select("id, household_no, address_line")
    .order("household_no");
  return (
    <div className="space-y-6">
      <PageHeader title="New constituent" description="Add a resident to the barangay registry." />
      <ConstituentForm households={households ?? []} />
    </div>
  );
}
