import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

export const caseSchema = z
  .object({
    case_type: z.enum(["blotter", "complaint"]),
    complainant_id: optionalString,
    complainant_name: optionalString,
    respondent_id: optionalString,
    respondent_name: optionalString,
    incident_date: optionalString,
    location: optionalString,
    narrative: z.string().trim().min(1, "Narrative is required"),
    status: z
      .enum(["filed", "in_progress", "resolved", "dismissed", "endorsed"])
      .default("filed"),
    resolution: optionalString,
  })
  .refine(
    (v) => Boolean(v.complainant_id) || Boolean(v.complainant_name),
    { message: "Provide a complainant (registered or name)", path: ["complainant_name"] },
  )
  .refine(
    (v) => Boolean(v.respondent_id) || Boolean(v.respondent_name),
    { message: "Provide a respondent (registered or name)", path: ["respondent_name"] },
  );

export type CaseInput = z.infer<typeof caseSchema>;
