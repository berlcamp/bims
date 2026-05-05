import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./_components/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  const { next } = await searchParams;

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12"
      style={{ background: "oklch(0.17 0.055 265)" }}
    >
      {/* Subtle grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(oklch(1 0 0 / 0.04) 1px, transparent 1px),
            linear-gradient(90deg, oklch(1 0 0 / 0.04) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />
      {/* Gold ambient glow */}
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-80 w-80 rounded-full"
        style={{
          background: "oklch(0.75 0.135 82)",
          filter: "blur(100px)",
          opacity: 0.12,
        }}
      />
      {/* Deep blue ambient glow */}
      <div
        className="pointer-events-none absolute -bottom-40 -left-40 h-80 w-80 rounded-full"
        style={{
          background: "oklch(0.35 0.1 265)",
          filter: "blur(100px)",
          opacity: 0.4,
        }}
      />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold"
            style={{
              background: "oklch(0.75 0.135 82)",
              color: "oklch(0.145 0.025 265)",
            }}
          >
            B
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-widest text-white">BIMS</h1>
            <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-white/35">
              Barangay Information Management System
            </p>
          </div>
        </div>

        <Card className="border-white/10 shadow-2xl">
          <CardHeader className="pb-3 text-center">
            <CardTitle className="text-base font-semibold">Welcome back</CardTitle>
            <CardDescription className="text-sm">
              Sign in to manage barangay records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm next={next ?? "/dashboard"} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
