import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

async function safeCount(table: string, filter?: { column: string; value: string }) {
  const supabase = await createClient();
  let q = supabase.from(table).select("*", { count: "exact", head: true });
  if (filter) q = q.eq(filter.column, filter.value);
  const { count } = await q;
  return count ?? 0;
}

export default async function DashboardPage() {
  const [constituents, households, openCases, pendingCerts] = await Promise.all([
    safeCount("constituents"),
    safeCount("households"),
    safeCount("cases", { column: "status", value: "filed" }),
    safeCount("certificate_requests", { column: "status", value: "pending" }),
  ]);

  const cards = [
    { label: "Constituents", value: constituents },
    { label: "Households", value: households },
    { label: "Open cases", value: openCases },
    { label: "Pending certificates", value: pendingCerts },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of barangay records.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {c.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
