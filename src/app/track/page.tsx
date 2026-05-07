"use client";

import * as React from "react";
import {
  Bike,
  Bell,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  Hammer,
  PartyPopper,
  PhoneCall,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Constellation } from "@/components/brand/constellation";
import type { ServiceStatus } from "@/lib/fixtures/types";
import { cn } from "@/lib/cn";

interface MockResult {
  ticketNumber: string;
  bike: string;
  customer: string;
  status: ServiceStatus;
  promisedAt: string;
  mechanic: string;
  recentEvents: { at: string; label: string }[];
  totalCents: number;
  notes?: string;
}

const DEMO_RESULT: MockResult = {
  ticketNumber: "SVC-1041",
  bike: "Ibis Ripley AF",
  customer: "Wes Knight",
  status: "ready",
  promisedAt: "Today, by 12:00 PM",
  mechanic: "Carlos V.",
  totalCents: 215_50,
  notes: "Fork lower service complete. Air pressures set to 78 psi front / 215 psi rear per your previous setup.",
  recentEvents: [
    { at: "Today, 9:42 AM", label: "Ready for pickup — texted you" },
    { at: "Today, 8:55 AM", label: "Test ride complete · all systems green" },
    { at: "Yesterday, 2:14 PM", label: "Fork lower service started" },
    { at: "Yesterday, 8:14 AM", label: "Drop-off received · ticket created" },
  ],
};

const STATUS_STEPS: {
  key: ServiceStatus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "scheduled", label: "Scheduled", icon: CalendarClock },
  { key: "in-progress", label: "In progress", icon: Hammer },
  { key: "ready", label: "Ready for pickup", icon: PartyPopper },
  { key: "done", label: "Picked up", icon: CheckCircle2 },
];

export default function TrackPage() {
  const [query, setQuery] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) setSubmitted(true);
  };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--color-border)]">
        <div className="absolute inset-0 bg-celestial" />
        <div className="absolute inset-0 grid-stars opacity-60" />
        <div className="absolute inset-0 text-lavender-400">
          <Constellation density={20} />
        </div>
        <div className="relative mx-auto w-full max-w-5xl px-6 py-16 text-white">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E8E0FF]">
            <Wrench className="size-3" /> Service status
          </div>
          <h1 className="font-display text-[2.8rem] leading-[1.05] tracking-tight text-balance md:text-[3.4rem]">
            Where&apos;s my bike?
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#E8E0FF]/80 text-balance md:text-base">
            Drop in your name or ticket number. We&apos;ll show you exactly where your repair stands — no phone tag.
          </p>
          <form onSubmit={onSubmit} className="mt-8 max-w-xl">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#E8E0FF]/60" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ticket number (SVC-1041) or your name…"
                  className="h-12 pl-10 text-base bg-white/8 border-white/15 text-white placeholder:text-[#E8E0FF]/50 focus-visible:ring-lavender-300/40 focus-visible:border-lavender-300"
                />
              </div>
              <Button type="submit" size="lg" className="h-12">
                <Sparkles className="size-3.5" /> Look it up
              </Button>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-[#E8E0FF]/60">
              <CircleDot className="size-2.5 text-lavender-300" />
              Try <code className="rounded bg-white/8 px-1.5 py-0.5 font-mono">SVC-1041</code> or <code className="rounded bg-white/8 px-1.5 py-0.5 font-mono">Wes Knight</code>
            </div>
          </form>
        </div>
      </section>

      {/* Result */}
      <section className="mx-auto w-full max-w-5xl px-6 py-12">
        {submitted ? <ResultPanel result={DEMO_RESULT} /> : <EmptyState />}
      </section>
    </>
  );
}

function EmptyState() {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
      <FeatureCard
        icon={<Bike className="size-5" />}
        title="Real status, no guessing"
        body="The same status your mechanic sees — updated the moment your bike moves between stages."
      />
      <FeatureCard
        icon={<Bell className="size-5" />}
        title="Pickup pings"
        body="Opt in for a text when your bike is ready. No more drive-bys hoping it's done."
      />
      <FeatureCard
        icon={<PhoneCall className="size-5" />}
        title="Talk to the bench"
        body="Questions about a part or upgrade? Reply to the ticket and your mechanic gets it directly."
      />
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid size-10 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-100 to-periwinkle-200 text-lavender-700">
          {icon}
        </div>
        <h3 className="mt-3 font-display text-xl text-ink-900">{title}</h3>
        <p className="mt-1 text-sm text-ink-500">{body}</p>
      </CardContent>
    </Card>
  );
}

