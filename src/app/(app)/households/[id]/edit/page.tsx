import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { HouseholdForm } from "../../_components/household-form";
import type { Household } from "@/lib/db-types";

export default async function EditHouseholdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("households").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="space-y-6">
      <PageHeader title={`Edit household ${(data as Household).household_no}`} />
      <HouseholdForm household={data as Household} />
    </div>
  );
}
