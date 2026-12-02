import type { ReactNode } from "react";

type SelectionCardProps = {
  description?: string;
  name: string;
  selectionType?: "radio" | "checkbox";
  title: string;
  value: string;
  defaultChecked?: boolean;
  children?: ReactNode;
};

function SelectionCard({
  children,
  defaultChecked = false,
  description,
  name,
  selectionType = "radio",
  title,
  value,
}: SelectionCardProps) {
  const inputId = `${name}-${value}`;

  return (
    <label className="group relative block cursor-pointer" htmlFor={inputId}>
      <input
        className="peer sr-only"
        defaultChecked={defaultChecked}
        id={inputId}
        name={name}
        type={selectionType}
        value={value}
      />
      <span className="flex min-h-28 flex-col justify-center rounded-lg border border-divider bg-surface p-space-4 transition-colors peer-checked:border-accent peer-checked:bg-accent-subtle group-hover:bg-surface-subtle peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring">
        <span className="flex items-start justify-between gap-space-3">
          <span>
            <span className="block text-heading font-semibold text-text-primary">{title}</span>
            {description ? <span className="mt-space-1 block text-body text-text-secondary">{description}</span> : null}
          </span>
          <span
            aria-hidden="true"
            className="inline-flex size-6 items-center justify-center rounded-full border border-divider text-caption text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-text-inverse"
          >
            ✓
          </span>
        </span>
        {children ? <span className="mt-space-3">{children}</span> : null}
      </span>
    </label>
  );
}

export { SelectionCard };