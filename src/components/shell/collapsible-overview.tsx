"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, PanelTopClose, PanelTopOpen } from "lucide-react";
import { cn } from "@/lib/cn";

interface CollapsibleOverviewProps {
  /** Per-page key for localStorage persistence (e.g. "workshop", "po-list"). */
  storageKey: string;
  /** Compact label shown in the collapsed bar. Usually the page's H1. */
  collapsedLabel: string;
  /** Optional secondary text in the collapsed bar (e.g. "4 KPIs hidden"). */
  collapsedHint?: string;
  /** Defaults to true; set false to start collapsed. */
  defaultExpanded?: boolean;
  children: React.ReactNode;
}

/**
 * Wraps a page's PageHeader + KPI strip and lets the user collapse the whole
 * overview into a thin bar to reclaim vertical space. State persists per-page
 * via localStorage.
 */
export function CollapsibleOverview({
  storageKey,
  collapsedLabel,
  collapsedHint,
  defaultExpanded = true,
  children,
}: CollapsibleOverviewProps) {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const [hydrated, setHydrated] = React.useState(false);
  const lsKey = `kolob-overview:${storageKey}`;

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(lsKey);
      if (stored === "0") setExpanded(false);
      else if (stored === "1") setExpanded(true);
    } catch {}
    setHydrated(true);
  }, [lsKey]);

  const toggle = React.useCallback(() => {
    setExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(lsKey, next ? "1" : "0");
      } catch {}
      return next;
    });
  }, [lsKey]);

  // Avoid hydration flash: render the default state on first paint.
  // After hydration, show the stored state.

  if (!expanded) {
    return (
      <button
        onClick={toggle}
        aria-label="Show page overview"
        className={cn(
          "group mb-4 flex w-full items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[color:var(--color-card)] px-3.5 py-2 text-left transition-colors",
          "hover:border-lavender-300/40 hover:bg-lavender-500/[0.06]",
          !hydrated && "opacity-90"
        )}
      >
        <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[color:var(--color-card-strong)] text-ink-500 transition-colors group-hover:bg-lavender-500/15 group-hover:text-lavender-600">
          <PanelTopOpen className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-700">
          {collapsedLabel}
        </span>
        {collapsedHint && (
          <span className="hidden truncate text-[11px] text-ink-400 md:inline">
            {collapsedHint}
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-lavender-700">
          Show overview
          <ChevronDown className="size-3" />
        </span>
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={toggle}
        aria-label="Hide page overview"
        className="absolute right-0 top-0 z-10 group inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[color:var(--color-card)] px-2.5 py-1 text-[11px] font-medium text-ink-500 transition-colors hover:border-lavender-300/40 hover:bg-lavender-500/10 hover:text-lavender-700"
      >
        <PanelTopClose className="size-3" />
        Hide overview
        <ChevronUp className="size-3 opacity-60" />
      </button>
      <div>{children}</div>
    </div>
  );
}
