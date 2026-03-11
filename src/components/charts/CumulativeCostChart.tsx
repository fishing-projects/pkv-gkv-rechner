import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { YearlyProjection } from '../../types';
import { formatCurrency } from '../../utils/format';
import { CHART_COLORS, CHART_DEFAULTS, formatAxisCurrency } from './chart-theme';
import { ChartContainer } from './ChartContainer';

interface CumulativeCostChartProps {
  projections: YearlyProjection[];
  breakEvenYear?: number | null;
  isLoading?: boolean;
}

const CumulativeCostChart: React.FC<CumulativeCostChartProps> = ({
  projections,
  breakEvenYear,
  isLoading = false,
}) => {
  const chartData = projections.map((p, index) => {
    const gkvCumulative = projections
      .slice(0, index + 1)
      .reduce((sum, proj) => sum + proj.gkv.gesamtAN * 12, 0);

    const pkvCumulative = projections
      .slice(0, index + 1)
      .reduce((sum, proj) => sum + proj.pkv.eigenanteil * 12, 0);

    return {
      year: p.year,
      age: p.age,
      gkv: gkvCumulative,
      pkv: pkvCumulative,
      differenz: gkvCumulative - pkvCumulative,
    };
  });

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || payload.length === 0) return null;

    const data = payload[0].payload;
    const gkvTotal = data.gkv;
    const pkvTotal = data.pkv;
    const diff = data.differenz;

    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <p className="font-semibold text-gray-900 mb-2">
          {data.year} (Alter: {data.age})
        </p>
        <div className="space-y-1 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS.gkv.primary }} />
              GKV gesamt:
            </span>
            <span className="font-medium">{formatCurrency(gkvTotal)}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS.pkv.primary }} />
              PKV gesamt:
            </span>
            <span className="font-medium">{formatCurrency(pkvTotal)}</span>
          </div>
          <div className="border-t border-gray-200 pt-1 mt-1">
            <div className="flex items-center justify-between gap-4">
              <span>Ersparnis PKV:</span>
              <span className={`font-semibold ${diff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(Math.abs(diff))}
                {diff > 0 ? ' günstiger' : ' teurer'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <ChartContainer
      title="Kumulierte Gesamtkosten"
      subtitle="Aufgelaufene Kosten über den gesamten Betrachtungszeitraum"
      isLoading={isLoading}
      height={450}
    >
      <AreaChart
        data={chartData}
        margin={CHART_DEFAULTS.margin}
      >
        <defs>
          <linearGradient id="colorGKV" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={CHART_COLORS.gkv.primary} stopOpacity={0.3} />
            <stop offset="95%" stopColor={CHART_COLORS.gkv.primary} stopOpacity={0.05} />
          </linearGradient>
          <linearGradient id="colorPKV" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={CHART_COLORS.pkv.primary} stopOpacity={0.3} />
            <stop offset="95%" stopColor={CHART_COLORS.pkv.primary} stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
        <XAxis
          dataKey="year"
          stroke={CHART_COLORS.text}
          style={{
            fontSize: CHART_DEFAULTS.fontSize,
            fontFamily: CHART_DEFAULTS.fontFamily,
          }}
        />
        <YAxis
          tickFormatter={formatAxisCurrency}
          stroke={CHART_COLORS.text}
          style={{
            fontSize: CHART_DEFAULTS.fontSize,
            fontFamily: CHART_DEFAULTS.fontFamily,
          }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{
            fontSize: CHART_DEFAULTS.fontSize,
            fontFamily: CHART_DEFAULTS.fontFamily,
          }}
        />
        {breakEvenYear && (
          <ReferenceLine
            x={breakEvenYear}
            stroke={CHART_COLORS.positive}
            strokeWidth={2}
            strokeDasharray="5 5"
            label={{
              value: 'Break-Even',
              position: 'top',
              fill: CHART_COLORS.positive,
              fontSize: CHART_DEFAULTS.fontSize,
              fontWeight: 600,
            }}
          />
        )}
        <Area
          type="monotone"
          dataKey="gkv"
          name="GKV"
          stroke={CHART_COLORS.gkv.stroke}
          strokeWidth={CHART_DEFAULTS.strokeWidth}
          fill="url(#colorGKV)"
          animationDuration={CHART_DEFAULTS.animationDuration}
        />
        <Area
          type="monotone"
          dataKey="pkv"
          name="PKV"
          stroke={CHART_COLORS.pkv.stroke}
          strokeWidth={CHART_DEFAULTS.strokeWidth}
          fill="url(#colorPKV)"
          animationDuration={CHART_DEFAULTS.animationDuration}
        />
      </AreaChart>
    </ChartContainer>
  );
};

export { CumulativeCostChart };
export type { CumulativeCostChartProps };
