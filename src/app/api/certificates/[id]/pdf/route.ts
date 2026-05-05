import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { ClearanceDocument } from "@/pdf/templates/clearance";
import { IndigencyDocument } from "@/pdf/templates/indigency";
import { ResidencyDocument } from "@/pdf/templates/residency";
import type {
  BarangaySettings,
  CertificateRequest,
  Constituent,
} from "@/lib/db-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [{ data: request }, { data: settings }] = await Promise.all([
    supabase
      .from("certificate_requests")
      .select("*, constituent:constituent_id (*)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("barangay_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!settings) return NextResponse.json({ error: "Barangay settings missing" }, { status: 500 });

  const r = request as CertificateRequest & { constituent: Constituent };
  const s = settings as BarangaySettings;

  const docElement =
    r.certificate_type === "clearance"
      ? ClearanceDocument({ settings: s, request: r, constituent: r.constituent })
      : r.certificate_type === "indigency"
      ? IndigencyDocument({ settings: s, request: r, constituent: r.constituent })
      : ResidencyDocument({ settings: s, request: r, constituent: r.constituent });

  const buffer = await renderToBuffer(docElement);

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${r.control_no}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
