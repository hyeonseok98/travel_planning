import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChipProps = ComponentProps<"button"> & { children: ReactNode; selected?: boolean };

function Chip({ children, className, selected = false, type = "button", ...props }: ChipProps) {
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full border px-space-3 text-label font-medium transition-colors",
        selected
          ? "border-accent bg-accent-subtle text-accent"
          : "border-divider bg-surface text-text-secondary hover:bg-surface-subtle",
        className,
      )}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export { Chip };