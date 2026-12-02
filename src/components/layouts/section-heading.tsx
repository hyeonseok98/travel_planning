import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = { description?: ReactNode; eyebrow?: ReactNode; title: ReactNode; className?: string };

function SectionHeading({ className, description, eyebrow, title }: SectionHeadingProps) {
  return (
    <div className={cn("space-y-space-2", className)}>
      {eyebrow ? <p className="text-label font-medium text-accent">{eyebrow}</p> : null}
      <h2 className="text-section-title font-bold text-text-primary">{title}</h2>
      {description ? <p className="text-body-large text-text-secondary">{description}</p> : null}
    </div>
  );
}

export { SectionHeading };