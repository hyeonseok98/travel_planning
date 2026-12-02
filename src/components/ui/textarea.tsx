import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type TextareaProps = ComponentProps<"textarea"> & { hasError?: boolean };

function Textarea({ className, hasError = false, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={hasError || undefined}
      className={cn(
        "min-h-28 w-full resize-y rounded-md border bg-surface px-space-3 py-space-3 text-body text-text-primary outline-none placeholder:text-text-tertiary focus-visible:border-focus-ring disabled:cursor-not-allowed disabled:bg-disabled-background disabled:text-disabled-text",
        hasError ? "border-danger-text" : "border-border-interactive",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };