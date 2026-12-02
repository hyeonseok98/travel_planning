import type { ChangeEvent, ReactNode } from "react";

type RadioOption = { label: string; value: string };
type RadioGroupProps = {
  defaultValue?: string;
  legend: ReactNode;
  name: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  options: RadioOption[];
  value?: string;
};

function RadioGroup({ defaultValue, legend, name, onChange, options, value }: RadioGroupProps) {
  return (
    <fieldset className="space-y-space-2">
      <legend className="text-label font-medium text-text-primary">{legend}</legend>
      <div className="flex flex-wrap gap-space-3">
        {options.map((option) => (
          <label className="inline-flex min-h-11 items-center gap-space-2 text-label text-text-primary" key={option.value}>
            <input
              checked={value === undefined ? undefined : value === option.value}
              defaultChecked={value === undefined ? defaultValue === option.value : undefined}
              name={name}
              onChange={onChange}
              type="radio"
              value={option.value}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export { RadioGroup };
