"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ClipboardList,
  Hammer,
  LayoutDashboard,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/cn";

interface MobileBottomNavProps {
  onMenuClick: () => void;
}

const ITEMS: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/workshop", label: "Workshop", icon: Hammer },
  { href: "/purchase-orders", label: "POs", icon: ClipboardList },
  { href: "/catalog", label: "Catalog", icon: Boxes },
];

export function MobileBottomNav({ onMenuClick }: MobileBottomNavProps) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      aria-label="Primary"
      className={cn(
        "fixed bottom-0 inset-x-0 z-40 md:hidden",
        "border-t border-[var(--color-border)] bg-[color:var(--color-elevated-strong)] backdrop-blur-xl",
        "pb-[env(safe-area-inset-bottom)]"
      )}
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
                  active ? "text-lavender-600" : "text-ink-400 hover:text-ink-700"
                )}
              >
                <Icon className={cn("size-5", active && "text-lavender-600")} />
                {label}
                {active && (
                  <span
                    aria-hidden
                    className="absolute top-0 h-0.5 w-10 rounded-b-full bg-gradient-to-r from-lavender-400 to-lavender-600"
                  />
                )}
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-14 w-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-ink-400 transition-colors hover:text-ink-700"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}
