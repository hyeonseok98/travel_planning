import { Minus, Plus } from "lucide-react";

type QuantityStepperProps = {
  label: string;
  max?: number;
  min?: number;
  onChange: (value: number) => void;
  value: number;
};

function QuantityStepper({ label, max = 10, min = 0, onChange, value }: QuantityStepperProps) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-space-4 rounded-md border border-divider bg-surface px-space-4">
      <span className="font-medium text-text-primary">{label}</span>
      <div className="flex items-center gap-space-3">
        <button
          aria-label={`${label} 줄이기`}
          className="inline-flex size-9 items-center justify-center rounded-full border border-divider text-text-secondary transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:text-disabled-text"
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          type="button"
        >
          <Minus aria-hidden="true" size={18} />
        </button>
        <output aria-live="polite" className="min-w-8 text-center text-body-large font-semibold text-text-primary">
          {value}
        </output>
        <button
          aria-label={`${label} 늘리기`}
          className="inline-flex size-9 items-center justify-center rounded-full border border-divider text-text-secondary transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:text-disabled-text"
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          type="button"
        >
          <Plus aria-hidden="true" size={18} />
        </button>
      </div>
    </div>
  );
}

export { QuantityStepper };
