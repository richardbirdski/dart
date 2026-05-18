"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";

const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    className={cn("flex flex-wrap gap-2", className)}
    {...props}
  />
));
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;

interface RadioOptionProps
  extends React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> {
  label: string;
}

const RadioOption = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  RadioOptionProps
>(({ className, label, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    className={cn(
      "relative px-4 h-11 min-w-[64px] flex items-center justify-center font-kalam text-base",
      "bg-paper text-ink border-2 border-ink shadow-[2px_2px_0_#00000022]",
      "rounded-[8px_11px_7px_10px]",
      "transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
      "data-[state=checked]:bg-ink data-[state=checked]:text-paper",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40",
      className
    )}
    {...props}
  >
    {label}
  </RadioGroupPrimitive.Item>
));
RadioOption.displayName = "RadioOption";

export { RadioGroup, RadioOption };
