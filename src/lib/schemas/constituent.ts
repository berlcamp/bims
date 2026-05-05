import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

export const constituentSchema = z.object({
  first_name: z.string().trim().min(1, "Required"),
  middle_name: optionalString,
  last_name: z.string().trim().min(1, "Required"),
  suffix: optionalString,
  sex: z.enum(["M", "F"]),
  birthdate: optionalString,
  civil_status: z
    .enum(["single", "married", "widowed", "separated", "divorced"])
    .nullable()
    .optional(),
  contact_no: optionalString,
  email: z
    .union([z.string().email().or(z.literal(""))])
    .transform((v) => (v ? v : null))
    .nullable()
    .optional(),
  occupation: optionalString,
  citizenship: optionalString,
  household_id: optionalString,
  relationship_to_head: z
    .enum(["head", "spouse", "child", "parent", "sibling", "other"])
    .nullable()
    .optional(),
  is_voter: z.boolean().default(false),
  date_of_residency: optionalString,
});

export type ConstituentInput = z.infer<typeof constituentSchema>;
