import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { age, formatDate, fullName } from "@/lib/utils";
import type { Case, CertificateRequest, Constituent, Household } from "@/lib/db-types";
import { CERTIFICATE_LABELS } from "@/lib/schemas/certificate";

export default async function ConstituentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: constituent } = await supabase
    .from("constituents")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!constituent) notFound();
  const c = constituent as Constituent;

  const [{ data: household }, { data: householdMembers }, { data: cases }, { data: certs }] =
    await Promise.all([
      c.household_id
        ? supabase.from("households").select("*").eq("id", c.household_id).maybeSingle()
        : Promise.resolve({ data: null }),
      c.household_id
        ? supabase
            .from("constituents")
            .select("id, first_name, middle_name, last_name, suffix, relationship_to_head")
            .eq("household_id", c.household_id)
            .neq("id", c.id)
        : Promise.resolve({ data: [] }),
      supabase
        .from("cases")
        .select("*")
        .or(`complainant_id.eq.${c.id},respondent_id.eq.${c.id}`)
        .order("reported_date", { ascending: false }),
      supabase
        .from("certificate_requests")
        .select("*")
        .eq("constituent_id", c.id)
        .order("requested_at", { ascending: false }),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader title={fullName(c)} description="Constituent profile" />
      <div className="flex gap-2">
        <Button asChild variant="outline">
          <Link href={`/constituents/${c.id}/edit`}>Edit</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/certificates/new?constituent_id=${c.id}`}>Request certificate</Link>
        </Button>
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="household">Household</TabsTrigger>
          <TabsTrigger value="cases">Cases ({cases?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="certificates">Certificates ({certs?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardContent className="pt-6">
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Sex">{c.sex === "M" ? "Male" : "Female"}</Info>
                <Info label="Birthdate">
                  {c.birthdate ? `${formatDate(c.birthdate)} (age ${age(c.birthdate)})` : "—"}
                </Info>
                <Info label="Civil status" capitalize>
                  {c.civil_status ?? "—"}
                </Info>
                <Info label="Contact">{c.contact_no ?? "—"}</Info>
                <Info label="Email">{c.email ?? "—"}</Info>
                <Info label="Occupation">{c.occupation ?? "—"}</Info>
                <Info label="Citizenship">{c.citizenship ?? "—"}</Info>
                <Info label="Resident since">{formatDate(c.date_of_residency) || "—"}</Info>
                <Info label="Voter">{c.is_voter ? "Yes" : "No"}</Info>
              </dl>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="household">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {household
                  ? `Household ${(household as Household).household_no}`
                  : "Not assigned to a household"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {household && (
                <p className="text-sm text-muted-foreground">
                  {(household as Household).address_line ?? "—"}
                  {(household as Household).purok_sitio
                    ? ` · ${(household as Household).purok_sitio}`
                    : ""}
                </p>
              )}
              {householdMembers && householdMembers.length > 0 ? (
                <ul className="space-y-1 text-sm">
                  {householdMembers.map((m: { id: string; relationship_to_head: string | null } & Pick<Constituent, "first_name" | "middle_name" | "last_name" | "suffix">) => (
                    <li key={m.id} className="flex items-center gap-2">
                      <Link className="hover:underline" href={`/constituents/${m.id}`}>
                        {fullName(m)}
                      </Link>
                      {m.relationship_to_head && (
                        <Badge variant="outline" className="capitalize">
                          {m.relationship_to_head}
                        </Badge>
                      )}
                    </li>
                  ))}
                </ul>
              ) : household ? (
                <p className="text-sm text-muted-foreground">No other household members.</p>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cases">
          <Card>
            <CardContent className="pt-6">
              {cases && cases.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Case no.</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Reported</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(cases as Case[]).map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>
                          <Link className="font-medium hover:underline" href={`/cases/${row.id}`}>
                            {row.case_no}
                          </Link>
                        </TableCell>
                        <TableCell className="capitalize">{row.case_type}</TableCell>
                        <TableCell>
                          {row.complainant_id === c.id ? "Complainant" : "Respondent"}
                        </TableCell>
                        <TableCell>{formatDate(row.reported_date)}</TableCell>
                        <TableCell>
                          <CaseStatusBadge status={row.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No cases on record.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certificates">
          <Card>
            <CardContent className="pt-6">
              {certs && certs.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Control no.</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Requested</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(certs as CertificateRequest[]).map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <Link className="font-medium hover:underline" href={`/certificates/${r.id}`}>
                            {r.control_no}
                          </Link>
                        </TableCell>
                        <TableCell>{CERTIFICATE_LABELS[r.certificate_type]}</TableCell>
                        <TableCell>{r.purpose ?? "—"}</TableCell>
                        <TableCell>
                          <CertificateStatusBadge status={r.status} />
                        </TableCell>
                        <TableCell>{formatDate(r.requested_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No certificate requests yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Info({
  label,
  children,
  capitalize,
}: {
  label: string;
  children: React.ReactNode;
  capitalize?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={`text-sm ${capitalize ? "capitalize" : ""}`}>{children}</dd>
    </div>
  );
}

function CaseStatusBadge({ status }: { status: Case["status"] }) {
  const variant: Record<Case["status"], "outline" | "secondary" | "success" | "warning" | "destructive"> = {
    filed: "outline",
    in_progress: "warning",
    resolved: "success",
    dismissed: "secondary",
    endorsed: "secondary",
  };
  return (
    <Badge variant={variant[status]} className="capitalize">
      {status.replace("_", " ")}
    </Badge>
  );
}

function CertificateStatusBadge({ status }: { status: CertificateRequest["status"] }) {
  const variant: Record<CertificateRequest["status"], "outline" | "secondary" | "success" | "destructive"> = {
    pending: "outline",
    issued: "success",
    denied: "destructive",
    cancelled: "secondary",
  };
  return (
    <Badge variant={variant[status]} className="capitalize">
      {status}
    </Badge>
  );
}
