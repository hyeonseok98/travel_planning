import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  children: ReactNode;
};

function IconButton({ className, label, children, type = "button", ...props }: IconButtonProps) {
  return (
    <button
      aria-label={label}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-subtle hover:text-text-primary disabled:pointer-events-none disabled:bg-disabled-background disabled:text-disabled-text",
        className,
      )}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export { IconButton };