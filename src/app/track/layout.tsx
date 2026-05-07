import * as React from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-border)] bg-[color:var(--color-elevated-strong)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
          <Link href="/track" className="inline-flex items-center">
            <Logo />
          </Link>
          <a
            href="tel:+14355550100"
            className="text-xs text-ink-500 hover:text-ink-800 transition-colors"
          >
            (435) 555-0100
          </a>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[var(--color-border)]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4 text-[11px] text-ink-400">
          <span>Zion Cyclery · 1234 Zion Park Blvd, Springdale UT</span>
          <span>Tracking powered by Kolob</span>
        </div>
      </footer>
    </div>
  );
}
