import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate, fullName } from "@/lib/utils";
import type { Case, Constituent } from "@/lib/db-types";
import { CaseFilters } from "./_components/case-filters";

type CaseRow = Case & {
  complainant: Pick<Constituent, "first_name" | "middle_name" | "last_name" | "suffix"> | null;
  respondent: Pick<Constituent, "first_name" | "middle_name" | "last_name" | "suffix"> | null;
};

export default async function CasesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string }>;
}) {
  const { type, status } = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("cases")
    .select(
      `*,
       complainant:complainant_id (first_name, middle_name, last_name, suffix),
       respondent:respondent_id (first_name, middle_name, last_name, suffix)`,
    )
    .order("reported_date", { ascending: false })
    .limit(200);
  if (type === "blotter" || type === "complaint") query = query.eq("case_type", type);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  const rows = (data ?? []) as CaseRow[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cases"
        description="Blotter records and complaints filed at the barangay."
        action={{ href: "/cases/new", label: "File new case" }}
      />
      <CaseFilters />
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Case no.</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Complainant</TableHead>
              <TableHead>Respondent</TableHead>
              <TableHead>Reported</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                  No cases found.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Link className="font-medium hover:underline" href={`/cases/${c.id}`}>
                      {c.case_no}
                    </Link>
                  </TableCell>
                  <TableCell className="capitalize">{c.case_type}</TableCell>
                  <TableCell>
                    {c.complainant ? fullName(c.complainant) : c.complainant_name ?? "—"}
                  </TableCell>
                  <TableCell>
                    {c.respondent ? fullName(c.respondent) : c.respondent_name ?? "—"}
                  </TableCell>
                  <TableCell>{formatDate(c.reported_date)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        c.status === "resolved"
                          ? "success"
                          : c.status === "in_progress"
                          ? "warning"
                          : c.status === "dismissed"
                          ? "secondary"
                          : "outline"
                      }
                      className="capitalize"
                    >
                      {c.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
