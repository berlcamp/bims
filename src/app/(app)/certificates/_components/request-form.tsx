"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { CertificateType, Constituent } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { fullName } from "@/lib/utils";
import { CERTIFICATE_LABELS } from "@/lib/schemas/certificate";
import { createRequest } from "../_actions";

type Person = Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix">;

export function RequestForm({
  constituents,
  defaultConstituentId,
  defaultFees,
}: {
  constituents: Person[];
  defaultConstituentId?: string;
  defaultFees: Record<CertificateType, number>;
}) {
  const initial = { error: undefined as string | undefined };
  const [state, formAction, isPending] = useActionState(createRequest, initial);
  const [type, setType] = useState<CertificateType>("clearance");

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="constituent_id">Constituent</Label>
          <select
            id="constituent_id"
            name="constituent_id"
            required
            defaultValue={defaultConstituentId ?? ""}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="" disabled>
              Select…
            </option>
            {constituents.map((c) => (
              <option key={c.id} value={c.id}>
                {fullName(c)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="certificate_type">Certificate</Label>
          <select
            id="certificate_type"
            name="certificate_type"
            value={type}
            onChange={(e) => setType(e.target.value as CertificateType)}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            {Object.entries(CERTIFICATE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="purpose">Purpose</Label>
        <Textarea id="purpose" name="purpose" rows={3} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="fee_amount">Fee (PHP)</Label>
          <Input
            id="fee_amount"
            name="fee_amount"
            type="number"
            step="0.01"
            min="0"
            key={type}
            defaultValue={defaultFees[type]}
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <Checkbox id="paid" name="paid" />
          <Label htmlFor="paid">Marked as paid</Label>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="remarks">Remarks</Label>
        <Textarea id="remarks" name="remarks" rows={2} />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Create request"}
        </Button>
        <Button asChild variant="outline" type="button">
          <Link href="/certificates">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
