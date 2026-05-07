"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface ConstellationProps extends React.SVGAttributes<SVGSVGElement> {
  density?: number;
}

/**
 * Decorative constellation field — used inside hero/brand zones.
 * Positions are pseudo-random but stable (no hydration mismatch).
 */
export function Constellation({ className, density = 14, ...props }: ConstellationProps) {
  const stars = React.useMemo(() => {
    const seed = 91;
    const rand = (i: number) => {
      const x = Math.sin(seed * (i + 1)) * 10000;
      return x - Math.floor(x);
    };
    return Array.from({ length: density }).map((_, i) => ({
      cx: +(rand(i * 2 + 1) * 100).toFixed(3),
      cy: +(rand(i * 2 + 2) * 100).toFixed(3),
      r: +(0.4 + rand(i * 3 + 7) * 1.2).toFixed(3),
      o: +(0.25 + rand(i * 5 + 11) * 0.65).toFixed(3),
    }));
  }, [density]);

  // Deterministic connecting lines between nearby stars
  const links = React.useMemo(() => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const dx = stars[i].cx - stars[j].cx;
        const dy = stars[i].cy - stars[j].cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 22) out.push([i, j]);
      }
    }
    return out;
  }, [stars]);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      aria-hidden
      {...props}
    >
      {links.map(([a, b], idx) => (
        <line
          key={idx}
          x1={stars[a].cx}
          y1={stars[a].cy}
          x2={stars[b].cx}
          y2={stars[b].cy}
          stroke="currentColor"
          strokeOpacity={0.18}
          strokeWidth={0.18}
        />
      ))}
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.cx}
          cy={s.cy}
          r={s.r}
          fill="currentColor"
          opacity={s.o}
        />
      ))}
    </svg>
  );
}