function ResultPanel({ result }: { result: MockResult }) {
  const currentIndex = STATUS_STEPS.findIndex((s) => s.key === result.status);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-lavender-700">
                  {result.ticketNumber}
                </span>
                <Badge variant={result.status === "ready" ? "success" : "lavender"}>
                  {result.status === "ready" ? (
                    <PartyPopper className="size-2.5" />
                  ) : (
                    <CircleDot className="size-2.5" />
                  )}
                  {STATUS_STEPS.find((s) => s.key === result.status)?.label}
                </Badge>
              </div>
              <h2 className="font-display text-2xl tracking-tight text-ink-900">
                {result.bike}
              </h2>
              <p className="mt-0.5 text-sm text-ink-500">
                Promised: {result.promisedAt}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[color:var(--color-card-strong)] px-3 py-1.5">
              <Avatar className="size-6 bg-lavender-200 text-lavender-800">
                <AvatarFallback className="text-[10px]">
                  {result.mechanic
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="leading-tight">
                <div className="text-[10px] uppercase tracking-[0.12em] text-ink-400">
                  Your mechanic
                </div>
                <div className="text-sm font-medium text-ink-800">
                  {result.mechanic}
                </div>
              </div>
            </div>
          </div>

          {/* Status track */}
          <div className="mt-8">
            <div className="flex items-center justify-between gap-4">
              {STATUS_STEPS.map((step, i) => {
                const Icon = step.icon;
                const reached = i <= currentIndex;
                const active = i === currentIndex;
                return (
                  <React.Fragment key={step.key}>
                    <div className="flex flex-col items-center text-center min-w-0">
                      <div
                        className={cn(
                          "grid size-10 place-items-center rounded-full border-2 transition-all duration-300",
                          reached
                            ? "border-lavender-400 bg-lavender-500/15 text-lavender-700"
                            : "border-[var(--color-border)] bg-[color:var(--color-card)] text-ink-400",
                          active && "shadow-[0_0_0_6px_rgba(157,123,255,0.18)]"
                        )}
                      >
                        <Icon className="size-4" />
                      </div>
                      <div
                        className={cn(
                          "mt-2 text-[11px] font-medium",
                          reached ? "text-ink-800" : "text-ink-400"
                        )}
                      >
                        {step.label}
                      </div>
                    </div>
                    {i < STATUS_STEPS.length - 1 && (
                      <div
                        className={cn(
                          "h-0.5 flex-1 rounded-full",
                          i < currentIndex
                            ? "bg-gradient-to-r from-lavender-400 to-lavender-500"
                            : "bg-[var(--color-border)]"
                        )}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {result.notes && (
            <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[color:var(--color-card-strong)] p-4">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
                Mechanic note
              </div>
              <p className="mt-1 text-sm text-ink-700">{result.notes}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="primary" size="sm">
              <PartyPopper className="size-3.5" /> I&apos;m on my way
            </Button>
            <Button variant="secondary" size="sm">
              <Bell className="size-3.5" /> Text me when ready
            </Button>
            <Button variant="ghost" size="sm">
              <PhoneCall className="size-3.5" /> Reply to ticket
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
            Recent updates
          </div>
          <ol className="relative mt-4 space-y-4 border-l border-[var(--color-border)] pl-4">
            {result.recentEvents.map((e, i) => (
              <li key={i} className="relative">
                <span
                  className={cn(
                    "absolute -left-[21px] top-1.5 size-2.5 rounded-full ring-4",
                    i === 0
                      ? "bg-lavender-500 ring-lavender-500/15"
                      : "bg-ink-300 ring-ink-300/20"
                  )}
                />
                <div className="text-[11px] text-ink-400">{e.at}</div>
                <div className="text-sm text-ink-800">{e.label}</div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
