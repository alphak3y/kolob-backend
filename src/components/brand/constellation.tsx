"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface ConstellationProps extends React.HTMLAttributes<HTMLDivElement> {
  density?: number;
}

/**
 * Decorative starfield. Uses fixed-pixel radial-gradients so dots stay
 * perfectly circular at any container aspect ratio (no SVG stretching).
 * Color is driven by currentColor; opacity is per-star via color-mix.
 */
export function Constellation({
  className,
  density = 14,
  style,
  ...props
}: ConstellationProps) {
  const backgroundImage = React.useMemo(() => {
    const seed = 91;
    const rand = (i: number) => {
      const x = Math.sin(seed * (i + 1)) * 10000;
      return x - Math.floor(x);
    };
    return Array.from({ length: density })
      .map((_, i) => {
        const x = +(rand(i * 2 + 1) * 100).toFixed(2);
        const y = +(rand(i * 2 + 2) * 100).toFixed(2);
        const r = +(0.6 + rand(i * 3 + 7) * 0.9).toFixed(2);
        const o = Math.round((0.22 + rand(i * 5 + 11) * 0.55) * 100);
        return `radial-gradient(${r}px ${r}px at ${x}% ${y}%, color-mix(in oklab, currentColor ${o}%, transparent) 55%, transparent 56%)`;
      })
      .join(", ");
  }, [density]);

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{ backgroundImage, ...style }}
      {...props}
    />
  );
}
