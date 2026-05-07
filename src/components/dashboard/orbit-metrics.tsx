"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowUpRight, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/cn";

interface OrbitMetric {
  label: string;
  value: string;
  delta: number;
  hint: string;
}

interface OrbitMetricsProps {
  centerLabel: string;
  centerValue: string;
  centerHint: string;
  satellites: OrbitMetric[];
}

export function OrbitMetrics({
  centerLabel,
  centerValue,
  centerHint,
  satellites,
}: OrbitMetricsProps) {
  return (
    <div className="space-y-4 md:space-y-0">
      {/* Hero — orbit field */}
      <div className="relative h-[280px] w-full overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--color-border)] bg-celestial md:h-[420px]">
        {/* Star field */}
        <div className="absolute inset-0 grid-stars opacity-70" />
        {/* Atmospheric glow */}
        <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-lavender-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 size-80 rounded-full bg-periwinkle-300/15 blur-3xl" />

        {/* Orbit rings */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 800 420"
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <radialGradient id="ring-fade" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="white" stopOpacity="0.18" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="400" cy="210" rx="360" ry="170" stroke="url(#ring-fade)" strokeWidth="1" fill="none" />
          <ellipse cx="400" cy="210" rx="270" ry="125" stroke="url(#ring-fade)" strokeWidth="1" fill="none" />
          <ellipse cx="400" cy="210" rx="180" ry="80" stroke="url(#ring-fade)" strokeWidth="1" fill="none" />
        </svg>

        {/* Center body */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid place-items-center"
          >
            <div className="absolute inset-0 -m-6 rounded-full bg-lavender-400/30 blur-2xl" />
            <div className="relative grid h-44 w-44 place-items-center rounded-full bg-gradient-to-br from-lavender-300/30 via-lavender-500/40 to-[#0F0E2A] shadow-[0_0_60px_-10px_rgba(157,123,255,0.6),inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-sm md:h-56 md:w-56">
              <div className="grid h-36 w-36 place-items-center rounded-full bg-gradient-to-br from-white/10 to-transparent border border-white/20 text-center px-3 md:h-44 md:w-44 md:px-4">
                <div className="w-full">
                  <div className="text-[9px] uppercase tracking-[0.18em] text-[#E8E0FF]/80 md:text-[10px]">
                    {centerLabel}
                  </div>
                  <div className="mt-1 font-display text-[1.4rem] leading-none tracking-tight tabular-nums text-white md:text-[1.85rem]">
                    {centerValue}
                  </div>
                  <div className="mt-1.5 text-[10px] text-[#E8E0FF]/60 text-balance md:text-[11px]">
                    {centerHint}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Satellite tiles — absolutely positioned only on md+ */}
        <div className="hidden md:contents">
          {satellites.slice(0, 4).map((m, i) => {
            const positions = [
              "left-[6%] top-[14%]",
              "right-[6%] top-[16%]",
              "left-[10%] bottom-[14%]",
              "right-[8%] bottom-[16%]",
            ];
            return (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className={cn("absolute", positions[i])}
              >
                <SatelliteTile {...m} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Mobile satellite grid — below the hero on small screens */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {satellites.slice(0, 4).map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <MobileSatelliteTile {...m} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function MobileSatelliteTile({ label, value, delta, hint }: OrbitMetric) {
  const positive = delta >= 0;
  return (
    <div className="rounded-[var(--radius-lg)] border border-lavender-300/30 bg-[color:var(--color-card)] bg-gradient-to-br from-lavender-500/15 via-lavender-500/[0.05] to-transparent p-3">
      <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-400">
        {label}
      </div>
      <div className="mt-1 font-display text-xl tabular-nums text-ink-900">
        {value}
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-[10px]">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
            positive
              ? "bg-success-500/15 text-success-700"
              : "bg-danger-500/15 text-danger-700"
          )}
        >
          {positive ? (
            <TrendingUp className="size-2.5" />
          ) : (
            <TrendingDown className="size-2.5" />
          )}
          {positive ? "+" : ""}
          {delta.toFixed(1)}%
        </span>
        <span className="truncate text-ink-400">{hint}</span>
      </div>
    </div>
  );
}

function SatelliteTile({ label, value, delta, hint }: OrbitMetric) {
  const positive = delta >= 0;
  return (
    <div className="group relative w-[200px] rounded-[var(--radius-lg)] border border-white/10 bg-white/[0.06] p-3 backdrop-blur-md transition-colors hover:border-white/20 hover:bg-white/10">
      <div className="flex items-center justify-between">
        <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#E8E0FF]/70">
          {label}
        </div>
        <ArrowUpRight className="size-3 text-[#E8E0FF]/40 transition-colors group-hover:text-[#E8E0FF]" />
      </div>
      <div className="mt-2 font-display text-[1.6rem] leading-none text-white">
        {value}
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
            positive
              ? "bg-success-500/15 text-success-500"
              : "bg-danger-500/15 text-danger-500"
          )}
        >
          {positive ? (
            <TrendingUp className="size-2.5" />
          ) : (
            <TrendingDown className="size-2.5" />
          )}
          {positive ? "+" : ""}
          {delta.toFixed(1)}%
        </span>
        <span className="truncate text-[#E8E0FF]/60">{hint}</span>
      </div>
    </div>
  );
}
