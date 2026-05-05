"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { inviteUser } from "../_actions";

export function InviteForm() {
  const [state, formAction, isPending] = useActionState(inviteUser, {} as { ok?: boolean; error?: string });

  useEffect(() => {
    if (state.ok) toast({ title: "Invitation sent" });
    if (state.error) toast({ variant: "destructive", title: "Error", description: state.error });
  }, [state]);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-3">
      <div className="space-y-1.5">
        <Label htmlFor="invite-email">Email</Label>
        <Input id="invite-email" name="email" type="email" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="invite-name">Full name</Label>
        <Input id="invite-name" name="full_name" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="invite-role">Role</Label>
        <select
          id="invite-role"
          name="role"
          defaultValue="staff"
          className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="staff">Staff</option>
          <option value="clerk">Clerk</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div className="sm:col-span-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Sending…" : "Send invitation"}
        </Button>
      </div>
    </form>
  );
}
