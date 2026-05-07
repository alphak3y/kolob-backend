"use client";

import * as React from "react";
import { Bell, Search, Sparkles, CommandIcon, Plus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-[var(--color-border)] bg-white/70 px-6 backdrop-blur-xl"
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {title && (
          <div className="flex min-w-0 flex-col leading-tight">
            <h1 className="truncate font-display text-xl tracking-tight text-ink-900">
              {title}
            </h1>
            {subtitle && (
              <span className="truncate text-xs text-ink-400">{subtitle}</span>
            )}
          </div>
        )}
      </div>

      <div className="hidden lg:flex items-center">
        <div className="group relative flex items-center">
          <Search className="absolute left-3 size-4 text-ink-300 transition-colors group-focus-within:text-lavender-500" />
          <input
            placeholder="Search SKUs, vendors, POs…"
            className={cn(
              "h-9 w-80 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-surface-2 pl-9 pr-16 text-sm text-ink-700 placeholder:text-ink-300",
              "focus-visible:outline-none focus-visible:border-lavender-300 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-lavender-200/60"
            )}
          />
          <kbd className="absolute right-2 inline-flex items-center gap-0.5 rounded border border-[var(--color-border)] bg-white px-1.5 py-0.5 text-[10px] font-medium text-ink-400">
            <CommandIcon className="size-3" />K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {actions}
        <Button size="sm" variant="soft" className="hidden md:inline-flex">
          <Sparkles className="size-3.5" /> Ask Kolob
        </Button>
        <Button size="sm" variant="primary" className="hidden md:inline-flex">
          <Plus className="size-3.5" /> New PO
        </Button>
        <Button size="icon" variant="ghost" aria-label="Notifications">
          <Bell className="size-4" />
        </Button>
        <Avatar>
          <AvatarFallback>MS</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
