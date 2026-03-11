import React from 'react';
import { Card } from '../ui';
import { ResponsiveContainer } from 'recharts';

interface ChartContainerProps {
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  children: React.ReactNode;
  height?: number;
  className?: string;
}

const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  subtitle,
  isLoading = false,
  children,
  height = 400,
  className = '',
}) => {
  return (
    <Card className={className}>
      {(title || subtitle) && (
        <div className="mb-6">
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-gray-600">
              {subtitle}
            </p>
          )}
        </div>
      )}

      {isLoading ? (
        <div
          className="animate-pulse bg-gray-100 rounded-lg"
          style={{ height: `${height}px` }}
          role="status"
          aria-label="Lade Diagramm"
        >
          <div className="h-full flex items-center justify-center">
            <span className="text-gray-400">Laden...</span>
          </div>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          {children}
        </ResponsiveContainer>
      )}
    </Card>
  );
};

export { ChartContainer };
export type { ChartContainerProps };
