import React from 'react';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: React.ReactNode;
  description?: string;
  error?: string;
  className?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, className = '', id, ...props }, ref) => {
    const checkboxId = id || (typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`${className}`}>
        <label
          htmlFor={checkboxId}
          className="flex items-start gap-3 cursor-pointer group min-h-[44px] py-1"
        >
          <div className="relative flex items-center justify-center mt-0.5">
            <input
              ref={ref}
              type="checkbox"
              id={checkboxId}
              className="
                peer h-5 w-5 shrink-0 rounded border-2 border-gray-300
                bg-white appearance-none cursor-pointer transition-colors
                checked:bg-[var(--color-gkv)] checked:border-[var(--color-gkv)]
                hover:border-gray-400 checked:hover:bg-[var(--color-gkv-dark)]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gkv)] focus-visible:ring-offset-2
                disabled:cursor-not-allowed disabled:opacity-50
              "
              aria-describedby={
                description && checkboxId ? `${checkboxId}-desc` : undefined
              }
              aria-invalid={!!error}
              {...props}
            />
            <svg
              className="absolute h-3.5 w-3.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium text-gray-900 group-hover:text-gray-700">
              {label}
            </span>
            {description && (
              <p
                id={checkboxId ? `${checkboxId}-desc` : undefined}
                className="mt-0.5 text-xs text-gray-500"
              >
                {description}
              </p>
            )}
          </div>
        </label>
        {error && (
          <p className="mt-1 text-sm text-[var(--color-danger)]" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };
export type { CheckboxProps };
