import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type SelectProps = ComponentProps<"select"> & { hasError?: boolean };

function Select({ className, hasError = false, children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={cn(
        "h-11 w-full rounded-md border bg-surface px-space-3 text-body text-text-primary outline-none focus-visible:border-focus-ring disabled:cursor-not-allowed disabled:bg-disabled-background disabled:text-disabled-text",
        hasError ? "border-danger-text" : "border-border-interactive",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export { Select };