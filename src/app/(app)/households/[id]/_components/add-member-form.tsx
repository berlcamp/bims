"use client";

import { useTransition } from "react";
import type { Constituent } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { fullName } from "@/lib/utils";
import { addMemberToHousehold } from "../../_actions";

type Candidate = Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix">;

export function AddMemberForm({
  householdId,
  candidates,
}: {
  householdId: string;
  candidates: Candidate[];
}) {
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await addMemberToHousehold(householdId, fd);
      if (res?.error) {
        alert(res.error);
        return;
      }
      form.reset();
    });
  };

  if (candidates.length === 0) {
    return <p className="text-sm text-muted-foreground">All constituents already belong to a household.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-2">
      <div className="flex-1 min-w-[14rem] space-y-1">
        <label className="text-xs font-medium">Constituent</label>
        <select
          name="constituent_id"
          required
          className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="" disabled>
            Select…
          </option>
          {candidates.map((c) => (
            <option key={c.id} value={c.id}>
              {fullName(c)}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-medium">Relationship</label>
        <select
          name="relationship_to_head"
          defaultValue=""
          className="flex h-9 w-40 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">—</option>
          <option value="head">Head</option>
          <option value="spouse">Spouse</option>
          <option value="child">Child</option>
          <option value="parent">Parent</option>
          <option value="sibling">Sibling</option>
          <option value="other">Other</option>
        </select>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Adding…" : "Add member"}
      </Button>
    </form>
  );
}
