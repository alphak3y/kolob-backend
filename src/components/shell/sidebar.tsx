"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  PackageOpen,
  Boxes,
  Plug,
  Building2,
  Users,
  Settings,
  HelpCircle,
  ArrowLeftRight,
  ClipboardCheck,
  Truck,
  BarChart3,
  Hammer,
  MessageSquareText,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { Constellation } from "@/components/brand/constellation";
import { cn } from "@/lib/cn";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const PRIMARY: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/workshop", label: "Workshop", icon: Hammer, badge: "9" },
  { href: "/purchase-orders", label: "Purchase Orders", icon: ClipboardList, badge: "12" },
  { href: "/receiving", label: "Receiving", icon: PackageOpen, badge: "3" },
  { href: "/transfers", label: "Transfers", icon: ArrowLeftRight },
  { href: "/stock-counts", label: "Stock Counts", icon: ClipboardCheck },
  { href: "/catalog", label: "Catalog", icon: Boxes },
  { href: "/suppliers", label: "Suppliers", icon: Truck },
];

const SECONDARY: NavItem[] = [
  { href: "/outlets", label: "Outlets", icon: Building2 },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/integrations", label: "Integrations", icon: Plug, badge: "Lightspeed" },
  { href: "/team-board", label: "Team Board", icon: MessageSquareText },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[color:var(--color-elevated)] backdrop-blur-xl">
      {/* Brand zone */}
      <div className="relative overflow-hidden px-5 pt-5 pb-4 text-lavender-500">
        <Constellation className="opacity-50 text-lavender-400" density={18} />
        <div className="relative">
          <Logo />
          <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-ink-300">
            Command Center
          </p>
        </div>
      </div>

      {/* Org switcher */}
      <button
        className={cn(
          "mx-3 mb-3 flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[color:var(--color-card-strong)] px-3 py-2 text-left",
          "transition-colors hover:border-lavender-200 hover:bg-lavender-50/60"
        )}
      >
        <span className="grid size-7 place-items-center rounded-md bg-gradient-to-br from-lavender-400 to-lavender-700 text-[11px] font-semibold text-white">
          ZC
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-medium text-ink-800">
            Zion Cyclery
          </div>
          <div className="truncate text-[11px] text-ink-400">
            3 locations · Pro plan
          </div>
        </div>
        <ChevronUpDown className="size-4 text-ink-300" />
      </button>

      {/* Primary nav */}
      <nav className="flex-1 overflow-y-auto px-3">
        <NavSection items={PRIMARY} active={isActive} />
        <div className="mt-6 mb-2 px-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-300">
          Workspace
        </div>
        <NavSection items={SECONDARY} active={isActive} />
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--color-border)] p-3">
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-50 to-periwinkle-100/60 p-3">
          <div className="grid size-8 place-items-center rounded-md bg-[color:var(--color-card-strong)] shadow-sm">
            <LogoMark size={20} />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-medium text-ink-800">
              Welcome to Kolob
            </div>
            <div className="truncate text-[11px] text-ink-400">
              Tour the new dashboard
            </div>
          </div>
          <HelpCircle className="size-4 text-ink-300" />
        </div>
      </div>
    </aside>
  );
}

function NavSection({
  items,
  active,
}: {
  items: NavItem[];
  active: (href: string) => boolean;
}) {
  return (
    <ul className="space-y-0.5">
      {items.map(({ href, label, icon: Icon, badge }) => {
        const a = active(href);
        return (
          <li key={href}>
            <Link
              href={href}
              className={cn(
                "group relative flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm transition-all duration-200 ease-[var(--ease-out-celestial)]",
                a
                  ? "bg-gradient-to-r from-lavender-100 to-periwinkle-100/40 text-ink-900 shadow-[0_1px_0_rgba(255,255,255,0.6)_inset]"
                  : "text-ink-500 hover:bg-ink-100/60 hover:text-ink-800"
              )}
            >
              {a && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full bg-gradient-to-b from-lavender-400 to-lavender-700" />
              )}
              <Icon
                className={cn(
                  "size-4 transition-colors",
                  a ? "text-lavender-600" : "text-ink-400 group-hover:text-ink-600"
                )}
              />
              <span className="flex-1 truncate font-medium">{label}</span>
              {badge && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
                    a
                      ? "bg-[color:var(--color-card-strong)] text-lavender-700 shadow-sm"
                      : "bg-ink-100 text-ink-500 group-hover:bg-[color:var(--color-card-strong)]"
                  )}
                >
                  {badge}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ChevronUpDown({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden
    >
      <path d="M5 6l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 10l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
