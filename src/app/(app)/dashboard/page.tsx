import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { Users, Home, AlertCircle, FileCheck } from "lucide-react";

async function safeCount(table: string, filter?: { column: string; value: string }) {
  const supabase = await createClient();
  let q = supabase.from(table).select("*", { count: "exact", head: true });
  if (filter) q = q.eq(filter.column, filter.value);
  const { count } = await q;
  return count ?? 0;
}

const STAT_CONFIG = [
  { label: "Constituents", Icon: Users, bg: "bg-blue-50", fg: "text-blue-600" },
  { label: "Households", Icon: Home, bg: "bg-emerald-50", fg: "text-emerald-600" },
  { label: "Open Cases", Icon: AlertCircle, bg: "bg-amber-50", fg: "text-amber-600" },
  { label: "Pending Certificates", Icon: FileCheck, bg: "bg-violet-50", fg: "text-violet-600" },
];

export default async function DashboardPage() {
  const [constituents, households, openCases, pendingCerts] = await Promise.all([
    safeCount("constituents"),
    safeCount("households"),
    safeCount("cases", { column: "status", value: "filed" }),
    safeCount("certificate_requests", { column: "status", value: "pending" }),
  ]);

  const values = [constituents, households, openCases, pendingCerts];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of barangay records.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CONFIG.map(({ label, Icon, bg, fg }, i) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {label}
                </CardTitle>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}>
                  <Icon className={`h-4 w-4 ${fg}`} />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tabular-nums">{values[i]}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
