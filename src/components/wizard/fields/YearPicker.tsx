import React, { useMemo } from 'react';
import { Select } from '../../ui';
import type { SelectProps, SelectOption } from '../../ui';
import { CURRENT_YEAR } from '../../../config/constants';

interface YearPickerProps extends Omit<SelectProps, 'options' | 'value' | 'onChange'> {
  value: number | null;
  onChange: (value: number) => void;
  minYear?: number;
  maxYear?: number;
}

const YearPicker = React.forwardRef<HTMLSelectElement, YearPickerProps>(
  (
    {
      value,
      onChange,
      minYear = CURRENT_YEAR - 5,
      maxYear = CURRENT_YEAR + 50,
      label,
      error,
      helperText,
      tooltip,
      placeholder = 'Jahr auswählen',
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    // Generate year options
    const yearOptions = useMemo<SelectOption[]>(() => {
      const options: SelectOption[] = [];

      for (let year = maxYear; year >= minYear; year--) {
        options.push({
          value: String(year),
          label: String(year),
        });
      }

      return options;
    }, [minYear, maxYear]);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const selectedValue = e.target.value;
      if (selectedValue) {
        onChange(parseInt(selectedValue, 10));
      }
    };

    return (
      <Select
        ref={ref}
        value={value !== null ? String(value) : ''}
        onChange={handleChange}
        options={yearOptions}
        label={label}
        error={error}
        helperText={helperText}
        tooltip={tooltip}
        placeholder={placeholder}
        disabled={disabled}
        className={className}
        {...props}
      />
    );
  }
);

YearPicker.displayName = 'YearPicker';

export { YearPicker };
export type { YearPickerProps };
