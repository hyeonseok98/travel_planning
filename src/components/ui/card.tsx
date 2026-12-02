import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLElement> & { children: ReactNode };

function Card({ children, className, ...props }: CardProps) {
  return (
    <section className={cn("rounded-lg bg-surface p-space-6", className)} {...props}>
      {children}
    </section>
  );
}

export { Card };