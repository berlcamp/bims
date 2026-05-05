"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CertificateStatus } from "@/lib/db-types";
import { cancelRequest, denyRequest, issueRequest, markPaid } from "../../_actions";

export function RequestActions({
  requestId,
  status,
  paid,
}: {
  requestId: string;
  status: CertificateStatus;
  paid: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [showDeny, setShowDeny] = useState(false);
  const [denyReason, setDenyReason] = useState("");

  if (status === "denied" || status === "cancelled") {
    return null;
  }

  return (
    <div className="rounded-lg border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold">Actions</h3>
      <div className="flex flex-wrap gap-2">
        {status === "pending" && (
          <>
            <Button
              type="button"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  const r = await issueRequest(requestId);
                  if (r?.error) alert(r.error);
                })
              }
            >
              Issue & Generate PDF
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setShowDeny(true)}
            >
              Deny
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  if (!confirm("Cancel this request?")) return;
                  const r = await cancelRequest(requestId);
                  if (r?.error) alert(r.error);
                })
              }
            >
              Cancel
            </Button>
          </>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const r = await markPaid(requestId, !paid);
              if (r?.error) alert(r.error);
            })
          }
        >
          {paid ? "Mark unpaid" : "Mark as paid"}
        </Button>
      </div>
      {showDeny && (
        <div className="space-y-2 border-t pt-3">
          <Label htmlFor="deny-reason">Reason</Label>
          <Textarea
            id="deny-reason"
            rows={2}
            value={denyReason}
            onChange={(e) => setDenyReason(e.target.value)}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              disabled={isPending || !denyReason.trim()}
              onClick={() =>
                startTransition(async () => {
                  const r = await denyRequest(requestId, denyReason);
                  if (r?.error) alert(r.error);
                  setShowDeny(false);
                })
              }
            >
              Confirm deny
            </Button>
            <Button type="button" variant="ghost" onClick={() => setShowDeny(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
