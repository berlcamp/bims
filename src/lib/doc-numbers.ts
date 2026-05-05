import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function nextDocNumber(prefix: string, year?: number): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("next_doc_number", {
    p_prefix: prefix,
    p_year: year ?? null,
  });
  if (error || !data) throw new Error(`Failed to allocate ${prefix} number: ${error?.message}`);
  return data as string;
}
