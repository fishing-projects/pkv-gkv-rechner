import React from 'react';
import { Card } from '../ui';
import { CHART_COLORS } from './chart-theme';

interface BreakEvenDisplayProps {
  breakEvenYear: number | null;
  breakEvenAge: number | null;
  currentAge: number;
  retirementAge: number;
}

const BreakEvenDisplay: React.FC<BreakEvenDisplayProps> = ({
  breakEvenYear,
  breakEvenAge,
  currentAge,
  retirementAge,
}) => {
  if (!breakEvenYear || !breakEvenAge) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-orange-50">
        <div className="text-center py-8">
          <div className="text-6xl mb-3">⚖️</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Kein Break-Even erreicht
          </h3>
          <p className="text-gray-600 max-w-md mx-auto">
            Im Betrachtungszeitraum erreichen die kumulierten Kosten keinen Schnittpunkt.
            Eine Versicherung ist durchgehend günstiger.
          </p>
        </div>
      </Card>
    );
  }

  const yearsUntilBreakEven = breakEvenAge - currentAge;
  const yearsAfterBreakEven = retirementAge - breakEvenAge;

  const totalSpan = retirementAge - currentAge;
  const beforeBreakEvenPercent = (yearsUntilBreakEven / totalSpan) * 100;
  const afterBreakEvenPercent = (yearsAfterBreakEven / totalSpan) * 100;

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-orange-50">
      <div className="text-center mb-6">
        <div className="text-6xl mb-3">⚖️</div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Break-Even im Jahr {breakEvenYear}
        </h3>
        <p className="text-lg text-gray-700">
          Im Alter von <span className="font-semibold">{breakEvenAge} Jahren</span>
        </p>
        <p className="text-sm text-gray-600 mt-1">
          In {yearsUntilBreakEven} {yearsUntilBreakEven === 1 ? 'Jahr' : 'Jahren'}
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
          <span>Alter {currentAge}</span>
          <span>Alter {breakEvenAge}</span>
          <span>Alter {retirementAge}</span>
        </div>

        <div className="relative h-12 rounded-lg overflow-hidden border border-gray-300 shadow-sm">
          <div
            className="absolute top-0 left-0 h-full flex items-center justify-center text-white font-medium text-sm"
            style={{
              width: `${beforeBreakEvenPercent}%`,
              backgroundColor: CHART_COLORS.gkv.primary,
            }}
          >
            {yearsUntilBreakEven > 5 && 'PKV günstiger'}
          </div>
          <div
            className="absolute top-0 h-full flex items-center justify-center text-white font-medium text-sm"
            style={{
              left: `${beforeBreakEvenPercent}%`,
              width: `${afterBreakEvenPercent}%`,
              backgroundColor: CHART_COLORS.pkv.primary,
            }}
          >
            {yearsAfterBreakEven > 5 && 'GKV günstiger'}
          </div>
          <div
            className="absolute top-0 h-full w-0.5 bg-green-500 z-10"
            style={{ left: `${beforeBreakEvenPercent}%` }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-lg" />
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-lg" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS.gkv.primary }} />
              <span className="text-sm font-medium text-gray-700">PKV Phase</span>
            </div>
            <p className="text-xs text-gray-600">
              {yearsUntilBreakEven} {yearsUntilBreakEven === 1 ? 'Jahr' : 'Jahre'} bis Break-Even
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS.pkv.primary }} />
              <span className="text-sm font-medium text-gray-700">GKV Phase</span>
            </div>
            <p className="text-xs text-gray-600">
              {yearsAfterBreakEven} {yearsAfterBreakEven === 1 ? 'Jahr' : 'Jahre'} danach
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-300">
        <p className="text-xs text-gray-600 text-center">
          Der Break-Even-Punkt markiert das Jahr, in dem die kumulierten Gesamtkosten
          beider Versicherungen gleich hoch sind.
        </p>
      </div>
    </Card>
  );
};

export { BreakEvenDisplay };
export type { BreakEvenDisplayProps };
