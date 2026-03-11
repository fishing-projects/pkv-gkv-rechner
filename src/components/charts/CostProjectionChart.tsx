import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Brush,
} from 'recharts';
import type { YearlyProjection } from '../../types';
import { formatCurrency } from '../../utils/format';
import { CHART_COLORS, CHART_DEFAULTS, formatAxisCurrency } from './chart-theme';
import { ChartContainer } from './ChartContainer';

interface CostProjectionChartProps {
  projections: YearlyProjection[];
  hoveredYear?: number | null;
  onYearHover?: (year: number | null) => void;
  isLoading?: boolean;
}

const CostProjectionChart: React.FC<CostProjectionChartProps> = ({
  projections,
  hoveredYear,
  onYearHover,
  isLoading = false,
}) => {
  const currentYear = new Date().getFullYear();

  const chartData = projections.map(p => ({
    year: p.year,
    age: p.age,
    gkv: p.gkv.gesamtAN,
    pkv: p.pkv.eigenanteil,
    differenz: p.differenz,
    noBRE: p.pkv.bre === 0,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || payload.length === 0) return null;

    const data = payload[0].payload;
    const gkvCost = data.gkv;
    const pkvCost = data.pkv;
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
              GKV:
            </span>
            <span className="font-medium">{formatCurrency(gkvCost)}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS.pkv.primary }} />
              PKV:
            </span>
            <span className="font-medium">{formatCurrency(pkvCost)}</span>
          </div>
          <div className="border-t border-gray-200 pt-1 mt-1">
            <div className="flex items-center justify-between gap-4">
              <span>Differenz:</span>
              <span className={`font-semibold ${diff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {diff > 0 ? '+' : ''}{formatCurrency(diff)}
              </span>
            </div>
            {data.noBRE && (
              <div className="flex items-center gap-1 text-orange-600 text-xs mt-2 pt-2 border-t border-orange-200">
                <span>⚠️</span>
                <span>Keine Beitragsrückerstattung</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const hasNoBREYears = chartData.some(d => d.noBRE);

  return (
    <ChartContainer
      title="Monatliche Kostenentwicklung"
      subtitle={
        hasNoBREYears
          ? "Vergleich der monatlichen Eigenanteile über die Zeit • 🟠 = Keine PKV-Beitragsrückerstattung"
          : "Vergleich der monatlichen Eigenanteile über die Zeit"
      }
      isLoading={isLoading}
      height={450}
    >
      <LineChart
        data={chartData}
        margin={CHART_DEFAULTS.margin}
        onMouseMove={(e: any) => {
          if (e?.activePayload && onYearHover) {
            onYearHover(e.activePayload[0]?.payload?.year);
          }
        }}
        onMouseLeave={() => onYearHover?.(null)}
      >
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
        <ReferenceLine
          x={currentYear}
          stroke={CHART_COLORS.neutral}
          strokeDasharray="5 5"
          label={{
            value: 'Heute',
            position: 'top',
            fill: CHART_COLORS.text,
            fontSize: CHART_DEFAULTS.fontSize,
          }}
        />
        {hoveredYear && (
          <ReferenceLine
            x={hoveredYear}
            stroke={CHART_COLORS.warning}
            strokeWidth={1.5}
          />
        )}
        <Line
          type="monotone"
          dataKey="gkv"
          name="GKV"
          stroke={CHART_COLORS.gkv.stroke}
          strokeWidth={CHART_DEFAULTS.strokeWidth}
          dot={{ r: CHART_DEFAULTS.dotRadius, fill: CHART_COLORS.gkv.primary }}
          activeDot={{ r: CHART_DEFAULTS.activeDotRadius }}
          animationDuration={CHART_DEFAULTS.animationDuration}
        />
        <Line
          type="monotone"
          dataKey="pkv"
          name="PKV"
          stroke={CHART_COLORS.pkv.stroke}
          strokeWidth={CHART_DEFAULTS.strokeWidth}
          dot={(props: any) => {
            const { cx, cy, payload } = props;
            return (
              <circle
                cx={cx}
                cy={cy}
                r={CHART_DEFAULTS.dotRadius}
                fill={payload.noBRE ? '#f97316' : CHART_COLORS.pkv.primary}
                stroke={payload.noBRE ? '#ea580c' : CHART_COLORS.pkv.stroke}
                strokeWidth={payload.noBRE ? 2 : 0}
              />
            );
          }}
          activeDot={{ r: CHART_DEFAULTS.activeDotRadius }}
          animationDuration={CHART_DEFAULTS.animationDuration}
        />
        <Brush
          dataKey="year"
          height={30}
          stroke={CHART_COLORS.neutral}
          fill={CHART_COLORS.grid}
        />
      </LineChart>
    </ChartContainer>
  );
};

export { CostProjectionChart };
export type { CostProjectionChartProps };
