import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate, fullName } from "@/lib/utils";
import type { CertificateRequest, Constituent } from "@/lib/db-types";
import { CERTIFICATE_LABELS } from "@/lib/schemas/certificate";

type Row = CertificateRequest & {
  constituent: Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix">;
};

export default async function CertificatesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("certificate_requests")
    .select(
      `*,
       constituent:constituent_id (id, first_name, middle_name, last_name, suffix)`,
    )
    .order("requested_at", { ascending: false })
    .limit(200);
  const rows = (data ?? []) as Row[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certificates"
        description="Issue and track certificate requests."
        action={{ href: "/certificates/new", label: "New request" }}
      />
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Control no.</TableHead>
              <TableHead>Constituent</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Requested</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                  No requests yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <Link className="font-medium hover:underline" href={`/certificates/${r.id}`}>
                      {r.control_no}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link className="hover:underline" href={`/constituents/${r.constituent.id}`}>
                      {fullName(r.constituent)}
                    </Link>
                  </TableCell>
                  <TableCell>{CERTIFICATE_LABELS[r.certificate_type]}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        r.status === "issued"
                          ? "success"
                          : r.status === "denied"
                          ? "destructive"
                          : r.status === "cancelled"
                          ? "secondary"
                          : "outline"
                      }
                      className="capitalize"
                    >
                      {r.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{r.paid ? "Yes" : "No"}</TableCell>
                  <TableCell>{formatDate(r.requested_at)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
