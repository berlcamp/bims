import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

const NEXT_COOKIE = "bims_oauth_next";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorParam = searchParams.get("error_description") ?? searchParams.get("error");

  const cookieStore = await cookies();
  const stashedNext = cookieStore.get(NEXT_COOKIE)?.value;
  const next = stashedNext ? decodeURIComponent(stashedNext) : "/dashboard";
  const safeNext = next.startsWith("/") ? next : "/dashboard";

  // Always clear the cookie regardless of outcome.
  cookieStore.set(NEXT_COOKIE, "", { path: "/", maxAge: 0 });

  if (errorParam) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorParam)}`);
  }
  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent("Missing code")}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
