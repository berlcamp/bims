"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Constituent, Household } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { createConstituent, updateConstituent } from "../_actions";

type Props = {
  constituent?: Constituent;
  households: Pick<Household, "id" | "household_no" | "address_line">[];
};

export function ConstituentForm({ constituent, households }: Props) {
  const initial = { error: undefined as string | undefined };
  const action = constituent
    ? updateConstituent.bind(null, constituent.id)
    : createConstituent;
  const [state, formAction, isPending] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-6">
      <Section title="Personal information">
        <Field label="First name" required>
          <Input name="first_name" required defaultValue={constituent?.first_name ?? ""} />
        </Field>
        <Field label="Middle name">
          <Input name="middle_name" defaultValue={constituent?.middle_name ?? ""} />
        </Field>
        <Field label="Last name" required>
          <Input name="last_name" required defaultValue={constituent?.last_name ?? ""} />
        </Field>
        <Field label="Suffix">
          <Input name="suffix" defaultValue={constituent?.suffix ?? ""} placeholder="Jr., Sr., III" />
        </Field>
        <Field label="Sex" required>
          <select
            name="sex"
            required
            defaultValue={constituent?.sex ?? ""}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="" disabled>
              Select…
            </option>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
        </Field>
        <Field label="Birthdate">
          <Input type="date" name="birthdate" defaultValue={constituent?.birthdate ?? ""} />
        </Field>
        <Field label="Civil status">
          <select
            name="civil_status"
            defaultValue={constituent?.civil_status ?? ""}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">—</option>
            <option value="single">Single</option>
            <option value="married">Married</option>
            <option value="widowed">Widowed</option>
            <option value="separated">Separated</option>
            <option value="divorced">Divorced</option>
          </select>
        </Field>
        <Field label="Citizenship">
          <Input name="citizenship" defaultValue={constituent?.citizenship ?? "Filipino"} />
        </Field>
      </Section>

      <Section title="Contact & residency">
        <Field label="Contact number">
          <Input name="contact_no" defaultValue={constituent?.contact_no ?? ""} />
        </Field>
        <Field label="Email">
          <Input type="email" name="email" defaultValue={constituent?.email ?? ""} />
        </Field>
        <Field label="Occupation">
          <Input name="occupation" defaultValue={constituent?.occupation ?? ""} />
        </Field>
        <Field label="Date of residency">
          <Input type="date" name="date_of_residency" defaultValue={constituent?.date_of_residency ?? ""} />
        </Field>
      </Section>

      <Section title="Household">
        <Field label="Household">
          <select
            name="household_id"
            defaultValue={constituent?.household_id ?? ""}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">— Not assigned —</option>
            {households.map((h) => (
              <option key={h.id} value={h.id}>
                {h.household_no} {h.address_line ? `· ${h.address_line}` : ""}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Relationship to head">
          <select
            name="relationship_to_head"
            defaultValue={constituent?.relationship_to_head ?? ""}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">—</option>
            <option value="head">Head</option>
            <option value="spouse">Spouse</option>
            <option value="child">Child</option>
            <option value="parent">Parent</option>
            <option value="sibling">Sibling</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <div className="flex items-center gap-2 pt-6">
          <Checkbox id="is_voter" name="is_voter" defaultChecked={constituent?.is_voter ?? false} />
          <Label htmlFor="is_voter">Registered voter</Label>
        </div>
      </Section>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : constituent ? "Save changes" : "Create constituent"}
        </Button>
        <Button asChild type="button" variant="outline">
          <Link href={constituent ? `/constituents/${constituent.id}` : "/constituents"}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-5">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}
