"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-kalam text-base transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40",
  {
    variants: {
      variant: {
        default:
          "bg-paper text-ink border-2 border-ink shadow-[2px_2px_0_#00000022] hover:bg-paper/80",
        primary:
          "bg-accent text-paper border-2 border-ink shadow-[2px_2px_0_#00000022] hover:brightness-110",
        secondary:
          "bg-secondary text-paper border-2 border-ink shadow-[2px_2px_0_#00000022] hover:brightness-110",
        ghost:
          "bg-transparent text-ink border-2 border-transparent hover:bg-ink/5",
        outline:
          "bg-transparent text-ink border-2 border-ink shadow-[2px_2px_0_#00000022] hover:bg-ink/5",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 px-3 text-sm",
        lg: "h-14 px-6 text-xl",
        xl: "h-16 px-8 text-2xl",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  rotate?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, rotate, style, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "rounded-[10px_8px_11px_7px]",
          buttonVariants({ variant, size, className })
        )}
        style={rotate ? { transform: `rotate(${rotate})`, ...style } : style}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
