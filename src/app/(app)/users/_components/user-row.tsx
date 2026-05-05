"use client";

import { useTransition } from "react";
import type { Role } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { updateProfile } from "../_actions";

export function UserRow({
  id,
  role,
  active,
  isSelf,
}: {
  id: string;
  role: Role;
  active: boolean;
  isSelf: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  const setRole = (next: Role) =>
    startTransition(async () => {
      const r = await updateProfile(id, { role: next });
      if (r?.error) alert(r.error);
    });

  const toggleActive = () =>
    startTransition(async () => {
      const r = await updateProfile(id, { active: !active });
      if (r?.error) alert(r.error);
    });

  return (
    <div className="flex flex-wrap gap-2">
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as Role)}
        disabled={isPending || isSelf}
        className="h-8 rounded-md border bg-background px-2 text-xs"
      >
        <option value="staff">Staff</option>
        <option value="clerk">Clerk</option>
        <option value="admin">Admin</option>
      </select>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={toggleActive}
        disabled={isPending || isSelf}
      >
        {active ? "Deactivate" : "Activate"}
      </Button>
    </div>
  );
}
