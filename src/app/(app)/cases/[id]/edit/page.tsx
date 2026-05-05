import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { CaseForm } from "../../_components/case-form";
import type { Case } from "@/lib/db-types";

export default async function EditCasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: caseRow }, { data: constituents }] = await Promise.all([
    supabase.from("cases").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("constituents")
      .select("id, first_name, middle_name, last_name, suffix")
      .order("last_name"),
  ]);
  if (!caseRow) notFound();
  return (
    <div className="space-y-6">
      <PageHeader title={`Edit ${(caseRow as Case).case_no}`} />
      <CaseForm caseRow={caseRow as Case} constituents={constituents ?? []} />
    </div>
  );
}
