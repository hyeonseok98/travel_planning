import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-13 items-center justify-center gap-space-2 rounded-md px-space-4 text-label font-medium transition-colors disabled:pointer-events-none disabled:bg-disabled-background disabled:text-disabled-text",
  {
    variants: {
      variant: {
        primary: "bg-accent [color:var(--text-inverse)] hover:bg-accent-hover active:bg-accent-pressed",
        secondary: "bg-accent-subtle text-text-primary hover:bg-accent-muted",
        outline: "border border-border-interactive bg-surface text-text-primary hover:bg-surface-subtle",
        ghost: "bg-transparent text-text-secondary hover:bg-surface-subtle hover:text-text-primary",
        danger: "bg-danger-text [color:var(--text-inverse)] hover:bg-danger-text/90",
      },
      size: {
        sm: "h-9 min-h-9 px-space-3",
        md: "h-13",
        lg: "h-13 px-space-6 text-body-large",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ asChild = false, className, size, type = "button", variant, ...props }: ButtonProps) {
  const Component = asChild ? Slot.Root : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} type={asChild ? undefined : type} {...props} />;
}

export { Button, buttonVariants };
