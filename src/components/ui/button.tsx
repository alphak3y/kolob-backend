import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-200 ease-[var(--ease-out-celestial)] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4 active:translate-y-px",
  {
    variants: {
      variant: {
        primary:
          "bg-lavender-500 text-white hover:bg-lavender-600 shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_8px_24px_-12px_rgba(157,123,255,0.7)]",
        secondary:
          "bg-[color:var(--color-card-strong)] text-ink-800 border border-[var(--color-border)] hover:bg-surface-2 hover:border-ink-200",
        ghost:
          "text-ink-700 hover:bg-ink-100/70 hover:text-ink-900",
        outline:
          "border border-lavender-300 text-lavender-700 hover:bg-lavender-50",
        soft:
          "bg-lavender-100 text-lavender-800 hover:bg-lavender-200",
        danger:
          "bg-danger-500 text-white hover:bg-danger-700",
        link:
          "text-lavender-700 underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-[var(--radius-sm)]",
        md: "h-9 px-4 text-sm rounded-[var(--radius-md)]",
        lg: "h-11 px-6 text-base rounded-[var(--radius-md)]",
        icon: "size-9 rounded-[var(--radius-md)]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
