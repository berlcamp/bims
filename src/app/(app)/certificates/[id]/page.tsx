import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, fullName } from "@/lib/utils";
import type { CertificateRequest, Constituent } from "@/lib/db-types";
import { CERTIFICATE_LABELS } from "@/lib/schemas/certificate";
import { RequestActions } from "./_components/request-actions";

type Row = CertificateRequest & {
  constituent: Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix">;
};

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("certificate_requests")
    .select(
      `*,
       constituent:constituent_id (id, first_name, middle_name, last_name, suffix)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const r = data as Row;

  const isIssued = r.status === "issued";

  return (
    <div className="space-y-6">
      <PageHeader
        title={r.control_no}
        description={CERTIFICATE_LABELS[r.certificate_type]}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={
            isIssued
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
        {r.paid && <Badge variant="secondary">Paid</Badge>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Request</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div>
            <span className="text-muted-foreground">Constituent: </span>
            <Link className="font-medium hover:underline" href={`/constituents/${r.constituent.id}`}>
              {fullName(r.constituent)}
            </Link>
          </div>
          <div>
            <span className="text-muted-foreground">Purpose: </span>
            {r.purpose ?? "—"}
          </div>
          <div>
            <span className="text-muted-foreground">Fee: </span>
            PHP {Number(r.fee_amount).toFixed(2)}
          </div>
          <div>
            <span className="text-muted-foreground">Requested: </span>
            {formatDateTime(r.requested_at)}
          </div>
          {r.issued_at && (
            <div>
              <span className="text-muted-foreground">Issued: </span>
              {formatDateTime(r.issued_at)}
            </div>
          )}
          {r.remarks && (
            <div>
              <span className="text-muted-foreground">Remarks: </span>
              {r.remarks}
            </div>
          )}
        </CardContent>
      </Card>

      <RequestActions requestId={r.id} status={r.status} paid={r.paid} />

      {isIssued && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Certificate document</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <a href={`/api/certificates/${r.id}/pdf`} target="_blank" rel="noopener noreferrer">
                Download PDF
              </a>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
