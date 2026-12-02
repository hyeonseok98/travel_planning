import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-space-2 py-space-1 text-caption font-medium", {
  variants: {
    variant: {
      neutral: "bg-surface-subtle text-text-secondary",
      success: "bg-success-background text-success-text",
      warning: "bg-warning-background text-warning-text",
      danger: "bg-danger-background text-danger-text",
      info: "bg-info-background text-info-text",
    },
  },
  defaultVariants: { variant: "neutral" },
});

type BadgeProps = VariantProps<typeof badgeVariants> & { children: ReactNode; className?: string };

function Badge({ children, className, variant }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)}>{children}</span>;
}

export { Badge };