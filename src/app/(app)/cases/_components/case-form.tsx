"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { Case, Constituent } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fullName } from "@/lib/utils";
import { createCase, updateCase } from "../_actions";

type Person = Pick<Constituent, "id" | "first_name" | "middle_name" | "last_name" | "suffix">;

export function CaseForm({
  caseRow,
  constituents,
}: {
  caseRow?: Case;
  constituents: Person[];
}) {
  const initial = { error: undefined as string | undefined };
  const action = caseRow ? updateCase.bind(null, caseRow.id) : createCase;
  const [state, formAction, isPending] = useActionState(action, initial);

  const [caseType, setCaseType] = useState<Case["case_type"]>(caseRow?.case_type ?? "blotter");
  const [status, setStatus] = useState<Case["status"]>(caseRow?.status ?? "filed");

  return (
    <form action={formAction} className="space-y-4">
      <div className="rounded-lg border bg-card p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="case_type">Case type</Label>
            <select
              id="case_type"
              name="case_type"
              required
              value={caseType}
              onChange={(e) => setCaseType(e.target.value as Case["case_type"])}
              className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="blotter">Blotter</option>
              <option value="complaint">Complaint / grievance</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="incident_date">Incident date</Label>
            <Input
              id="incident_date"
              type="datetime-local"
              name="incident_date"
              defaultValue={
                caseRow?.incident_date ? caseRow.incident_date.slice(0, 16) : ""
              }
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" defaultValue={caseRow?.location ?? ""} />
        </div>
      </div>

      <PartySection
        label="Complainant"
        idName="complainant_id"
        nameName="complainant_name"
        defaultId={caseRow?.complainant_id ?? null}
        defaultName={caseRow?.complainant_name ?? ""}
        constituents={constituents}
      />
      <PartySection
        label="Respondent"
        idName="respondent_id"
        nameName="respondent_name"
        defaultId={caseRow?.respondent_id ?? null}
        defaultName={caseRow?.respondent_name ?? ""}
        constituents={constituents}
      />

      <div className="rounded-lg border bg-card p-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="narrative">Narrative</Label>
          <Textarea
            id="narrative"
            name="narrative"
            required
            rows={6}
            defaultValue={caseRow?.narrative ?? ""}
          />
        </div>
      </div>

      <div className="rounded-lg border bg-card p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as Case["status"])}
              className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="filed">Filed</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
              <option value="endorsed">Endorsed</option>
            </select>
          </div>
        </div>
        {(status === "resolved" || status === "dismissed" || status === "endorsed") && (
          <div className="space-y-1.5">
            <Label htmlFor="resolution">Resolution</Label>
            <Textarea
              id="resolution"
              name="resolution"
              rows={3}
              defaultValue={caseRow?.resolution ?? ""}
            />
          </div>
        )}
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : caseRow ? "Save changes" : "File case"}
        </Button>
        <Button asChild type="button" variant="outline">
          <Link href={caseRow ? `/cases/${caseRow.id}` : "/cases"}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

function PartySection({
  label,
  idName,
  nameName,
  defaultId,
  defaultName,
  constituents,
}: {
  label: string;
  idName: string;
  nameName: string;
  defaultId: string | null;
  defaultName: string;
  constituents: Person[];
}) {
  const [registered, setRegistered] = useState(Boolean(defaultId));
  return (
    <div className="rounded-lg border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">{label}</h2>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setRegistered(true)}
            className={`rounded-md px-2 py-1 ${registered ? "bg-primary text-primary-foreground" : "border"}`}
          >
            Registered
          </button>
          <button
            type="button"
            onClick={() => setRegistered(false)}
            className={`rounded-md px-2 py-1 ${!registered ? "bg-primary text-primary-foreground" : "border"}`}
          >
            Free text
          </button>
        </div>
      </div>
      {registered ? (
        <div className="space-y-1.5">
          <Label>Constituent</Label>
          <select
            name={idName}
            defaultValue={defaultId ?? ""}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Select…</option>
            {constituents.map((c) => (
              <option key={c.id} value={c.id}>
                {fullName(c)}
              </option>
            ))}
          </select>
          <input type="hidden" name={nameName} value="" />
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label>Name</Label>
          <Input name={nameName} defaultValue={defaultName} placeholder="Full name" />
          <input type="hidden" name={idName} value="" />
        </div>
      )}
    </div>
  );
}
