import * as React from "react";
import { cn } from "@/lib/cn";

interface LogoMarkProps extends React.SVGAttributes<SVGSVGElement> {
  size?: number;
}

export function LogoMark({ size = 28, className, ...props }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className={cn("text-lavender-500", className)}
      {...props}
    >
      <defs>
        <linearGradient id="kolob-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9D7BFF" />
          <stop offset="1" stopColor="#5538A8" />
        </linearGradient>
      </defs>
      {/* outer orbit */}
      <ellipse
        cx="16"
        cy="16"
        rx="14"
        ry="6"
        transform="rotate(-22 16 16)"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.25"
      />
      {/* inner orbit */}
      <ellipse
        cx="16"
        cy="16"
        rx="9.5"
        ry="3.5"
        transform="rotate(28 16 16)"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.25"
      />
      {/* core */}
      <circle cx="16" cy="16" r="4.6" fill="url(#kolob-grad)" />
      <circle cx="16" cy="16" r="4.6" stroke="white" strokeOpacity="0.2" />
      {/* satellite */}
      <circle cx="28" cy="9.6" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "font-display text-[1.6rem] leading-none tracking-tight text-ink-900",
        className
      )}
      {...props}
    >
      Kolob
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <Wordmark />
    </div>
  );
}
