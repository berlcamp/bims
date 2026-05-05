import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { ConstituentForm } from "../../_components/constituent-form";
import type { Constituent } from "@/lib/db-types";

export default async function EditConstituentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: constituent }, { data: households }] = await Promise.all([
    supabase.from("constituents").select("*").eq("id", id).maybeSingle(),
    supabase.from("households").select("id, household_no, address_line").order("household_no"),
  ]);
  if (!constituent) notFound();
  return (
    <div className="space-y-6">
      <PageHeader title="Edit constituent" />
      <ConstituentForm constituent={constituent as Constituent} households={households ?? []} />
    </div>
  );
}
