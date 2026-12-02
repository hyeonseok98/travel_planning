import type { ReactNode } from "react";

type RadioOption = { label: string; value: string };
type RadioGroupProps = { name: string; options: RadioOption[]; defaultValue?: string; legend: ReactNode };

function RadioGroup({ name, options, defaultValue, legend }: RadioGroupProps) {
  return (
    <fieldset className="space-y-space-2">
      <legend className="text-label font-medium text-text-primary">{legend}</legend>
      <div className="flex flex-wrap gap-space-3">
        {options.map((option) => (
          <label className="inline-flex min-h-11 items-center gap-space-2 text-label text-text-primary" key={option.value}>
            <input defaultChecked={defaultValue === option.value} name={name} type="radio" value={option.value} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export { RadioGroup };