"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { removeMemberFromHousehold, setHouseholdHead } from "../../_actions";

export function MemberActions({
  householdId,
  memberId,
  isHead,
}: {
  householdId: string;
  memberId: string;
  isHead: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      {!isHead && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const res = await setHouseholdHead(householdId, memberId);
              if (res?.error) alert(res.error);
            })
          }
        >
          Set as head
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isPending}
        onClick={() => {
          if (!confirm("Remove this member from the household?")) return;
          startTransition(async () => {
            const res = await removeMemberFromHousehold(householdId, memberId);
            if (res?.error) alert(res.error);
          });
        }}
      >
        Remove
      </Button>
    </div>
  );
}
