"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Household } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createHousehold, updateHousehold } from "../_actions";

export function HouseholdForm({ household }: { household?: Household }) {
  const initial = { error: undefined as string | undefined };
  const action = household ? updateHousehold.bind(null, household.id) : createHousehold;
  const [state, formAction, isPending] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="address_line">Address</Label>
          <Input
            id="address_line"
            name="address_line"
            defaultValue={household?.address_line ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="purok_sitio">Purok / Sitio</Label>
          <Input id="purok_sitio" name="purok_sitio" defaultValue={household?.purok_sitio ?? ""} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" defaultValue={household?.notes ?? ""} rows={3} />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : household ? "Save changes" : "Create household"}
        </Button>
        <Button asChild type="button" variant="outline">
          <Link href={household ? `/households/${household.id}` : "/households"}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
