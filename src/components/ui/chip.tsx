import type { ComponentProps, ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type ChipProps = ComponentProps<"button"> & { children: ReactNode; selected?: boolean };

function Chip({ children, className, selected = false, type = "button", ...props }: ChipProps) {
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-10 items-center gap-space-2 rounded-full border px-space-3 text-label font-medium transition-colors",
        selected
          ? "border-accent bg-accent-subtle text-accent"
          : "border-divider bg-surface text-text-secondary hover:bg-surface-subtle",
        className,
      )}
      type={type}
      {...props}
    >
      {selected ? <Check aria-hidden="true" size={16} strokeWidth={3} /> : null}
      {children}
    </button>
  );
}

export { Chip };
