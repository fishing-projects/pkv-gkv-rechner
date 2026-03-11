import React, { useState, useCallback, useEffect } from 'react';
import { Input } from '../../ui';
import type { InputProps } from '../../ui';

interface PercentageInputProps extends Omit<InputProps, 'value' | 'onChange' | 'type'> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

const PercentageInput = React.forwardRef<HTMLInputElement, PercentageInputProps>(
  (
    {
      value,
      onChange,
      min = 0,
      max = 100,
      step = 0.1,
      label,
      error,
      helperText,
      tooltip,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const [displayValue, setDisplayValue] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    // Format number for display: 2.5 -> "2,5"
    const formatPercentage = useCallback((num: number): string => {
      if (isNaN(num)) return '';

      return new Intl.NumberFormat('de-DE', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(num);
    }, []);

    // Parse German format: "2,5" -> 2.5
    const parsePercentage = useCallback((str: string): number => {
      if (!str) return 0;

      // Replace comma with dot for parsing
      const cleaned = str.replace(',', '.');
      const parsed = parseFloat(cleaned);

      return isNaN(parsed) ? 0 : parsed;
    }, []);

    // Update display value when value prop changes (only if not focused)
    useEffect(() => {
      if (!isFocused) {
        setDisplayValue(formatPercentage(value));
      }
    }, [value, isFocused, formatPercentage]);

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value;

        // Allow only numbers, comma, and dot
        const cleaned = input.replace(/[^\d,.-]/g, '');
        setDisplayValue(cleaned);

        // Parse and call onChange
        const numericValue = parsePercentage(cleaned);

        // Apply min/max constraints
        let constrainedValue = numericValue;
        if (min !== undefined && constrainedValue < min) {
          constrainedValue = min;
        }
        if (max !== undefined && constrainedValue > max) {
          constrainedValue = max;
        }

        onChange(constrainedValue);
      },
      [onChange, parsePercentage, min, max]
    );

    const handleFocus = useCallback(() => {
      setIsFocused(true);
      // Show raw number without formatting for easier editing
      setDisplayValue(value > 0 ? String(value).replace('.', ',') : '');
    }, [value]);

    const handleBlur = useCallback(() => {
      setIsFocused(false);
      // Format the display value on blur
      setDisplayValue(formatPercentage(value));
    }, [value, formatPercentage]);

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        label={label}
        error={error}
        helperText={helperText}
        tooltip={tooltip}
        suffix="%"
        disabled={disabled}
        className={className}
        {...props}
      />
    );
  }
);

PercentageInput.displayName = 'PercentageInput';

export { PercentageInput };
export type { PercentageInputProps };
