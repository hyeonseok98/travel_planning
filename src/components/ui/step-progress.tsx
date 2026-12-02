import { cn } from "@/lib/utils";

type StepProgressProps = { currentStep: number; totalSteps: number; labels?: string[] };

function StepProgress({ currentStep, labels, totalSteps }: StepProgressProps) {
  const steps = Array.from({ length: totalSteps }, (_, index) => index + 1);

  return (
    <ol aria-label="진행 단계" className="flex items-start" role="list">
      {steps.map((step, index) => {
        const status = step < currentStep ? "complete" : step === currentStep ? "current" : "upcoming";
        const label = labels?.[index] ?? `${step}단계`;

        return (
          <li className="flex flex-1 flex-col gap-space-2 last:flex-none" key={step}>
            <div className="flex items-center">
              <span
                aria-current={status === "current" ? "step" : undefined}
                aria-label={`${label}: ${status === "complete" ? "완료" : status === "current" ? "진행 중" : "대기"}`}
                className={cn(
                  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-caption font-semibold",
                  status === "complete" && "bg-accent text-text-inverse",
                  status === "current" && "bg-accent text-text-inverse ring-4 ring-accent-muted",
                  status === "upcoming" && "bg-surface-subtle text-text-tertiary",
                )}
              >
                {status === "complete" ? "✓" : step}
              </span>
              {step < totalSteps ? <span aria-hidden="true" className="mx-space-2 h-0.5 w-full bg-divider" /> : null}
            </div>
            <span className={cn("text-caption", status === "current" ? "font-medium text-text-primary" : "text-text-secondary")}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export { StepProgress };