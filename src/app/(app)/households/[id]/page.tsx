import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { fullName } from "@/lib/utils";
import type { Constituent, Household } from "@/lib/db-types";
import { AddMemberForm } from "./_components/add-member-form";
import { MemberActions } from "./_components/member-actions";

export default async function HouseholdDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: household } = await supabase
    .from("households")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!household) notFound();
  const h = household as Household;

  const [{ data: members }, { data: unassigned }] = await Promise.all([
    supabase
      .from("constituents")
      .select("id, first_name, middle_name, last_name, suffix, relationship_to_head")
      .eq("household_id", id)
      .order("relationship_to_head")
      .order("last_name"),
    supabase
      .from("constituents")
      .select("id, first_name, middle_name, last_name, suffix")
      .is("household_id", null)
      .order("last_name")
      .limit(200),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title={`Household ${h.household_no}`} description={h.address_line ?? ""} />
      <div className="flex gap-2">
        <Button asChild variant="outline">
          <Link href={`/households/${h.id}/edit`}>Edit</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Address</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>{h.address_line ?? "—"}</p>
          <p className="text-muted-foreground">{h.purok_sitio ?? ""}</p>
          {h.notes && <p className="pt-2 text-muted-foreground">{h.notes}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Members ({members?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {members && members.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Relationship</TableHead>
                  <TableHead className="w-px">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(members as (Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix"> & { relationship_to_head: string | null })[]).map((m) => {
                  const isHead = m.id === h.head_constituent_id;
                  return (
                    <TableRow key={m.id}>
                      <TableCell>
                        <Link className="font-medium hover:underline" href={`/constituents/${m.id}`}>
                          {fullName(m)}
                        </Link>
                        {isHead && <Badge variant="success" className="ml-2">Head</Badge>}
                      </TableCell>
                      <TableCell className="capitalize">{m.relationship_to_head ?? "—"}</TableCell>
                      <TableCell>
                        <MemberActions householdId={h.id} memberId={m.id} isHead={isHead} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground">No members yet.</p>
          )}

          <div className="border-t pt-4">
            <h3 className="mb-2 text-sm font-semibold">Add a member</h3>
            <AddMemberForm
              householdId={h.id}
              candidates={
                (unassigned as Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix">[]) ?? []
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
