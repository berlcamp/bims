import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

export const householdSchema = z.object({
  address_line: optionalString,
  purok_sitio: optionalString,
  head_constituent_id: optionalString,
  notes: optionalString,
});

export type HouseholdInput = z.infer<typeof householdSchema>;
