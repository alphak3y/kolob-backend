import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight transition-colors",
  {
    variants: {
      variant: {
        neutral:
          "border-ink-200 bg-ink-100/70 text-ink-700",
        lavender:
          "border-lavender-200 bg-lavender-50 text-lavender-700",
        success:
          "border-success-500/30 bg-success-50 text-success-700",
        warning:
          "border-warning-500/30 bg-warning-50 text-warning-700",
        danger:
          "border-danger-500/30 bg-danger-50 text-danger-700",
        outline:
          "border-ink-200 bg-transparent text-ink-600",
        solid:
          "border-transparent bg-[#1E1B4B] text-white",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
