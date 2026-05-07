"use client";

import * as React from "react";
import { Bell, Menu, Search, Sparkles, CommandIcon, Plus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useMobileShell } from "@/components/shell/mobile-shell";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/cn";

export function Topbar({
  title,
  subtitle,
  actions,
}: {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  const shell = useMobileShell();
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex min-h-[68px] items-center gap-2 border-b px-4 py-2 backdrop-blur-xl md:gap-4 md:px-6",
        "border-[var(--color-border)] bg-[var(--color-elevated-strong)]"
      )}
    >
      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={() => shell?.openMenu()}
        aria-label="Open menu"
        className="grid size-9 shrink-0 place-items-center rounded-md text-ink-500 transition-colors hover:bg-ink-100/70 hover:text-ink-800 md:hidden"
      >
        <Menu className="size-5" />
      </button>

      {/* Mobile brand mark (replaces title block on smallest screens) */}
      <div className="flex shrink-0 items-center gap-2 md:hidden">
        <LogoMark size={22} />
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        {title && (
          <div className="hidden min-w-0 flex-col gap-1 leading-tight md:flex">
            <h1 className="truncate font-display text-xl tracking-tight text-[var(--color-text-strong)]">
              {title}
            </h1>
            {subtitle && (
              <span className="truncate text-xs text-[var(--color-text-muted)]">{subtitle}</span>
            )}
          </div>
        )}
        {/* On mobile, just show the title compactly */}
        {title && (
          <h1 className="truncate font-display text-base tracking-tight text-[var(--color-text-strong)] md:hidden">
            {title}
          </h1>
        )}
      </div>

      {/* Desktop search */}
      <div className="hidden lg:flex items-center">
        <div className="group relative flex items-center">
          <Search className="absolute left-3 size-4 text-[var(--color-text-faint)] transition-colors group-focus-within:text-lavender-500" />
          <input
            placeholder="Search SKUs, vendors, POs…"
            className={cn(
              "h-9 w-80 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-input-bg-muted)] pl-9 pr-16 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-faint)]",
              "focus-visible:outline-none focus-visible:border-lavender-300 focus-visible:bg-[var(--color-input-bg)] focus-visible:ring-2 focus-visible:ring-lavender-200/40"
            )}
          />
          <kbd className="absolute right-2 inline-flex items-center gap-0.5 rounded border border-[var(--color-border)] bg-[var(--color-kbd-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-text-muted)]">
            <CommandIcon className="size-3" />K
          </kbd>
        </div>
      </div>

      {/* Mobile search icon */}
      <button
        type="button"
        aria-label="Search"
        className="grid size-9 place-items-center rounded-md text-ink-500 transition-colors hover:bg-ink-100/70 hover:text-ink-800 lg:hidden"
      >
        <Search className="size-4" />
      </button>

      <div className="flex items-center gap-1.5 md:gap-2">
        <div className="hidden md:contents">{actions}</div>
        <Button size="sm" variant="soft" className="hidden md:inline-flex">
          <Sparkles className="size-3.5" /> Ask Kolob
        </Button>
        <Button size="sm" variant="primary" className="hidden md:inline-flex">
          <Plus className="size-3.5" /> New PO
        </Button>
        <ThemeToggle />
        <Button size="icon" variant="ghost" aria-label="Notifications" className="hidden sm:inline-flex">
          <Bell className="size-4" />
        </Button>
        <Avatar className="size-8 md:size-9">
          <AvatarFallback>MS</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
