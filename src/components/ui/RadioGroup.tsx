import React from 'react';
import { Tooltip } from './Tooltip';

interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface RadioGroupProps {
  label?: string;
  tooltip?: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  name: string;
  layout?: 'horizontal' | 'vertical';
  error?: string;
  className?: string;
}

const RadioGroup: React.FC<RadioGroupProps> = ({
  label,
  tooltip,
  options,
  value,
  onChange,
  name,
  layout = 'horizontal',
  error,
  className = '',
}) => {
  return (
    <fieldset className={`w-full ${className}`} role="radiogroup">
      {label && (
        <div className="flex items-center gap-1.5 mb-2">
          <legend className="text-sm font-medium text-gray-700">
            {label}
          </legend>
          {tooltip && <Tooltip content={tooltip} />}
        </div>
      )}
      <div
        className={`
          gap-3
          ${layout === 'horizontal'
            ? 'flex flex-col sm:flex-row'
            : 'flex flex-col'
          }
        `.trim()}
      >
        {options.map((option) => {
          const isSelected = value === option.value;
          const isDisabled = option.disabled ?? false;

          return (
            <label
              key={option.value}
              className={`
                relative flex items-start gap-3 rounded-lg border-2 p-3 cursor-pointer
                transition-all duration-150 min-h-[44px]
                ${layout === 'horizontal' ? 'flex-1' : ''}
                ${isDisabled
                  ? 'cursor-not-allowed opacity-50 bg-gray-50'
                  : isSelected
                    ? 'border-[var(--color-gkv)] bg-blue-50 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }
              `.trim()}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={isSelected}
                onChange={() => !isDisabled && onChange(option.value)}
                disabled={isDisabled}
                className="sr-only"
                aria-describedby={
                  option.description
                    ? `${name}-${option.value}-desc`
                    : undefined
                }
              />
              <div
                className={`
                  mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2
                  transition-colors
                  ${isSelected
                    ? 'border-[var(--color-gkv)] bg-[var(--color-gkv)]'
                    : 'border-gray-300 bg-white'
                  }
                `}
                aria-hidden="true"
              >
                {isSelected && (
                  <div className="h-2 w-2 rounded-full bg-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  {option.icon && (
                    <span className="text-gray-600" aria-hidden="true">
                      {option.icon}
                    </span>
                  )}
                  <span
                    className={`text-sm font-medium ${
                      isSelected ? 'text-[var(--color-gkv-dark)]' : 'text-gray-900'
                    }`}
                  >
                    {option.label}
                  </span>
                </div>
                {option.description && (
                  <p
                    id={`${name}-${option.value}-desc`}
                    className="mt-0.5 text-xs text-gray-500"
                  >
                    {option.description}
                  </p>
                )}
              </div>
            </label>
          );
        })}
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-[var(--color-danger)]" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
};

export { RadioGroup };
export type { RadioGroupProps, RadioOption };
