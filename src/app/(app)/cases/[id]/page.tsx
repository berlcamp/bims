import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime, fullName } from "@/lib/utils";
import type { Case, Constituent } from "@/lib/db-types";
import { CaseStatusActions } from "./_components/case-status-actions";

type CaseRow = Case & {
  complainant: Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix"> | null;
  respondent: Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix"> | null;
};

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("cases")
    .select(
      `*,
       complainant:complainant_id (id, first_name, middle_name, last_name, suffix),
       respondent:respondent_id (id, first_name, middle_name, last_name, suffix)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const c = data as CaseRow;

  return (
    <div className="space-y-6">
      <PageHeader
        title={c.case_no}
        description={`${c.case_type === "blotter" ? "Blotter record" : "Complaint"} · reported ${formatDate(c.reported_date)}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={
            c.status === "resolved"
              ? "success"
              : c.status === "in_progress"
              ? "warning"
              : "outline"
          }
          className="capitalize"
        >
          {c.status.replace("_", " ")}
        </Badge>
        <Button asChild variant="outline">
          <Link href={`/cases/${c.id}/edit`}>Edit</Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Complainant</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {c.complainant ? (
              <Link className="font-medium hover:underline" href={`/constituents/${c.complainant.id}`}>
                {fullName(c.complainant)}
              </Link>
            ) : (
              c.complainant_name ?? "—"
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Respondent</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {c.respondent ? (
              <Link className="font-medium hover:underline" href={`/constituents/${c.respondent.id}`}>
                {fullName(c.respondent)}
              </Link>
            ) : (
              c.respondent_name ?? "—"
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Incident details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <span className="text-muted-foreground">When:</span>{" "}
            {c.incident_date ? formatDateTime(c.incident_date) : "—"}
          </div>
          <div>
            <span className="text-muted-foreground">Where:</span> {c.location ?? "—"}
          </div>
          <div className="whitespace-pre-wrap">{c.narrative ?? "—"}</div>
        </CardContent>
      </Card>

      {c.resolution && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resolution</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <p className="whitespace-pre-wrap">{c.resolution}</p>
            {c.resolved_at && (
              <p className="mt-2 text-muted-foreground">Resolved {formatDateTime(c.resolved_at)}</p>
            )}
          </CardContent>
        </Card>
      )}

      <CaseStatusActions caseId={c.id} status={c.status} />
    </div>
  );
}
