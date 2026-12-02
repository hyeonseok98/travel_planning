import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type CheckboxProps = ComponentProps<"input"> & { label: string };

function Checkbox({ className, id, label, ...props }: CheckboxProps) {
  const inputId = id ?? `checkbox-${label}`;

  return (
    <label className="inline-flex min-h-11 items-center gap-space-2 text-label text-text-primary" htmlFor={inputId}>
      <input
        className={cn("size-5 accent-accent", className)}
        id={inputId}
        type="checkbox"
        {...props}
      />
      {label}
    </label>
  );
}

export { Checkbox };