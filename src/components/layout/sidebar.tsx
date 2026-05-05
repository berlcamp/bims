"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Home,
  ScrollText,
  FileBadge,
  Settings,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/constituents", label: "Constituents", icon: Users, adminOnly: false },
  { href: "/households", label: "Households", icon: Home, adminOnly: false },
  { href: "/cases", label: "Cases", icon: ScrollText, adminOnly: false },
  { href: "/certificates", label: "Certificates", icon: FileBadge, adminOnly: false },
  { href: "/settings", label: "Settings", icon: Settings, adminOnly: true },
  { href: "/users", label: "Users", icon: UserCog, adminOnly: true },
];

export function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const items = navItems.filter((i) => !i.adminOnly || role === "admin");

  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sidebar-primary">
          <span className="text-xs font-bold text-sidebar-primary-foreground">B</span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold tracking-wide text-white">BIMS</p>
          <p className="truncate text-[10px] leading-none text-sidebar-foreground/40">
            Barangay Records
          </p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 p-3 pt-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-100",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-sidebar-primary" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-sidebar-primary"
                    : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80"
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <p className="text-center text-[9px] uppercase tracking-widest text-sidebar-foreground/25">
          v1.0 · Staff Portal
        </p>
      </div>
    </aside>
  );
}
