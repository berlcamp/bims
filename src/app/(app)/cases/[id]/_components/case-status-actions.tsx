"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CaseStatus } from "@/lib/db-types";
import { transitionStatus } from "../../_actions";

const TRANSITIONS: Record<CaseStatus, { to: CaseStatus; label: string }[]> = {
  filed: [
    { to: "in_progress", label: "Mark in progress" },
    { to: "dismissed", label: "Dismiss" },
    { to: "endorsed", label: "Endorse" },
  ],
  in_progress: [
    { to: "resolved", label: "Mark resolved" },
    { to: "dismissed", label: "Dismiss" },
    { to: "endorsed", label: "Endorse" },
  ],
  resolved: [{ to: "in_progress", label: "Reopen" }],
  dismissed: [{ to: "filed", label: "Reopen" }],
  endorsed: [{ to: "filed", label: "Bring back" }],
};

export function CaseStatusActions({
  caseId,
  status,
}: {
  caseId: string;
  status: CaseStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const [resolution, setResolution] = useState("");
  const [pendingTo, setPendingTo] = useState<CaseStatus | null>(null);
  const transitions = TRANSITIONS[status];

  const trigger = (to: CaseStatus) => {
    if (to === "resolved" || to === "dismissed" || to === "endorsed") {
      setPendingTo(to);
      return;
    }
    startTransition(async () => {
      const res = await transitionStatus(caseId, to);
      if (res?.error) alert(res.error);
    });
  };

  const submit = () => {
    if (!pendingTo) return;
    startTransition(async () => {
      const res = await transitionStatus(caseId, pendingTo, resolution);
      if (res?.error) alert(res.error);
      setPendingTo(null);
      setResolution("");
    });
  };

  return (
    <div className="rounded-lg border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold">Update status</h3>
      <div className="flex flex-wrap gap-2">
        {transitions.map((t) => (
          <Button
            key={t.to}
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => trigger(t.to)}
          >
            {t.label}
          </Button>
        ))}
      </div>
      {pendingTo && (
        <div className="space-y-2 border-t pt-3">
          <Label htmlFor="resolution-text">Resolution / notes</Label>
          <Textarea
            id="resolution-text"
            rows={3}
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="button" onClick={submit} disabled={isPending}>
              Confirm
            </Button>
            <Button type="button" variant="ghost" onClick={() => setPendingTo(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
