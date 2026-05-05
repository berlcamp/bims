"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function CaseFilters() {
  const router = useRouter();
  const params = useSearchParams();

  const setParam = (key: string, value: string) => {
    const sp = new URLSearchParams(params.toString());
    if (value) sp.set(key, value);
    else sp.delete(key);
    router.replace(`?${sp.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Type</span>
        <select
          value={params.get("type") ?? ""}
          onChange={(e) => setParam("type", e.target.value)}
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">All</option>
          <option value="blotter">Blotter</option>
          <option value="complaint">Complaint</option>
        </select>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Status</span>
        <select
          value={params.get("status") ?? ""}
          onChange={(e) => setParam("status", e.target.value)}
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">All</option>
          <option value="filed">Filed</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
          <option value="endorsed">Endorsed</option>
        </select>
      </div>
    </div>
  );
}
