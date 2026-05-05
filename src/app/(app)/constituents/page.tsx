import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { fullName, formatDate, age } from "@/lib/utils";
import type { Constituent } from "@/lib/db-types";

export default async function ConstituentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("constituents")
    .select("*")
    .order("last_name", { ascending: true })
    .order("first_name", { ascending: true })
    .limit(200);
  if (q) {
    query = query.or(
      `first_name.ilike.%${q}%,last_name.ilike.%${q}%,middle_name.ilike.%${q}%`,
    );
  }
  const { data, error } = await query;
  const rows = (data ?? []) as Constituent[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Constituents"
        description="Resident records for the barangay."
        action={{ href: "/constituents/new", label: "New constituent" }}
      />
      <div className="flex items-center justify-between">
        <SearchInput placeholder="Search by name…" />
        <span className="text-sm text-muted-foreground">{rows.length} shown</span>
      </div>
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Sex</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Civil status</TableHead>
              <TableHead>Voter</TableHead>
              <TableHead>Added</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                  No constituents yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Link className="font-medium hover:underline" href={`/constituents/${c.id}`}>
                      {fullName(c)}
                    </Link>
                  </TableCell>
                  <TableCell>{c.sex}</TableCell>
                  <TableCell>{age(c.birthdate) ?? "—"}</TableCell>
                  <TableCell className="capitalize">{c.civil_status ?? "—"}</TableCell>
                  <TableCell>
                    {c.is_voter ? <Badge variant="success">Yes</Badge> : <Badge variant="outline">No</Badge>}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(c.created_at)}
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
