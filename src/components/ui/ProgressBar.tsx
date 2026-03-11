import React from 'react';

interface ProgressStep {
  label: string;
  description?: string;
}

interface ProgressBarProps {
  steps: ProgressStep[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void;
  className?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  steps,
  currentStep,
  onStepClick,
  className = '',
}) => {
  return (
    <nav aria-label="Fortschritt" className={`w-full ${className}`}>
      <ol className="flex items-center w-full">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const isClickable = isCompleted && !!onStepClick;
          const isLastStep = index === steps.length - 1;

          return (
            <li
              key={index}
              className={`flex items-center ${isLastStep ? '' : 'flex-1'}`}
            >
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => isClickable && onStepClick?.(index)}
                  disabled={!isClickable}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`${step.label}${isCompleted ? ' (abgeschlossen)' : isCurrent ? ' (aktuell)' : ''}`}
                  className={`
                    flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full
                    text-sm font-semibold transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gkv)] focus-visible:ring-offset-2
                    ${isCompleted
                      ? 'bg-[var(--color-positive)] text-white cursor-pointer hover:bg-green-700'
                      : isCurrent
                        ? 'bg-[var(--color-gkv)] text-white ring-4 ring-blue-100'
                        : 'bg-gray-200 text-gray-500 cursor-default'
                    }
                    ${!isClickable ? 'cursor-default' : ''}
                  `.trim()}
                >
                  {isCompleted ? (
                    <svg
                      className="w-5 h-5"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </button>
                <span
                  className={`
                    mt-1.5 text-xs font-medium text-center hidden sm:block max-w-[80px]
                    ${isCurrent ? 'text-[var(--color-gkv)]' : isCompleted ? 'text-[var(--color-positive)]' : 'text-gray-500'}
                  `}
                >
                  {step.label}
                </span>
              </div>
              {!isLastStep && (
                <div
                  className={`
                    flex-1 h-0.5 mx-2 sm:mx-3 transition-colors duration-200
                    ${isCompleted ? 'bg-[var(--color-positive)]' : 'bg-gray-200'}
                  `}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export { ProgressBar };
export type { ProgressBarProps, ProgressStep };
