import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fullName, formatDate } from "@/lib/utils";
import type { Constituent, Household } from "@/lib/db-types";

export default async function HouseholdsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("households")
    .select("*, head:head_constituent_id (id, first_name, middle_name, last_name, suffix)")
    .order("household_no")
    .limit(200);
  if (q) query = query.or(`household_no.ilike.%${q}%,address_line.ilike.%${q}%,purok_sitio.ilike.%${q}%`);
  const { data, error } = await query;

  type Row = Household & { head: Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix"> | null };
  const rows = (data ?? []) as Row[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Households"
        description="Track households and their members."
        action={{ href: "/households/new", label: "New household" }}
      />
      <div className="flex items-center justify-between">
        <SearchInput placeholder="Search by no., address, purok…" />
        <span className="text-sm text-muted-foreground">{rows.length} shown</span>
      </div>
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Household no.</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Purok / Sitio</TableHead>
              <TableHead>Head</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-sm text-muted-foreground">
                  No households yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((h) => (
                <TableRow key={h.id}>
                  <TableCell>
                    <Link className="font-medium hover:underline" href={`/households/${h.id}`}>
                      {h.household_no}
                    </Link>
                  </TableCell>
                  <TableCell>{h.address_line ?? "—"}</TableCell>
                  <TableCell>{h.purok_sitio ?? "—"}</TableCell>
                  <TableCell>{h.head ? fullName(h.head) : "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(h.created_at)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
