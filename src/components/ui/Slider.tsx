import React, { useCallback } from 'react';
import { Tooltip } from './Tooltip';

interface SliderProps {
  label?: string;
  tooltip?: string;
  min?: number;
  max?: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

const Slider: React.FC<SliderProps> = ({
  label,
  tooltip,
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  formatValue,
  disabled = false,
  className = '',
  id,
}) => {
  const sliderId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : 'slider');
  const percentage = ((value - min) / (max - min)) * 100;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(Number(e.target.value));
    },
    [onChange]
  );

  const displayValue = formatValue ? formatValue(value) : String(value);

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor={sliderId}
              className="block text-sm font-medium text-gray-700"
            >
              {label}
            </label>
            {tooltip && <Tooltip content={tooltip} />}
          </div>
          <span className="text-sm font-semibold text-gray-900">
            {displayValue}
          </span>
        </div>
      )}
      <input
        type="range"
        id={sliderId}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={displayValue}
        className="w-full h-2 rounded-full appearance-none cursor-pointer
          bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50
          accent-[var(--color-gkv)]
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-[var(--color-gkv)]
          [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white
          [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-110
          [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5
          [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2
          [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[var(--color-gkv)]
          [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:cursor-pointer
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gkv)] focus-visible:ring-offset-2
        "
        style={{
          background: disabled
            ? undefined
            : `linear-gradient(to right, var(--color-gkv) 0%, var(--color-gkv) ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`,
        }}
      />
      {!label && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-500">{min}</span>
          <span className="text-xs text-gray-500">{max}</span>
        </div>
      )}
    </div>
  );
};

export { Slider };
export type { SliderProps };
