import React from 'react';
import { Tooltip } from './Tooltip';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  error?: string;
  helperText?: string;
  tooltip?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  className?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      tooltip,
      prefix,
      suffix,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;

    return (
      <div className={`w-full ${className}`}>
        {label && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <label
              htmlFor={inputId}
              className="block text-sm font-medium text-gray-700"
            >
              {label}
            </label>
            {tooltip && <Tooltip content={tooltip} />}
          </div>
        )}
        <div
          className={`
            flex items-center rounded-lg border bg-white transition-colors
            ${error
              ? 'border-[var(--color-danger)] focus-within:ring-2 focus-within:ring-red-200'
              : 'border-gray-300 focus-within:border-[var(--color-gkv)] focus-within:ring-2 focus-within:ring-blue-200'
            }
          `.trim()}
        >
          {prefix && (
            <span className="pl-3 text-sm text-gray-500 select-none whitespace-nowrap">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={!!error}
            aria-describedby={
              [errorId, helperId].filter(Boolean).join(' ') || undefined
            }
            className={`
              w-full px-3 py-2.5 text-sm bg-transparent outline-none
              placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-400
              min-h-[44px]
              ${prefix ? 'pl-1' : ''}
              ${suffix ? 'pr-1' : ''}
            `.trim()}
            {...props}
          />
          {suffix && (
            <span className="pr-3 text-sm text-gray-500 select-none whitespace-nowrap">
              {suffix}
            </span>
          )}
        </div>
        {error && (
          <p id={errorId} className="mt-1 text-sm text-[var(--color-danger)]" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1 text-sm text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
export type { InputProps };
