import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Topbar({ displayName, email }: { displayName: string; email: string }) {
  const initials = getInitials(displayName);
  return (
    <header className="flex h-14 items-center justify-end border-b bg-card px-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
            {initials}
          </div>
          <div className="hidden text-sm leading-tight sm:block">
            <p className="font-medium">{displayName}</p>
            {email && displayName !== email && (
              <p className="text-xs text-muted-foreground">{email}</p>
            )}
          </div>
        </div>
        <div className="h-5 w-px bg-border" />
        <form action="/auth/sign-out" method="post">
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </form>
      </div>
    </header>
  );
}
