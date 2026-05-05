"use client";

import { useActionState, useEffect } from "react";
import type { BarangaySettings } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { updateSettings } from "../_actions";

export function SettingsForm({ settings }: { settings: BarangaySettings }) {
  const [state, formAction, isPending] = useActionState(updateSettings, { ok: false } as { ok?: boolean; error?: string });

  useEffect(() => {
    if (state.ok) toast({ title: "Saved", description: "Settings updated." });
    if (state.error) toast({ variant: "destructive", title: "Error", description: state.error });
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      <Section title="Barangay">
        <Field label="Barangay name" required>
          <Input name="name" required defaultValue={settings.name} />
        </Field>
        <Field label="Address">
          <Input name="address" defaultValue={settings.address ?? ""} />
        </Field>
        <Field label="City / Municipality">
          <Input name="city" defaultValue={settings.city ?? ""} />
        </Field>
        <Field label="Province">
          <Input name="province" defaultValue={settings.province ?? ""} />
        </Field>
        <Field label="Region">
          <Input name="region" defaultValue={settings.region ?? ""} />
        </Field>
      </Section>

      <Section title="Signatories">
        <Field label="Punong Barangay">
          <Input name="punong_barangay_name" defaultValue={settings.punong_barangay_name ?? ""} />
        </Field>
        <Field label="Barangay Secretary">
          <Input name="secretary_name" defaultValue={settings.secretary_name ?? ""} />
        </Field>
        <Field label="Barangay Treasurer">
          <Input name="treasurer_name" defaultValue={settings.treasurer_name ?? ""} />
        </Field>
      </Section>

      <Section title="Default certificate fees (PHP)">
        <Field label="Barangay Clearance">
          <Input
            type="number"
            step="0.01"
            min="0"
            name="default_clearance_fee"
            defaultValue={settings.default_clearance_fee}
          />
        </Field>
        <Field label="Certificate of Indigency">
          <Input
            type="number"
            step="0.01"
            min="0"
            name="default_indigency_fee"
            defaultValue={settings.default_indigency_fee}
          />
        </Field>
        <Field label="Certificate of Residency">
          <Input
            type="number"
            step="0.01"
            min="0"
            name="default_residency_fee"
            defaultValue={settings.default_residency_fee}
          />
        </Field>
      </Section>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save settings"}
      </Button>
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
