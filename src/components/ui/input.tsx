import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type InputProps = ComponentProps<"input"> & { hasError?: boolean };

function Input({ className, hasError = false, ...props }: InputProps) {
  return (
    <input
      aria-invalid={hasError || undefined}
      className={cn(
        "h-13 w-full rounded-md border bg-surface px-space-3 text-body text-text-primary outline-none placeholder:text-text-tertiary focus-visible:border-focus-ring disabled:cursor-not-allowed disabled:bg-disabled-background disabled:text-disabled-text",
        hasError ? "border-danger-text" : "border-border-interactive",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
