import { z } from "zod";

export const certificateRequestSchema = z.object({
  constituent_id: z.string().uuid("Select a constituent"),
  certificate_type: z.enum(["clearance", "indigency", "residency"]),
  purpose: z.string().trim().min(1, "Purpose is required"),
  fee_amount: z.coerce.number().min(0).default(0),
  paid: z.boolean().default(false),
  remarks: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
});

export type CertificateRequestInput = z.infer<typeof certificateRequestSchema>;

export const CERTIFICATE_LABELS: Record<"clearance" | "indigency" | "residency", string> = {
  clearance: "Barangay Clearance",
  indigency: "Certificate of Indigency",
  residency: "Certificate of Residency",
};

export const CERTIFICATE_PREFIXES: Record<"clearance" | "indigency" | "residency", string> = {
  clearance: "CLR",
  indigency: "IND",
  residency: "RES",
};
