import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  icon?: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingStyles = {
  none: '',
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const Card: React.FC<CardProps> = ({
  children,
  title,
  icon,
  className = '',
  padding = 'md',
}) => {
  return (
    <div
      className={`
        bg-white rounded-xl border border-gray-200 shadow-sm
        ${paddingStyles[padding]}
        ${className}
      `.trim()}
    >
      {title && (
        <div className="flex items-center gap-2.5 mb-4">
          {icon && (
            <span className="text-[var(--color-gkv)] shrink-0" aria-hidden="true">
              {icon}
            </span>
          )}
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
      )}
      {children}
    </div>
  );
};

export { Card };
export type { CardProps };
